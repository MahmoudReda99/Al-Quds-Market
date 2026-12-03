import { useTranslation } from 'react-i18next';
import { Menu, RefreshCw, Store, ExternalLink } from 'lucide-react';
import { useAdminStore } from '../adminStore';
import type { AdminTab } from '../types';
import { Link } from 'react-router-dom';

interface AdminHeaderProps {
  onOpenMobileSidebar: () => void;
  onRefreshData?: () => void;
  isRefreshing?: boolean;
}

export default function AdminHeader({
  onOpenMobileSidebar,
  onRefreshData,
  isRefreshing = false,
}: AdminHeaderProps) {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const activeTab = useAdminStore((s) => s.activeTab);

  const tabTitles: Record<AdminTab, { ar: string; en: string; subtitleAr: string; subtitleEn: string }> = {
    dashboard: {
      ar: 'لوحة التحكم والمؤشرات',
      en: 'Dashboard Overview',
      subtitleAr: 'نظرة شاملة على المبيعات، الطلبات، والعمليات الحية',
      subtitleEn: 'Comprehensive overview of sales, orders, and live store operations',
    },
    categories: {
      ar: 'إدارة الأقسام والتصنيفات',
      en: 'Categories Management',
      subtitleAr: 'تنظيم شجرة الأقسام، الصور، وترتيب العرض بالمتجر',
      subtitleEn: 'Organize category tree, display images, and storefront sorting',
    },
    products: {
      ar: 'كتالوج المنتجات والأسعار',
      en: 'Products Catalog',
      subtitleAr: 'إضافة وتعديل المنتجات، الأسعار، الباركود، والصور',
      subtitleEn: 'Add and edit products, pricing, barcodes, and images',
    },
    users: {
      ar: 'إدارة المستخدمين والمشرفين',
      en: 'Staff & Roles Management',
      subtitleAr: 'إدارة حسابات المدراء، مسؤولي التجهيز، وتحديد الصلاحيات',
      subtitleEn: 'Manage admin and operator accounts, roles, and security access',
    },
    clients: {
      ar: 'سجل العملاء والزبائن',
      en: 'Customer Directory',
      subtitleAr: 'بيانات العملاء، أرقام الهواتف، العناوين، وسجل المشتريات',
      subtitleEn: 'Customer profiles, delivery addresses, phone numbers, and total spend',
    },
    delivery: {
      ar: 'مناطق ورسوم التوصيل',
      en: 'Delivery Zones & Pricing',
      subtitleAr: 'تحديد رسوم التوصيل لكل حي وضبط عروض الشحن المجاني',
      subtitleEn: 'Configure neighborhood fees and free delivery rules',
    },
    drivers: {
      ar: 'أسطول مناديب التوصيل',
      en: 'Drivers Fleet',
      subtitleAr: 'متابعة حركة السائقين وتعيين الطلبات وحالة التوصيل',
      subtitleEn: 'Monitor courier availability, vehicle type, and active runs',
    },
    inventory: {
      ar: 'مراقبة وإدارة المخزون',
      en: 'Inventory Control',
      subtitleAr: 'متابعة النواقص، جرد المستودع، والتنبيه التلقائي للمنتجات المنتهية',
      subtitleEn: 'Track stock balances, low-stock warnings, and warehouse refills',
    },
  };

  const currentMeta = tabTitles[activeTab] || tabTitles.dashboard;

  return (
    <header className="sticky top-0 z-20 border-b border-surface-border bg-white/95 backdrop-blur-md px-4 py-3.5 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile Toggle & Title */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileSidebar}
            className="rounded-xl p-2 text-foreground-muted hover:bg-surface-muted hover:text-foreground lg:hidden"
            aria-label="Open Navigation"
          >
            <Menu size={22} />
          </button>

          <div>
            <h2 className="text-lg sm:text-xl font-black text-foreground tracking-tight">
              {isAr ? currentMeta.ar : currentMeta.en}
            </h2>
            <p className="hidden sm:block text-xs text-foreground-muted mt-0.5">
              {isAr ? currentMeta.subtitleAr : currentMeta.subtitleEn}
            </p>
          </div>
        </div>

        {/* Right: Quick Actions */}
        <div className="flex items-center gap-2.5">
          {onRefreshData && (
            <button
              type="button"
              onClick={onRefreshData}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 rounded-xl border border-surface-border bg-white px-3 py-2 text-xs font-bold text-foreground hover:bg-surface-muted hover:border-brand-300 transition-all shadow-xs active:scale-95 disabled:opacity-50"
              title={isAr ? 'تحديث البيانات' : 'Refresh Data'}
            >
              <RefreshCw
                size={14}
                className={isRefreshing ? 'animate-spin text-brand-700' : 'text-foreground-muted'}
              />
              <span className="hidden sm:inline">
                {isAr ? 'تحديث' : 'Refresh'}
              </span>
            </button>
          )}

          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-bold text-brand-800 hover:bg-brand-100 transition-all shadow-xs"
          >
            <Store size={14} />
            <span className="hidden sm:inline">{isAr ? 'المتجر' : 'Store'}</span>
            <ExternalLink size={12} className="opacity-60" />
          </Link>
        </div>
      </div>
    </header>
  );
}
