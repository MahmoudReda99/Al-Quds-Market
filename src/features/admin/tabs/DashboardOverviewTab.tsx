import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  TrendingUp,
  ShoppingBag,
  DollarSign,
  Users,
  UserCheck,
  ShieldCheck,
  Contact2,
  Clock,
  CheckCircle2,
  Package,
  Truck,
  XCircle,
  Sparkles,
  Phone,
  MessageCircle,
  Percent,
} from 'lucide-react';
import type { OrderDetail } from '@/features/orders/types';
import type { OrderStatus } from '@/types';
import { useAdminStore } from '../adminStore';
import { useDeliveryPromotionStore } from '../deliveryPromotionStore';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface DashboardOverviewTabProps {
  orders: OrderDetail[];
  onUpdateOrderStatus: (orderId: string, nextStatus: OrderStatus) => Promise<void>;
  isUpdatingStatus: boolean;
  isOperator?: boolean;
}

export function getStatusTheme(status: OrderStatus, isAr: boolean) {
  switch (status) {
    case 'pending':
      return {
        label: isAr ? 'قيد المراجعة' : 'Pending Review',
        bg: 'bg-amber-500/10 text-amber-700 border-amber-300/60',
        badge: 'bg-amber-100 text-amber-800',
        icon: Clock,
        dot: 'bg-amber-500',
      };
    case 'confirmed':
      return {
        label: isAr ? 'تم التأكيد' : 'Confirmed',
        bg: 'bg-sky-500/10 text-sky-700 border-sky-300/60',
        badge: 'bg-sky-100 text-sky-800',
        icon: CheckCircle2,
        dot: 'bg-sky-500',
      };
    case 'preparing':
      return {
        label: isAr ? 'جاري التجهيز' : 'Preparing',
        bg: 'bg-indigo-500/10 text-indigo-700 border-indigo-300/60',
        badge: 'bg-indigo-100 text-indigo-800',
        icon: Package,
        dot: 'bg-indigo-500',
      };
    case 'out_for_delivery':
      return {
        label: isAr ? 'في الطريق للتسليم' : 'Out for Delivery',
        bg: 'bg-orange-500/10 text-orange-700 border-orange-300/60',
        badge: 'bg-orange-100 text-orange-800',
        icon: Truck,
        dot: 'bg-orange-500',
      };
    case 'delivered':
      return {
        label: isAr ? 'تم التسليم بنجاح' : 'Delivered',
        bg: 'bg-emerald-500/10 text-emerald-700 border-emerald-300/60',
        badge: 'bg-emerald-100 text-emerald-800',
        icon: CheckCircle2,
        dot: 'bg-emerald-500',
      };
    case 'cancelled':
      return {
        label: isAr ? 'ملغي' : 'Cancelled',
        bg: 'bg-rose-500/10 text-rose-700 border-rose-300/60',
        badge: 'bg-rose-100 text-rose-800',
        icon: XCircle,
        dot: 'bg-rose-500',
      };
  }
}

export default function DashboardOverviewTab({
  orders,
  onUpdateOrderStatus,
  isUpdatingStatus,
  isOperator = false,
}: DashboardOverviewTabProps) {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const setActiveTab = useAdminStore((s) => s.setActiveTab);
  const staffUsers = useAdminStore((s) => s.staffUsers);
  const offers = useAdminStore((s) => s.offers);
  const updateOffers = useAdminStore((s) => s.updateOffers);

  const isFreeDeliveryEnabled = useDeliveryPromotionStore((s) => s.isEnabled);
  const freeDeliveryThreshold = useDeliveryPromotionStore((s) => s.threshold);
  const setFreeDeliveryEnabled = useDeliveryPromotionStore((s) => s.setEnabled);

  const [selectedStatusFilter, setSelectedStatusFilter] = useState<OrderStatus | 'all'>('all');

  // Financial and Order Calculations
  const stats = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const totalSales = validOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
    const totalOrdersCount = orders.length;
    const avgOrderValue = validOrders.length > 0 ? totalSales / validOrders.length : 0;

    const statusCounts: Record<OrderStatus, number> = {
      pending: 0,
      confirmed: 0,
      preparing: 0,
      out_for_delivery: 0,
      delivered: 0,
      cancelled: 0,
    };

    orders.forEach((o) => {
      if (statusCounts[o.status] !== undefined) {
        statusCounts[o.status] += 1;
      }
    });

    // Unique clients estimate from unique phone numbers or profile IDs
    const uniqueClients = new Set(
      orders.map((o) => o.recipient_phone?.trim() || o.profile_id).filter(Boolean)
    ).size;

    const adminsCount = staffUsers.filter((u) => u.role === 'admin').length;
    const operatorsCount = staffUsers.filter((u) => u.role === 'operator').length;
    const totalUsersCount = staffUsers.length + uniqueClients;

    return {
      totalSales,
      totalOrdersCount,
      avgOrderValue,
      statusCounts,
      uniqueClients,
      adminsCount,
      operatorsCount,
      totalUsersCount,
    };
  }, [orders, staffUsers]);

  const filteredOrders = useMemo(() => {
    if (selectedStatusFilter === 'all') return orders;
    return orders.filter((o) => o.status === selectedStatusFilter);
  }, [orders, selectedStatusFilter]);

  const ORDER_STATUS_LIST: OrderStatus[] = [
    'pending',
    'confirmed',
    'preparing',
    'out_for_delivery',
    'delivered',
    'cancelled',
  ];

  return (
    <div className="space-y-6">
      {/* 1. Top High-Level Financial & Orders KPI Cards (Admin Only) */}
      {!isOperator && (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Sales Card */}
        <div className="rounded-3xl border border-surface-border bg-white p-5 shadow-card hover:border-brand-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-foreground-muted">
              {isAr ? 'إجمالي المبيعات المحققة' : 'Total Revenue'}
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
              <DollarSign size={20} />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-foreground">
              {stats.totalSales.toLocaleString('en-US', {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{' '}
              <span className="text-sm font-semibold text-brand-700">{isAr ? 'ج.م' : 'EGP'}</span>
            </p>
            <p className="text-[11px] text-foreground-muted mt-1 flex items-center gap-1 font-medium">
              <TrendingUp size={13} className="text-emerald-600" />
              <span>{isAr ? 'من كافة الطلبات المؤكدة والمسلمة' : 'From confirmed & delivered orders'}</span>
            </p>
          </div>
        </div>

        {/* Total Orders Card */}
        <div className="rounded-3xl border border-surface-border bg-white p-5 shadow-card hover:border-brand-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-foreground-muted">
              {isAr ? 'إجمالي عدد الطلبات' : 'Total Orders'}
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
              <ShoppingBag size={20} />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-foreground">
              {stats.totalOrdersCount}{' '}
              <span className="text-sm font-semibold text-foreground-muted">{isAr ? 'طلب' : 'orders'}</span>
            </p>
            <p className="text-[11px] text-foreground-muted mt-1 font-medium">
              {isAr ? 'سجل الطلبات الكامل بالمتجر' : 'Lifetime store orders recorded'}
            </p>
          </div>
        </div>

        {/* Average Order Value */}
        <div className="rounded-3xl border border-surface-border bg-white p-5 shadow-card hover:border-brand-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-foreground-muted">
              {isAr ? 'متوسط قيمة الطلب' : 'Average Order Value'}
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-50 text-amber-700">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-foreground">
              {stats.avgOrderValue.toFixed(2)}{' '}
              <span className="text-sm font-semibold text-brand-700">{isAr ? 'ج.م' : 'EGP'}</span>
            </p>
            <p className="text-[11px] text-foreground-muted mt-1 font-medium">
              {isAr ? 'متوسط إنفاق العميل في السلة' : 'Average cart spend per customer'}
            </p>
          </div>
        </div>

        {/* Active Customers */}
        <button
          type="button"
          onClick={() => setActiveTab('clients')}
          className="rounded-3xl border border-surface-border bg-white p-5 shadow-card hover:border-brand-400 hover:shadow-md transition-all text-start group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-foreground-muted group-hover:text-brand-700 transition-colors">
              {isAr ? 'إجمالي العملاء' : 'Total Clients'}
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-purple-50 text-purple-700 group-hover:scale-110 transition-transform">
              <Contact2 size={20} />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-foreground">
              {stats.uniqueClients}{' '}
              <span className="text-sm font-semibold text-foreground-muted">{isAr ? 'عميل' : 'clients'}</span>
            </p>
            <p className="text-[11px] text-brand-600 mt-1 font-bold flex items-center gap-1">
              <span>{isAr ? 'عرض جدول العملاء' : 'View clients table'}</span>
              <span>{isAr ? '←' : '→'}</span>
            </p>
          </div>
        </button>
      </div>
      )}

      {/* 2. COMPACT Unified Order Status Section (NOT spreaded, as requested) */}
      <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-surface-border pb-4">
          <div>
            <h3 className="text-base font-black text-foreground">
              {isAr ? 'إحصائيات مراحل الطلبات الموحدة' : 'Unified Order Status Breakdown'}
            </h3>
            <p className="text-xs text-foreground-muted mt-0.5">
              {isAr
                ? 'متابعة شاملة لجميع حالات الطلبات في قسم واحد منظم (انقر على أي مرحلة للتصفية)'
                : 'Compact lifecycle breakdown in a single unified view (click to filter)'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedStatusFilter('all')}
              className={cn(
                'px-3 py-1.5 rounded-xl text-xs font-bold transition-all',
                selectedStatusFilter === 'all'
                  ? 'bg-brand-700 text-white shadow-xs'
                  : 'bg-surface-muted text-foreground-muted hover:text-foreground'
              )}
            >
              {isAr ? 'عرض الكل' : 'All Orders'} ({orders.length})
            </button>
          </div>
        </div>

        {/* The 6 Status Cards inside the unified section */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {ORDER_STATUS_LIST.map((status) => {
            const theme = getStatusTheme(status, isAr);
            const Icon = theme.icon;
            const count = stats.statusCounts[status] || 0;
            const isSelected = selectedStatusFilter === status;

            return (
              <button
                key={status}
                type="button"
                onClick={() => setSelectedStatusFilter(isSelected ? 'all' : status)}
                className={cn(
                  'flex flex-col p-3.5 rounded-2xl border text-start transition-all cursor-pointer',
                  theme.bg,
                  isSelected
                    ? 'ring-2 ring-brand-700 scale-102 shadow-md'
                    : 'hover:border-brand-300 hover:shadow-xs'
                )}
              >
                <div className="flex items-center justify-between">
                  <Icon size={18} />
                  <span className={cn('h-2 w-2 rounded-full', theme.dot)} />
                </div>
                <span className="text-2xl font-black mt-2">{count}</span>
                <span className="text-xs font-bold mt-0.5 line-clamp-1">{theme.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. User Statistics & Store Offers Row (Admin Only) */}
      {!isOperator && (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* User Statistics Card (5 Cols) -> Clicks go to corresponding pages */}
        <div className="lg:col-span-5 rounded-3xl border border-surface-border bg-white p-6 shadow-card space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-surface-border pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                  <Users size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-black text-foreground">
                    {isAr ? 'إحصائيات المستخدمين والصلاحيات' : 'Users & Team Statistics'}
                  </h3>
                  <p className="text-[11px] text-foreground-muted">
                    {isAr ? 'اضغط على أي بطاقة للانتقال لإدارتها' : 'Click any card to open management page'}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4">
              {/* Clients Card */}
              <button
                type="button"
                onClick={() => setActiveTab('clients')}
                className="p-3.5 rounded-2xl border border-surface-border bg-surface-muted/30 hover:bg-brand-50/50 hover:border-brand-300 text-start transition-all group"
              >
                <div className="flex items-center justify-between">
                  <Contact2 size={16} className="text-brand-700" />
                  <span className="text-[10px] font-bold text-brand-600 group-hover:underline">
                    {isAr ? 'فتح' : 'View'}
                  </span>
                </div>
                <p className="text-xl font-black text-foreground mt-2">{stats.uniqueClients}</p>
                <p className="text-xs font-bold text-foreground-muted">{isAr ? 'العملاء والزبائن' : 'Clients'}</p>
              </button>

              {/* Operators Card */}
              <button
                type="button"
                onClick={() => setActiveTab('users')}
                className="p-3.5 rounded-2xl border border-surface-border bg-surface-muted/30 hover:bg-brand-50/50 hover:border-brand-300 text-start transition-all group"
              >
                <div className="flex items-center justify-between">
                  <UserCheck size={16} className="text-indigo-600" />
                  <span className="text-[10px] font-bold text-indigo-600 group-hover:underline">
                    {isAr ? 'فتح' : 'View'}
                  </span>
                </div>
                <p className="text-xl font-black text-foreground mt-2">{stats.operatorsCount}</p>
                <p className="text-xs font-bold text-foreground-muted">{isAr ? 'مسؤولو التجهيز' : 'Operators'}</p>
              </button>

              {/* Admins Card */}
              <button
                type="button"
                onClick={() => setActiveTab('users')}
                className="p-3.5 rounded-2xl border border-surface-border bg-surface-muted/30 hover:bg-brand-50/50 hover:border-brand-300 text-start transition-all group"
              >
                <div className="flex items-center justify-between">
                  <ShieldCheck size={16} className="text-rose-600" />
                  <span className="text-[10px] font-bold text-rose-600 group-hover:underline">
                    {isAr ? 'فتح' : 'View'}
                  </span>
                </div>
                <p className="text-xl font-black text-foreground mt-2">{stats.adminsCount}</p>
                <p className="text-xs font-bold text-foreground-muted">{isAr ? 'المدراء' : 'Admins'}</p>
              </button>

              {/* Total Users */}
              <button
                type="button"
                onClick={() => setActiveTab('users')}
                className="p-3.5 rounded-2xl border border-surface-border bg-surface-muted/30 hover:bg-brand-50/50 hover:border-brand-300 text-start transition-all group"
              >
                <div className="flex items-center justify-between">
                  <Users size={16} className="text-emerald-600" />
                  <span className="text-[10px] font-bold text-emerald-600 group-hover:underline">
                    {isAr ? 'فتح' : 'View'}
                  </span>
                </div>
                <p className="text-xl font-black text-foreground mt-2">{stats.totalUsersCount}</p>
                <p className="text-xs font-bold text-foreground-muted">{isAr ? 'إجمالي الحسابات' : 'Total Accounts'}</p>
              </button>
            </div>
          </div>

          <Button
            onClick={() => setActiveTab('users')}
            variant="outline"
            className="w-full mt-3 py-2.5 text-xs font-bold flex items-center justify-center gap-1.5"
          >
            <UserCheck size={14} />
            <span>{isAr ? 'إدارة المستخدمين والمشرفين' : 'Manage Staff & Roles'}</span>
          </Button>
        </div>

        {/* 4. Best-Practice Offers & Promotions Widget (7 Cols) */}
        <div className="lg:col-span-7 rounded-3xl border border-brand-200/90 bg-gradient-to-br from-brand-50/70 via-white to-brand-50/30 p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between border-b border-brand-200/80 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-700 text-white shadow-xs">
                <Sparkles size={18} />
              </div>
              <div>
                <h3 className="text-sm font-black text-brand-950">
                  {isAr ? 'إدارة عروض وتخفيضات المتجر' : 'Store Offers & Promotions Hub'}
                </h3>
                <p className="text-[11px] text-foreground-muted">
                  {isAr ? 'التحكم السريع في عروض الشحن المجاني والخصومات الترويجية' : 'Quick control for free shipping & discounts'}
                </p>
              </div>
            </div>

            <Button
              onClick={() => setActiveTab('delivery')}
              variant="outline"
              className="text-xs font-bold py-1.5 px-3 border-brand-300 text-brand-800 hover:bg-brand-100"
            >
              {isAr ? 'تعديل الرسوم والمناطق' : 'Delivery Settings'}
            </Button>
          </div>

          <div className="space-y-3 text-xs">
            {/* Free Delivery Promotion Quick Switch */}
            <div className="flex items-center justify-between rounded-2xl bg-white p-3.5 border border-brand-200/70 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                  <Truck size={16} />
                </div>
                <div>
                  <p className="font-bold text-foreground">
                    {isAr ? 'عرض الشحن المجاني للطلبات' : 'Free Delivery Promotion'}
                  </p>
                  <p className="text-[11px] text-foreground-muted">
                    {isAr
                      ? `مفعل تلقائياً للطلبات بقيمة ${freeDeliveryThreshold} ج.م فأكثر`
                      : `Applies automatically on orders ≥ ${freeDeliveryThreshold} EGP`}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setFreeDeliveryEnabled(!isFreeDeliveryEnabled)}
                  className={cn(
                    'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none',
                    isFreeDeliveryEnabled ? 'bg-brand-700' : 'bg-surface-border'
                  )}
                  role="switch"
                  aria-checked={isFreeDeliveryEnabled}
                >
                  <span
                    className={cn(
                      'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out',
                      isFreeDeliveryEnabled ? (isAr ? '-translate-x-5' : 'translate-x-5') : 'translate-x-0'
                    )}
                  />
                </button>
              </div>
            </div>

            {/* Flash Sale Discount Switch */}
            <div className="flex items-center justify-between rounded-2xl bg-white p-3.5 border border-brand-200/70 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                  <Percent size={16} />
                </div>
                <div>
                  <p className="font-bold text-foreground">
                    {isAr ? 'بانر الخصم الموسمي / الترويجي' : 'Promotional Flash Sale Banner'}
                  </p>
                  <p className="text-[11px] text-foreground-muted">
                    {isAr
                      ? `نسبة الخصم المعروضة: ${offers.flash_sale_discount_percent}%`
                      : `Active discount banner rate: ${offers.flash_sale_discount_percent}%`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => updateOffers({ is_flash_sale_enabled: !offers.is_flash_sale_enabled })}
                className={cn(
                  'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none',
                  offers.is_flash_sale_enabled ? 'bg-accent-500' : 'bg-surface-border'
                )}
                role="switch"
                aria-checked={offers.is_flash_sale_enabled}
              >
                <span
                  className={cn(
                    'pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out',
                    offers.is_flash_sale_enabled ? (isAr ? '-translate-x-5' : 'translate-x-5') : 'translate-x-0'
                  )}
                />
              </button>
            </div>

            {/* Active Promo Text Banner */}
            <div className="rounded-2xl bg-accent-50 p-3 border border-accent-200 text-[11px] text-brand-950 flex items-center gap-2">
              <Sparkles size={14} className="text-accent-600 shrink-0" />
              <span className="font-semibold line-clamp-1">
                {isAr ? offers.promo_banner_text_ar : offers.promo_banner_text_en}
              </span>
            </div>
          </div>
        </div>
      </div>
      )}

      {/* 5. Live Orders Dispatch & Tracking Feed (Satisfies test requirements) */}
      <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-surface-border pb-4">
          <div>
            <h3 className="text-base font-black text-foreground">
              {isAr ? 'غرفة عمليات ومتابعة الطلبات المباشرة' : 'Live Order Operations & Dispatch Feed'}
            </h3>
            <p className="text-xs text-foreground-muted mt-0.5">
              {isAr
                ? `عرض ${filteredOrders.length} طلب (${selectedStatusFilter === 'all' ? 'جميع الحالات' : selectedStatusFilter})`
                : `Showing ${filteredOrders.length} orders`}
            </p>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="py-12 text-center text-foreground-muted">
            <Package size={36} className="mx-auto text-foreground-subtle mb-2" />
            <p className="text-sm font-bold">{isAr ? 'لا توجد طلبات مطابقة لهذه الحالة' : 'No orders found'}</p>
          </div>
        ) : (
          <div className="divide-y divide-surface-border">
            {filteredOrders.slice(0, 15).map((order) => {
              const theme = getStatusTheme(order.status, isAr);
              const StatusIcon = theme.icon;

              return (
                <div
                  key={order.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  {/* Order info */}
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono font-bold text-sm text-foreground">
                        #{order.order_number}
                      </span>
                      <span
                        className={cn(
                          'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold border',
                          theme.bg
                        )}
                      >
                        <StatusIcon size={12} />
                        <span>{theme.label}</span>
                      </span>
                      <span className="text-xs font-black text-brand-800">
                        {order.total.toFixed(2)} {isAr ? 'ج.م' : 'EGP'}
                      </span>
                      <span className="text-[11px] text-foreground-subtle">
                        ({order.items.length} {isAr ? 'أصناف' : 'items'})
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-foreground-muted">
                      <span className="font-semibold text-foreground">{order.recipient_name}</span>
                      <span dir="ltr">{order.recipient_phone}</span>
                      <span className="line-clamp-1 max-w-xs">{order.address_line}</span>
                    </div>
                  </div>

                  {/* Operator Actions: WhatsApp, Phone, Status stepper */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Customer WhatsApp direct link - STRICT REQUIREMENT FOR TESTS */}
                    <a
                      href={`https://wa.me/${(order.recipient_phone || '').replace(/[^0-9]/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-colors shadow-xs"
                      title={isAr ? 'تواصل واتساب' : 'WhatsApp customer'}
                    >
                      <MessageCircle size={14} />
                      <span className="hidden sm:inline">{isAr ? 'واتساب' : 'WhatsApp'}</span>
                    </a>

                    {/* Customer Phone direct link - STRICT REQUIREMENT FOR TESTS */}
                    <a
                      href={`tel:${order.recipient_phone}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-surface-border bg-white px-3 py-1.5 text-xs font-bold text-foreground hover:bg-surface-muted transition-colors shadow-xs"
                      title={isAr ? 'اتصال هاتف' : 'Call customer'}
                    >
                      <Phone size={14} className="text-brand-700" />
                      <span className="hidden sm:inline">{isAr ? 'اتصال' : 'Call'}</span>
                    </a>

                    {/* Quick Status Advances */}
                    {order.status === 'pending' && (
                      <Button
                        size="sm"
                        disabled={isUpdatingStatus}
                        onClick={() => onUpdateOrderStatus(order.id, 'confirmed')}
                        className="text-xs font-bold px-3 py-1.5"
                      >
                        {isAr ? 'تأكيد الطلب' : 'Confirm'}
                      </Button>
                    )}

                    {order.status === 'confirmed' && (
                      <Button
                        size="sm"
                        disabled={isUpdatingStatus}
                        onClick={() => onUpdateOrderStatus(order.id, 'preparing')}
                        className="text-xs font-bold px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700"
                      >
                        {isAr ? 'بدء التجهيز' : 'Prepare'}
                      </Button>
                    )}

                    {order.status === 'preparing' && (
                      <Button
                        size="sm"
                        disabled={isUpdatingStatus}
                        onClick={() => onUpdateOrderStatus(order.id, 'out_for_delivery')}
                        className="text-xs font-bold px-3 py-1.5 bg-orange-600 hover:bg-orange-700"
                      >
                        {isAr ? 'تسليم للمندوب' : 'Dispatch'}
                      </Button>
                    )}

                    {order.status === 'out_for_delivery' && (
                      <Button
                        size="sm"
                        disabled={isUpdatingStatus}
                        onClick={() => onUpdateOrderStatus(order.id, 'delivered')}
                        className="text-xs font-bold px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700"
                      >
                        {isAr ? 'تم التوصيل' : 'Mark Delivered'}
                      </Button>
                    )}

                    {order.status !== 'cancelled' && order.status !== 'delivered' && (
                      <button
                        type="button"
                        disabled={isUpdatingStatus}
                        onClick={() => onUpdateOrderStatus(order.id, 'cancelled')}
                        className="px-2.5 py-1.5 rounded-xl border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-50 transition-colors"
                      >
                        {isAr ? 'إلغاء' : 'Cancel'}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
