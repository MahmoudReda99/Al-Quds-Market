import { useState, useEffect, useRef } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useCategoryQuery, useProductsQuery } from './hooks';
import ProductCard from './ProductCard';
import { localizedText, cn } from '@/lib/utils';
import i18n from '@/lib/i18n';
import type { SupportedLanguage } from '@/lib/i18n';
import { useAuthStore } from '@/features/auth/store';
import { Loader2 } from 'lucide-react';

export default function CategoryDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const { t } = useTranslation();
  const lang = (i18n.language as SupportedLanguage) ?? 'ar';
  const isRtl = lang === 'ar';

  const profile = useAuthStore((s) => s.profile);
  const isAdmin = profile?.role === 'admin';

  const activeSubcategoryId = searchParams.get('sub') || undefined;

  const PAGE_SIZE = 36;
  const [limit, setLimit] = useState(PAGE_SIZE);
  const observerTarget = useRef<HTMLDivElement>(null);

  // Fetch category and subcategories
  const { data: category, isLoading: isCategoryLoading } = useCategoryQuery(slug);

  // Reset pagination limit when category or active subcategory changes
  useEffect(() => {
    setLimit(PAGE_SIZE);
  }, [slug, activeSubcategoryId]);

  // Fetch products under category (admins can see all items including disabled ones)
  const { data: productsData, isLoading: isProductsLoading, isFetching: isProductsFetching } = useProductsQuery({
    categorySlug: slug,
    subcategoryId: activeSubcategoryId,
    sortBy: 'featured',
    includeInactive: isAdmin,
    limit,
  });

  const products = productsData?.products || [];
  const totalProducts = productsData?.total || 0;
  const hasMore = Boolean(productsData && products.length < totalProducts);

  // Automatic Infinite Scroll: Observe when user scrolls near the bottom of the page
  useEffect(() => {
    if (!hasMore || isProductsFetching) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setLimit((prev) => prev + PAGE_SIZE);
        }
      },
      {
        rootMargin: '300px', // Preload next batch 300px before user hits the bottom
        threshold: 0.1,
      }
    );

    const currentEl = observerTarget.current;
    if (currentEl) {
      observer.observe(currentEl);
    }

    return () => {
      if (currentEl) {
        observer.unobserve(currentEl);
      }
    };
  }, [hasMore, isProductsFetching]);

  const categoryName = category ? localizedText(category.name_ar, category.name_en, lang) : '';

  const handleSubcategoryClick = (subId?: string) => {
    if (subId) {
      setSearchParams({ sub: subId });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 animate-fade-in">
      {/* Breadcrumb */}
      <nav className="mb-5 flex items-center gap-2 text-sm text-foreground-muted" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-brand-700 transition-colors">
          {t('common.home')}
        </Link>
        <span>/</span>
        <Link to="/categories" className="hover:text-brand-700 transition-colors">
          {t('common.categories')}
        </Link>
        <span>/</span>
        <span className="font-semibold text-foreground">{categoryName || slug}</span>
      </nav>

      {/* Subcategory Pills */}
      {category?.children && category.children.length > 0 && (
        <div className="mb-6 flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => handleSubcategoryClick(undefined)}
            className={cn(
              'rounded-xl px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap shadow-sm',
              !activeSubcategoryId
                ? 'bg-brand-700 text-white shadow-brand-700/20'
                : 'border border-surface-border bg-white text-foreground-muted hover:border-brand-200'
            )}
          >
            {t('common.seeAll')}
          </button>
          {category.children.map((sub) => (
            <button
              key={sub.id}
              onClick={() => handleSubcategoryClick(sub.id)}
              className={cn(
                'rounded-xl px-4 py-2 text-sm font-semibold transition-all whitespace-nowrap shadow-sm',
                activeSubcategoryId === sub.id
                  ? 'bg-brand-700 text-white shadow-brand-700/20'
                  : 'border border-surface-border bg-white text-foreground-muted hover:border-brand-200'
              )}
            >
              {localizedText(sub.name_ar, sub.name_en, lang)}
            </button>
          ))}
        </div>
      )}

      {/* Products Grid */}
      {isCategoryLoading || isProductsLoading ? (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-brand-700" />
        </div>
      ) : products.length === 0 ? (
        <div className="flex min-h-[40vh] flex-col items-center justify-center rounded-3xl border border-dashed border-surface-border bg-white p-12 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-muted text-3xl mb-4">
            🛒
          </div>
          <h3 className="text-lg font-bold text-foreground">
            لا توجد منتجات حالياً
          </h3>
          <p className="mt-1 text-sm text-foreground-muted max-w-sm">
            لم نجد منتجات تطابق هذا التصنيف.
          </p>
          {activeSubcategoryId && (
            <button
              onClick={() => setSearchParams({})}
              className="btn-outline mt-5"
            >
              عرض جميع منتجات القسم | Show All
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {hasMore ? (
            <div
              ref={observerTarget}
              className="mt-8 flex flex-col items-center justify-center py-6"
            >
              <Loader2 className="h-6 w-6 animate-spin text-brand-700" />
              <span className="mt-2 text-xs font-medium text-foreground-muted">
                {isRtl
                  ? `جاري تحميل المزيد من المنتجات... (${products.length} من ${totalProducts})`
                  : `Loading more products... (${products.length} of ${totalProducts})`}
              </span>
            </div>
          ) : totalProducts > PAGE_SIZE ? (
            <div className="mt-8 text-center text-xs text-foreground-muted py-6 border-t border-surface-border/50">
              <span>
                {isRtl
                  ? `تم عرض جميع المنتجات بنجاح (${totalProducts} منتج)`
                  : `All ${totalProducts} products loaded`}
              </span>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
