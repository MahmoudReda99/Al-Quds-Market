import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Header from './Header';
import Footer from './Footer';
import CartDrawer from '@/components/ui/CartDrawer';
import ProductQuickViewModal from '@/features/catalog/ProductQuickViewModal';
import FloatingBasketBar from '@/components/storefront/FloatingBasketBar';
import DeliveryLocationSelectorModal from '@/features/delivery/DeliveryLocationSelectorModal';
import { useAuthStore } from '@/features/auth/store';

/**
 * Wraps all customer-facing pages with the shared Header, Footer, CartDrawer,
 * ProductQuickViewModal, FloatingBasketBar, and DeliveryLocationSelectorModal.
 * Renders a consistent global Back button on every page other than the home page.
 */
export default function StorefrontLayout() {
  const { i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();

  const profile = useAuthStore((s) => s.profile);
  const isCustomer = !profile || profile.role !== 'admin';

  const isHomePage = location.pathname === '/';
  const isRtl = i18n.language === 'ar';
  const BackIcon = isRtl ? ArrowRight : ArrowLeft;

  const handleGoBack = () => {
    if (location.key !== 'default' && window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <Header />
      {isCustomer && <CartDrawer />}
      <ProductQuickViewModal />
      <DeliveryLocationSelectorModal />
      {isCustomer && <FloatingBasketBar />}
      <main id="main-content" className="flex-1">
        {!isHomePage && (
          <div className="no-print mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={handleGoBack}
              className="group inline-flex items-center gap-2 rounded-2xl border border-surface-border bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-foreground shadow-xs transition-all hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800 active:scale-95"
              aria-label={isRtl ? 'رجوع' : 'Go Back'}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-xl bg-brand-50 text-brand-700 transition-colors group-hover:bg-brand-700 group-hover:text-white">
                <BackIcon
                  size={14}
                  className="transition-transform group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5"
                />
              </span>
              <span>{isRtl ? 'رجوع' : 'Back'}</span>
            </button>
          </div>
        )}
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
