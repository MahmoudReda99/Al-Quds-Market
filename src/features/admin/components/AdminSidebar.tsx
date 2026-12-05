import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  FolderTree,
  Package,
  UserCheck,
  Users,
  MapPin,
  Bike,
  Boxes,
  LogOut,
  ExternalLink,
  Store,
  ChevronRight,
  ChevronLeft,
  X,
} from 'lucide-react';
import { useAuthStore } from '@/features/auth/store';
import { useAdminStore } from '../adminStore';
import type { AdminTab } from '../types';
import { cn } from '@/lib/utils';
import Logo from '@/components/ui/Logo';

interface AdminSidebarProps {
  isMobileOpen: boolean;
  onCloseMobile: () => void;
}

export default function AdminSidebar({
  isMobileOpen,
  onCloseMobile,
}: AdminSidebarProps) {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const navigate = useNavigate();

  const user = useAuthStore((s) => s.user);
  const profile = useAuthStore((s) => s.profile);
  const signOut = useAuthStore((s) => s.signOut);
  const isOperator = user?.user_metadata?.staff_role === 'operator';

  const activeTab = useAdminStore((s) => s.activeTab);
  const setActiveTab = useAdminStore((s) => s.setActiveTab);

  const navItems: {
    id: AdminTab;
    labelAr: string;
    labelEn: string;
    icon: typeof LayoutDashboard;
    badge?: string;
    adminOnly?: boolean;
  }[] = [
    {
      id: 'dashboard',
      labelAr: 'لوحة التحكم العامة',
      labelEn: 'Dashboard Overview',
      icon: LayoutDashboard,
    },
    {
      id: 'categories',
      labelAr: 'الأقسام والتصنيفات',
      labelEn: 'Categories',
      icon: FolderTree,
      adminOnly: true,
    },
    {
      id: 'products',
      labelAr: 'كتالوج المنتجات',
      labelEn: 'Products Catalog',
      icon: Package,
    },
    {
      id: 'users',
      labelAr: 'المستخدمين والمشرفين',
      labelEn: 'Staff & Users',
      icon: UserCheck,
      adminOnly: true,
    },
    {
      id: 'clients',
      labelAr: 'العملاء والزبائن',
      labelEn: 'Clients / Customers',
      icon: Users,
    },
    {
      id: 'delivery',
      labelAr: 'مناطق ورسوم التوصيل',
      labelEn: 'Delivery Zones & Fees',
      icon: MapPin,
      adminOnly: true,
    },
    {
      id: 'drivers',
      labelAr: 'مناديب التوصيل',
      labelEn: 'Drivers Fleet',
      icon: Bike,
    },
    {
      id: 'inventory',
      labelAr: 'المخزون والمستودع',
      labelEn: 'Inventory Control',
      icon: Boxes,
    },
  ];

  const visibleNavItems = isOperator ? navItems.filter((item) => !item.adminOnly) : navItems;

  const handleSelectTab = (tabId: AdminTab) => {
    setActiveTab(tabId);
    onCloseMobile();
  };

  const handleLogout = async () => {
    if (window.confirm(isAr ? 'هل أنت متأكد من تسجيل الخروج من لوحة الإدارة؟' : 'Are you sure you want to log out?')) {
      await signOut();
      navigate('/');
    }
  };

  const ChevronIcon = isAr ? ChevronLeft : ChevronRight;

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-brand-950 text-brand-100/90">
      {/* Brand Header */}
      <div>
        <div className="flex items-center justify-between border-b border-brand-900/90 px-5 py-4">
          <Link
            to="/admin"
            className="flex items-center gap-3 transition-opacity hover:opacity-90"
            onClick={() => setActiveTab('dashboard')}
          >
            <Logo size="sm" variant="badge" showText={false} />
            <div className="min-w-0">
              <h1 className="text-base font-black text-white tracking-tight truncate">
                {isAr ? 'القدس ماركت' : 'Al Quds Market'}
              </h1>
              <p className="text-[11px] font-semibold text-accent-300">
                {isAr ? 'لوحة الإدارة والتشغيل' : 'Admin Operations'}
              </p>
            </div>
          </Link>

          {/* Close button for mobile drawer */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-xl p-1.5 text-brand-200/70 hover:bg-brand-900 hover:text-white lg:hidden"
            aria-label="Close Sidebar"
          >
            <X size={20} />
          </button>
        </div>

        {/* Current Admin User Pill */}
        <div className="mx-3 my-3 rounded-2xl bg-brand-900/70 border border-brand-800/80 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-brand-700 to-accent-500 text-white font-bold text-sm shadow-sm">
              {(profile?.full_name || user?.email || 'A').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-white truncate">
                {profile?.full_name || (isAr ? 'مدير النظام' : 'Admin User')}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="inline-block h-2 w-2 rounded-full bg-accent-400 animate-pulse" />
                <span className="text-[10px] font-medium text-brand-200/80">
                  {isOperator
                    ? isAr
                      ? 'مشغل عمليات'
                      : 'Operator'
                    : isAr
                    ? 'مدير بصلاحيات كاملة'
                    : 'Super Admin'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Nav Links */}
        <nav className="space-y-1 px-3 py-2">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectTab(item.id)}
                className={cn(
                  'group flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all text-start',
                  isActive
                    ? 'bg-brand-700 text-white shadow-md shadow-black/25 ring-1 ring-accent-400/35'
                    : 'text-brand-100/75 hover:bg-brand-900/70 hover:text-white'
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    size={17}
                    className={cn(
                      'shrink-0 transition-transform group-hover:scale-110',
                      isActive ? 'text-accent-300' : 'text-brand-300/70 group-hover:text-accent-300'
                    )}
                  />
                  <span className="truncate">{isAr ? item.labelAr : item.labelEn}</span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {item.badge && (
                    <span className="rounded-full bg-accent-400/20 px-2 py-0.5 text-[10px] font-bold text-accent-300">
                      {item.badge}
                    </span>
                  )}
                  {isActive && <ChevronIcon size={14} className="text-accent-300 opacity-90" />}
                </div>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Footer / Logout */}
      <div className="border-t border-brand-900/90 p-3 space-y-1.5">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-between rounded-xl px-3.5 py-2 text-xs font-semibold text-brand-200/75 hover:bg-brand-900/70 hover:text-white transition-colors"
        >
          <div className="flex items-center gap-2.5">
            <Store size={15} className="text-brand-300/70" />
            <span>{isAr ? 'عرض متجر العملاء' : 'View Storefront'}</span>
          </div>
          <ExternalLink size={13} className="opacity-50" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-950/50 hover:text-rose-200 transition-colors border border-rose-900/40"
        >
          <LogOut size={16} className="shrink-0" />
          <span>{isAr ? 'تسجيل الخروج' : 'Log Out'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Left Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:fixed lg:inset-y-0 start-0 z-30 border-e border-brand-900 shadow-xl">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          {/* Drawer Body */}
          <div className="relative flex w-72 max-w-[85vw] flex-col shadow-2xl animate-fade-in z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
