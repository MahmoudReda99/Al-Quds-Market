import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Boxes,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Search,
  Plus,
  Minus,
  Loader2,
  TrendingUp,
} from 'lucide-react';
import { useProductsQuery, useCategoriesQuery, useUpdateProductMutation } from '@/features/catalog/hooks';
import type { Product } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';

export default function InventoryManagementTab() {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const { data: productsData, isLoading } = useProductsQuery({
    limit: 1000,
    includeInactive: true,
  });
  const { data: categories = [] } = useCategoriesQuery();
  const updateProductMutation = useUpdateProductMutation();

  const products = useMemo(() => productsData?.products || [], [productsData?.products]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stockStatusFilter, setStockStatusFilter] = useState<'all' | 'low' | 'out' | 'healthy'>('all');

  // Restock Dialog State
  const [restockProduct, setRestockProduct] = useState<Product | null>(null);
  const [addQtyInput, setAddQtyInput] = useState('20');
  const [restockNote, setRestockNote] = useState('');

  // Pagination
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 25;

  // Inventory High-level KPIs
  const kpis = useMemo(() => {
    let outOfStockCount = 0;
    let lowStockCount = 0;
    let healthyCount = 0;
    let totalStockUnits = 0;
    let totalStockValuation = 0;

    products.forEach((p) => {
      const q = p.stock_quantity || 0;
      totalStockUnits += q;
      totalStockValuation += q * (p.price || 0);

      if (q <= 0) {
        outOfStockCount += 1;
      } else if (q <= 10) {
        lowStockCount += 1;
      } else {
        healthyCount += 1;
      }
    });

    return {
      totalSKUs: products.length,
      outOfStockCount,
      lowStockCount,
      healthyCount,
      totalStockUnits,
      totalStockValuation,
    };
  }, [products]);

  // Category map for instant lookup
  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    categories.forEach((c) => {
      map.set(c.id, isAr ? c.name_ar : c.name_en);
      if (c.children) {
        c.children.forEach((sub) => map.set(sub.id, isAr ? sub.name_ar : sub.name_en));
      }
    });
    return map;
  }, [categories, isAr]);

  // Filtered list
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const mAr = p.name_ar?.toLowerCase().includes(q);
        const mEn = p.name_en?.toLowerCase().includes(q);
        const mSku = p.sku?.toLowerCase().includes(q);
        if (!mAr && !mEn && !mSku) return false;
      }

      if (selectedCategory !== 'all' && p.category_id !== selectedCategory) {
        return false;
      }

      const q = p.stock_quantity || 0;
      if (stockStatusFilter === 'out' && q > 0) return false;
      if (stockStatusFilter === 'low' && (q <= 0 || q > 10)) return false;
      if (stockStatusFilter === 'healthy' && q <= 10) return false;

      return true;
    });
  }, [products, searchQuery, selectedCategory, stockStatusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const paginatedList = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, page]);

  // Inline Quick Adjustment
  const handleQuickAdjust = (product: Product, delta: number) => {
    const nextQty = Math.max(0, (product.stock_quantity || 0) + delta);
    updateProductMutation.mutate({
      id: product.id,
      stock_quantity: nextQty,
    });
  };

  const handleRestockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockProduct) return;
    const added = parseInt(addQtyInput, 10);
    if (isNaN(added) || added <= 0) return;

    const nextQty = (restockProduct.stock_quantity || 0) + added;
    updateProductMutation.mutate({
      id: restockProduct.id,
      stock_quantity: nextQty,
    });

    setRestockProduct(null);
    setAddQtyInput('20');
    setRestockNote('');
  };

  return (
    <div className="space-y-6">
      {/* 1. Inventory KPIs Header */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Total SKUs */}
        <div className="rounded-2xl border border-surface-border bg-white p-4 shadow-card">
          <span className="text-xs font-bold text-foreground-muted">{isAr ? 'إجمالي الأصناف (SKUs)' : 'Total SKUs'}</span>
          <p className="text-2xl font-black text-foreground mt-1.5">{kpis.totalSKUs}</p>
          <span className="text-[11px] text-foreground-subtle mt-0.5 block">{kpis.totalStockUnits} {isAr ? 'قطعة بالمستودع' : 'units in store'}</span>
        </div>

        {/* Total Valuation */}
        <div className="rounded-2xl border border-surface-border bg-white p-4 shadow-card">
          <span className="text-xs font-bold text-foreground-muted">{isAr ? 'القيمة التقديرية للمخزون' : 'Stock Valuation'}</span>
          <p className="text-2xl font-black text-brand-800 mt-1.5">
            {kpis.totalStockValuation.toLocaleString('en-US', { maximumFractionDigits: 0 })}{' '}
            <span className="text-xs font-semibold text-foreground-muted">{isAr ? 'ج.م' : 'EGP'}</span>
          </p>
          <span className="text-[11px] text-emerald-600 font-semibold mt-0.5 block flex items-center gap-1">
            <TrendingUp size={12} />
            <span>{isAr ? 'إجمالي قيمة سعر البيع' : 'Retail valuation'}</span>
          </span>
        </div>

        {/* Healthy Stock */}
        <button
          type="button"
          onClick={() => {
            setStockStatusFilter(stockStatusFilter === 'healthy' ? 'all' : 'healthy');
            setPage(1);
          }}
          className={cn(
            'rounded-2xl border p-4 text-start transition-all cursor-pointer shadow-card',
            stockStatusFilter === 'healthy'
              ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-500'
              : 'border-surface-border bg-white hover:border-emerald-300'
          )}
        >
          <span className="text-xs font-bold text-emerald-800 flex items-center justify-between">
            <span>{isAr ? 'مخزون وفير (> 10)' : 'Healthy (> 10)'}</span>
            <CheckCircle2 size={14} className="text-emerald-600" />
          </span>
          <p className="text-2xl font-black text-emerald-700 mt-1.5">{kpis.healthyCount}</p>
          <span className="text-[11px] text-foreground-subtle">{isAr ? 'صنف بحالة ممتازة' : 'healthy items'}</span>
        </button>

        {/* Low Stock Warning */}
        <button
          type="button"
          onClick={() => {
            setStockStatusFilter(stockStatusFilter === 'low' ? 'all' : 'low');
            setPage(1);
          }}
          className={cn(
            'rounded-2xl border p-4 text-start transition-all cursor-pointer shadow-card',
            stockStatusFilter === 'low'
              ? 'border-amber-600 bg-amber-50/70 ring-2 ring-amber-500'
              : 'border-surface-border bg-white hover:border-amber-300'
          )}
        >
          <span className="text-xs font-bold text-amber-800 flex items-center justify-between">
            <span>{isAr ? 'نواقص وشيكة (1-10)' : 'Low Stock (1-10)'}</span>
            <AlertTriangle size={14} className="text-amber-600" />
          </span>
          <p className="text-2xl font-black text-amber-700 mt-1.5">{kpis.lowStockCount}</p>
          <span className="text-[11px] text-amber-900 font-bold">{isAr ? 'تحتاج طلب إعادة تموين' : 'reorder needed'}</span>
        </button>

        {/* Out of Stock */}
        <button
          type="button"
          onClick={() => {
            setStockStatusFilter(stockStatusFilter === 'out' ? 'all' : 'out');
            setPage(1);
          }}
          className={cn(
            'rounded-2xl border p-4 text-start transition-all cursor-pointer shadow-card',
            stockStatusFilter === 'out'
              ? 'border-rose-600 bg-rose-50/70 ring-2 ring-rose-500'
              : 'border-surface-border bg-white hover:border-rose-300'
          )}
        >
          <span className="text-xs font-bold text-rose-800 flex items-center justify-between">
            <span>{isAr ? 'نفد من المخزون (0)' : 'Out of Stock (0)'}</span>
            <XCircle size={14} className="text-rose-600" />
          </span>
          <p className="text-2xl font-black text-rose-700 mt-1.5">{kpis.outOfStockCount}</p>
          <span className="text-[11px] text-rose-900 font-bold">{isAr ? 'متوقف عن البيع بالمتجر' : 'sold out in app'}</span>
        </button>
      </div>

      {/* 2. Controls & Search */}
      <div className="rounded-3xl border border-surface-border bg-white p-5 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="absolute start-3.5 top-1/2 -translate-y-1/2 text-foreground-muted"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder={isAr ? 'بحث بالاسم أو الباركود (SKU)...' : 'Search by name or SKU...'}
              className="w-full rounded-2xl border border-surface-border bg-surface-muted/40 py-2.5 ps-10 pe-4 text-xs text-foreground placeholder:text-foreground-subtle focus:border-brand-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Category Filter */}
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-surface-border bg-white px-3 py-2 text-xs font-semibold text-foreground focus:border-brand-600 focus:outline-none"
            >
              <option value="all">{isAr ? 'جميع الأقسام' : 'All Categories'}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {isAr ? c.name_ar : c.name_en}
                </option>
              ))}
            </select>

            {/* Clear Filters */}
            {(stockStatusFilter !== 'all' || selectedCategory !== 'all' || searchQuery) && (
              <Button
                variant="ghost"
                onClick={() => {
                  setStockStatusFilter('all');
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setPage(1);
                }}
                className="text-xs text-foreground-muted hover:text-foreground"
              >
                {isAr ? 'إعادة ضبط' : 'Reset'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* 3. Inventory Table */}
      <div className="rounded-3xl border border-surface-border bg-white shadow-card overflow-hidden">
        {isLoading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand-700" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-16 text-center text-foreground-muted">
            <Boxes size={40} className="mx-auto text-foreground-subtle mb-3" />
            <h3 className="text-base font-bold text-foreground">
              {isAr ? 'لا توجد منتجات مطابقة للبحث' : 'No products found'}
            </h3>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead className="bg-surface-muted/50 border-b border-surface-border text-foreground-muted text-xs">
                <tr>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'المنتج' : 'Product'}</th>
                  <th className="py-3 px-4 text-start font-semibold">SKU</th>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'القسم' : 'Category'}</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'سعر البيع' : 'Price'}</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'الرصيد الحالي' : 'Stock Level'}</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'تعديل سريع' : 'Quick Adjust'}</th>
                  <th className="py-3 px-4 text-end font-semibold">{isAr ? 'إجراءات التموين' : 'Restock'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {paginatedList.map((product) => {
                  const qty = product.stock_quantity || 0;
                  const catName = categoryMap.get(product.category_id) || '—';
                  const firstImg =
                    Array.isArray(product.images) && product.images.length > 0
                      ? typeof product.images[0] === 'string'
                        ? product.images[0]
                        : (product.images[0] as { url?: string })?.url
                      : null;

                  return (
                    <tr key={product.id} className="hover:bg-surface-muted/20 transition-colors">
                      {/* Thumbnail & Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="h-11 w-11 shrink-0 rounded-xl bg-surface-muted border border-surface-border p-1 flex items-center justify-center overflow-hidden">
                            {firstImg ? (
                              <img src={firstImg} alt="" className="h-full w-full object-contain rounded-lg" />
                            ) : (
                              <span className="text-base">🛒</span>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-foreground line-clamp-1">{product.name_ar}</p>
                            <p className="text-[11px] text-foreground-muted line-clamp-1">{product.name_en}</p>
                          </div>
                        </div>
                      </td>

                      {/* SKU */}
                      <td className="py-3.5 px-4 font-mono text-xs font-semibold text-foreground-subtle">
                        {product.sku}
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 font-medium text-foreground-muted max-w-[140px] truncate">
                        {catName}
                      </td>

                      {/* Price */}
                      <td className="py-3.5 px-4 text-center font-black text-brand-900">
                        {product.price.toFixed(2)} {isAr ? 'ج.م' : 'EGP'}
                      </td>

                      {/* Stock Badge */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black shadow-2xs border',
                            qty === 0
                              ? 'bg-rose-100 text-rose-800 border-rose-200'
                              : qty <= 10
                              ? 'bg-amber-100 text-amber-800 border-amber-200'
                              : 'bg-emerald-100 text-emerald-800 border-emerald-200'
                          )}
                        >
                          <span>{qty}</span>
                          <span className="text-[10px] font-normal">{product.unit_label_ar}</span>
                        </span>
                      </td>

                      {/* Quick Adjust Buttons */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="inline-flex items-center gap-1 rounded-xl bg-surface-muted/60 p-1 border border-surface-border">
                          <button
                            type="button"
                            onClick={() => handleQuickAdjust(product, -5)}
                            disabled={qty <= 0}
                            className="px-1.5 py-0.5 rounded-lg text-[11px] font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-30 transition-colors"
                            title="-5"
                          >
                            -5
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickAdjust(product, -1)}
                            disabled={qty <= 0}
                            className="p-1 rounded-lg text-rose-700 hover:bg-rose-100 disabled:opacity-30 transition-colors"
                            title="-1"
                          >
                            <Minus size={12} />
                          </button>
                          <span className="px-1.5 text-xs font-bold font-mono min-w-[24px]">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleQuickAdjust(product, 1)}
                            className="p-1 rounded-lg text-emerald-700 hover:bg-emerald-100 transition-colors"
                            title="+1"
                          >
                            <Plus size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickAdjust(product, 5)}
                            className="px-1.5 py-0.5 rounded-lg text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 transition-colors"
                            title="+5"
                          >
                            +5
                          </button>
                        </div>
                      </td>

                      {/* Restock Action */}
                      <td className="py-3.5 px-4 text-end">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setRestockProduct(product);
                            setAddQtyInput('20');
                          }}
                          className="text-xs font-bold py-1.5 px-3 border-brand-300 text-brand-800 hover:bg-brand-50"
                        >
                          {isAr ? '+ توريد' : 'Restock'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-surface-border px-5 py-3 text-xs">
            <span className="text-foreground-muted">
              {isAr ? `صفحة ${page} من ${totalPages}` : `Page ${page} of ${totalPages}`} ({filteredProducts.length} {isAr ? 'صنف' : 'items'})
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                {isAr ? 'السابق' : 'Previous'}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                {isAr ? 'التالي' : 'Next'}
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Restock Modal */}
      {restockProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-surface-border space-y-5 animate-scale-in">
            <div className="flex items-center justify-between border-b border-surface-border pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <Boxes size={20} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-foreground">
                    {isAr ? 'إذن إضافة وتوريد مخزون' : 'Stock In / Restock Order'}
                  </h3>
                  <p className="text-xs text-foreground-muted font-bold line-clamp-1">
                    {restockProduct.name_ar}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRestockProduct(null)}
                className="rounded-xl p-1.5 text-foreground-muted hover:bg-surface-muted hover:text-foreground"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleRestockSubmit} className="space-y-4 text-xs">
              <div className="p-3.5 rounded-2xl bg-surface-muted/50 border border-surface-border flex items-center justify-between">
                <div>
                  <span className="text-foreground-muted block">{isAr ? 'الرصيد الحالي بالمخزن' : 'Current Balance'}</span>
                  <p className="text-xl font-black text-foreground mt-0.5">
                    {restockProduct.stock_quantity || 0} {restockProduct.unit_label_ar}
                  </p>
                </div>
                <div>
                  <span className="text-foreground-muted block">{isAr ? 'سعر البيع' : 'Unit Price'}</span>
                  <p className="text-sm font-black text-brand-800 mt-0.5">{restockProduct.price} ج.م</p>
                </div>
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">
                  {isAr ? 'الكمية المضافة للتوريد' : 'Quantity to Add'} *
                </label>
                <Input
                  type="number"
                  min="1"
                  value={addQtyInput}
                  onChange={(e) => setAddQtyInput(e.target.value)}
                  placeholder="20"
                  required
                />
                <div className="flex items-center gap-1.5 mt-2">
                  {[10, 25, 50, 100].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAddQtyInput(String(preset))}
                      className="px-2.5 py-1 rounded-lg bg-surface-muted text-[11px] font-bold text-foreground hover:bg-brand-50 hover:text-brand-700 border border-surface-border"
                    >
                      +{preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">
                  {isAr ? 'ملاحظة أو رقم فاتورة المورد (اختياري)' : 'Supplier Note / Invoice #'}
                </label>
                <Input
                  value={restockNote}
                  onChange={(e) => setRestockNote(e.target.value)}
                  placeholder={isAr ? 'مثال: توريد شركة جهينة - فاتورة 5541' : 'e.g. Supplier delivery batch #5541'}
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-surface-border">
                <Button type="button" variant="secondary" onClick={() => setRestockProduct(null)}>
                  {isAr ? 'إلغاء' : 'Cancel'}
                </Button>
                <Button type="submit" className="font-bold px-5">
                  {isAr ? 'تأكيد التوريد وحفظ الرصيد' : 'Confirm Restock'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
