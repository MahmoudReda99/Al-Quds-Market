import { useState } from 'react';
import { useParams, useLocation, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useOrderQuery, useCancelOrderMutation } from './hooks';
import { getStatusBadge } from './OrdersPage';
import { localizedText, cn } from '@/lib/utils';
import i18n from '@/lib/i18n';
import type { SupportedLanguage } from '@/lib/i18n';
import type { OrderStatus } from '@/types';
import { Button } from '@/components/ui/Button';
import Logo from '@/components/ui/Logo';
import {
  Package,
  Calendar,
  MapPin,
  Phone,
  User,
  ShieldCheck,
  ArrowRight,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  Clock,
  Truck,
  AlertTriangle,
  XCircle,
  Copy,
  Check,
  Share2,
  Lock,
  Printer,
  Sparkles,
  Receipt,
} from 'lucide-react';
import { useAuthStore } from '@/features/auth/store';

const ORDER_STEPS: { status: OrderStatus; labelAr: string; labelEn: string; icon: typeof Clock }[] = [
  { status: 'pending', labelAr: 'استلام الطلب', labelEn: 'Order Received', icon: Clock },
  { status: 'confirmed', labelAr: 'تم التأكيد', labelEn: 'Confirmed', icon: CheckCircle2 },
  { status: 'preparing', labelAr: 'جاري التجهيز', labelEn: 'Preparing', icon: Package },
  { status: 'out_for_delivery', labelAr: 'في الطريق للتسليم', labelEn: 'Out for Delivery', icon: Truck },
  { status: 'delivered', labelAr: 'تم التوصيل', labelEn: 'Delivered', icon: CheckCircle2 },
];

function getStepIndex(status: OrderStatus): number {
  switch (status) {
    case 'pending':
      return 0;
    case 'confirmed':
      return 1;
    case 'preparing':
      return 2;
    case 'out_for_delivery':
      return 3;
    case 'delivered':
      return 4;
    case 'cancelled':
      return -1;
  }
}

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const lang = (i18n.language as SupportedLanguage) ?? 'ar';
  const isRtl = lang === 'ar';
  const ArrowIcon = isRtl ? ArrowRight : ArrowLeft;

  const isNewOrder = Boolean((location.state as { isNewOrder?: boolean })?.isNewOrder);

  const { data: order, isLoading, error } = useOrderQuery(id);
  const { mutateAsync: cancelOrder, isPending: isCancelling } = useCancelOrderMutation();

  const user = useAuthStore((s) => s.user);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const isGuest = !user || Boolean(user.is_anonymous) || Boolean(user.user_metadata?.is_guest);

  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleShareWhatsApp = () => {
    if (typeof window !== 'undefined') {
      const msg = isRtl
        ? `فاتورة ورابط طلبي رقم #${order?.order_number || ''} في القدس ماركت: ${window.location.href}`
        : `Receipt and order link #${order?.order_number || ''} at Al Quds Market: ${window.location.href}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
    }
  };

  const handlePrintReceipt = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-brand-700" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center animate-fade-in">
        <div className="rounded-3xl border border-surface-border bg-white p-8 shadow-card">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-red-50 text-red-600 mb-4">
            <XCircle size={40} />
          </div>
          <h2 className="text-xl font-bold text-foreground">
            {isRtl ? 'الطلب غير موجود' : 'Order Not Found'}
          </h2>
          <p className="mt-2 text-sm text-foreground-muted">
            {isRtl
              ? 'لم نتمكن من العثور على هذا الطلب أو ليس لديك صلاحية الوصول إليه.'
              : 'Could not find this order or you do not have permission to view it.'}
          </p>
          <Button onClick={() => navigate('/orders')} className="mt-6">
            {t('common.orders')}
          </Button>
        </div>
      </div>
    );
  }

  const statusBadge = getStatusBadge(order.status, lang);
  const StatusIcon = statusBadge.icon;
  const currentStep = getStepIndex(order.status);
  const isCancelled = order.status === 'cancelled';
  const canCancel = !isGuest && order.status === 'pending';

  const areaName = order.delivery_area
    ? localizedText(order.delivery_area.name_ar, order.delivery_area.name_en, lang)
    : '';

  const dateStr = new Date(order.created_at).toLocaleDateString(
    lang === 'ar' ? 'ar-EG' : 'en-US',
    {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }
  );

  const handleCancelOrder = async () => {
    try {
      setCancelError(null);
      await cancelOrder(order.id);
      setShowCancelConfirm(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setCancelError(msg);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 animate-fade-in print-clean">
      {/* Breadcrumb - Hidden in print */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-foreground-muted no-print" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-brand-700 transition-colors">
          {t('common.home')}
        </Link>
        <span>/</span>
        <Link to="/orders" className="hover:text-brand-700 transition-colors">
          {t('common.orders')}
        </Link>
        <span>/</span>
        <span className="font-semibold text-foreground">#{order.order_number}</span>
      </nav>

      {/* New Order Celebration Banner - Hidden in print */}
      {isNewOrder && (
        <div className="mb-8 rounded-3xl border border-brand-200 bg-fresh-gradient p-6 sm:p-8 shadow-card animate-scale-in no-print">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-3xl shadow-sm">
              🎉
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-brand-950">
                {t('checkout.orderPlaced')}
              </h2>
              <p className="mt-1 text-sm text-brand-900 leading-relaxed">
                {isRtl
                  ? `شكراً لتسوقك من القدس ماركت! تم تسجيل طلبك وإصدار فاتورتك رقم #${order.order_number} بنجاح وسيتواصل معك المندوب قريباً.`
                  : `Thank you for shopping at Al Quds Market! Your order and receipt #${order.order_number} have been issued successfully and our driver will contact you soon.`}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1.5 rounded-xl bg-white/90 px-3 py-1.5 text-xs font-bold text-brand-950 border border-brand-200 shadow-xs">
                  <Receipt size={14} className="text-brand-700" />
                  <span>
                    {isRtl
                      ? 'فاتورتك الرسمية جاهزة أدناه ويمكنك طباعتها أو حفظها في أي وقت.'
                      : 'Your official digital receipt is ready below. You can print or save it anytime.'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header Card: Order #, Date, Status & Actions Toolbar */}
      <div className="mb-8 rounded-3xl border border-surface-border bg-white p-6 shadow-card flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-black text-foreground sm:text-3xl">
              {isRtl ? 'فاتورة طلب رقم' : 'Order Receipt #'} {order.order_number}
            </h1>
            <div
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold border',
                statusBadge.bg
              )}
            >
              <StatusIcon size={14} />
              <span>{statusBadge.label}</span>
            </div>
          </div>
          <p className="flex items-center gap-1.5 text-xs text-foreground-muted mt-2">
            <Calendar size={13} />
            <span>{dateStr}</span>
          </p>
        </div>

        {/* Toolbar: Print, Copy link, WhatsApp, Cancel - Hidden in print */}
        <div className="flex flex-wrap items-center gap-2 no-print">
          <button
            type="button"
            onClick={handlePrintReceipt}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-surface-border bg-white text-xs font-bold text-foreground hover:bg-surface-muted hover:border-brand-300 transition-all shadow-xs active:scale-95"
            title={isRtl ? 'طباعة الفاتورة' : 'Print Receipt'}
          >
            <Printer size={14} className="text-brand-700" />
            <span>{isRtl ? 'طباعة الفاتورة' : 'Print Receipt'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-surface-border bg-white text-xs font-bold text-foreground hover:bg-surface-muted hover:border-brand-300 transition-all shadow-xs active:scale-95"
            title={isRtl ? 'نسخ رابط الفاتورة' : 'Copy receipt link'}
          >
            {isCopied ? <Check size={14} className="text-emerald-600 stroke-[3]" /> : <Copy size={14} />}
            <span>{isCopied ? (isRtl ? 'تم النسخ!' : 'Copied!') : (isRtl ? 'نسخ الرابط' : 'Copy Link')}</span>
          </button>

          <button
            type="button"
            onClick={handleShareWhatsApp}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-emerald-200 bg-emerald-50 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition-all shadow-xs active:scale-95"
            title={isRtl ? 'مشاركة عبر واتساب' : 'Share to WhatsApp'}
          >
            <Share2 size={14} />
            <span>{isRtl ? 'واتساب' : 'WhatsApp'}</span>
          </button>

          {canCancel && (
            <div>
              {showCancelConfirm ? (
                <div className="flex items-center gap-2 rounded-2xl border border-red-200 bg-red-50 p-2.5">
                  <span className="text-xs font-bold text-red-800">
                    {isRtl ? 'تأكيد إلغاء الطلب؟' : 'Confirm cancel?'}
                  </span>
                  <button
                    onClick={handleCancelOrder}
                    disabled={isCancelling}
                    className="rounded-xl bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 transition-colors disabled:opacity-50"
                  >
                    {isCancelling ? '...' : t('common.confirm')}
                  </button>
                  <button
                    onClick={() => setShowCancelConfirm(false)}
                    className="rounded-xl border border-red-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 transition-colors"
                  >
                    {t('common.cancel')}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowCancelConfirm(true)}
                  className="rounded-xl border border-red-200 bg-white px-4 py-2 text-xs font-bold text-red-700 hover:bg-red-50 transition-colors shadow-sm"
                >
                  {isRtl ? 'إلغاء الطلب' : 'Cancel Order'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {cancelError && (
        <div className="mb-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs font-semibold text-red-800 no-print">
          {cancelError}
        </div>
      )}

      {/* Guest Gated Live Tracking Card or Authenticated Live Stepper */}
      {!isCancelled ? (
        isGuest ? (
          /* Gated Tracking Card for Guests */
          <div className="mb-8 rounded-3xl border border-brand-200/90 bg-gradient-to-br from-brand-50/80 via-white to-brand-50/40 p-6 sm:p-8 shadow-card no-print animate-fade-in">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full bg-brand-100/90 px-3 py-1 text-xs font-bold text-brand-900 border border-brand-200">
                  <Lock size={13} className="text-brand-700" />
                  <span>{isRtl ? 'خاصية تتبع المندوب الحي' : 'Live Driver Tracking Feature'}</span>
                </div>

                <h2 className="text-lg sm:text-xl font-black text-brand-950">
                  {isRtl
                    ? 'تتبع خط سير المندوب والتوصيل المباشر متاح للأعضاء المسجلين'
                    : 'Real-time delivery & driver tracking is available for registered accounts'}
                </h2>

                <p className="text-xs sm:text-sm text-foreground-muted leading-relaxed">
                  {isRtl
                    ? 'تم تسجيل طلبك وإصدار فاتورتك بنجاح وهو قيد التجهيز بالفرع وسيتواصل معك المندوب هاتفياً فور وصوله. لمتابعة موقع المندوب لحظياً على الخريطة ومعرفة الوقت المتبقي حتى باب بيتك، سجل دخولك أو أنشئ حساباً مجاناً.'
                    : 'Your order was registered and receipt issued. It is being prepared and our driver will call you upon delivery. To track driver location live on the map, please sign in or register for free.'}
                </p>

                {/* Benefits */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 text-xs text-brand-950 font-semibold">
                  <div className="flex items-center gap-2 rounded-xl bg-white/90 px-3 py-2 border border-brand-200/70 shadow-xs">
                    <Truck size={14} className="text-brand-700 shrink-0" />
                    <span>{isRtl ? 'تتبع فوري لموقع المندوب' : 'Live driver location'}</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-white/90 px-3 py-2 border border-brand-200/70 shadow-xs">
                    <MapPin size={14} className="text-brand-700 shrink-0" />
                    <span>{isRtl ? 'حفظ العناوين للتوصيل' : 'Saved fast addresses'}</span>
                  </div>
                  <div className="flex items-center gap-2 rounded-xl bg-white/90 px-3 py-2 border border-brand-200/70 shadow-xs">
                    <Receipt size={14} className="text-brand-700 shrink-0" />
                    <span>{isRtl ? 'سجل فواتيرك السابقة' : 'Past receipts archive'}</span>
                  </div>
                </div>
              </div>

              <div className="shrink-0 w-full md:w-auto">
                <Button
                  onClick={() => openAuthModal('signup')}
                  className="w-full md:w-auto px-6 py-3.5 text-sm font-bold shadow-md shadow-brand-700/25 flex items-center justify-center gap-2"
                >
                  <Sparkles size={16} />
                  <span>{isRtl ? 'تسجيل الدخول / إنشاء حساب لتتبع الطلب' : 'Sign In / Register to Track Live'}</span>
                </Button>
                <p className="text-center text-[11px] text-foreground-subtle mt-2">
                  {isRtl ? 'خطوة سريعة تستغرق 30 ثانية فقط' : 'Takes less than 30 seconds'}
                </p>
              </div>
            </div>
          </div>
        ) : (
          /* Live Status Stepper for Registered Users */
          <div className="mb-8 rounded-3xl border border-surface-border bg-white p-6 sm:p-8 shadow-card no-print">
            <h2 className="text-sm font-bold text-foreground mb-6 uppercase tracking-wider">
              {isRtl ? 'تتبع حالة الطلب لحظياً' : 'Live Order Progress Tracker'}
            </h2>

            <div className="relative">
              {/* Progress line */}
              <div className="absolute top-1/2 start-6 end-6 -translate-y-1/2 h-1 bg-surface-muted hidden sm:block" />
              <div
                className="absolute top-1/2 start-6 -translate-y-1/2 h-1 bg-brand-600 hidden sm:block transition-all duration-500"
                style={{
                  width: `${(currentStep / (ORDER_STEPS.length - 1)) * 100}%`,
                }}
              />

              {/* Stepper items */}
              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-5 gap-4">
                {ORDER_STEPS.map((step, idx) => {
                  const isPassed = idx <= currentStep;
                  const isCurrent = idx === currentStep;
                  const StepIcon = step.icon;

                  return (
                    <div key={step.status} className="flex flex-col items-center text-center">
                      <div
                        className={cn(
                          'flex h-12 w-12 items-center justify-center rounded-2xl border-2 transition-all shadow-sm',
                          isCurrent
                            ? 'border-brand-600 bg-brand-700 text-white scale-110 shadow-brand-700/30'
                            : isPassed
                            ? 'border-brand-600 bg-brand-50 text-brand-700'
                            : 'border-surface-border bg-surface-muted text-foreground-subtle'
                        )}
                      >
                        <StepIcon size={20} />
                      </div>
                      <p
                        className={cn(
                          'mt-2.5 text-xs font-bold leading-tight',
                          isCurrent
                            ? 'text-brand-800'
                            : isPassed
                            ? 'text-foreground'
                            : 'text-foreground-subtle'
                        )}
                      >
                        {isRtl ? step.labelAr : step.labelEn}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )
      ) : (
        <div className="mb-8 rounded-3xl border border-red-200 bg-red-50 p-6 shadow-sm flex items-center gap-3 no-print">
          <AlertTriangle className="text-red-600 shrink-0" size={24} />
          <div>
            <h3 className="text-sm font-bold text-red-950">
              {isRtl ? 'تم إلغاء هذا الطلب' : 'This order has been cancelled'}
            </h3>
            <p className="text-xs text-red-800 mt-0.5">
              {isRtl
                ? 'تم إلغاء الطلب وتمت إعادة المنتجات للمخزون تلقائياً.'
                : 'The order was cancelled and inventory has been automatically restored.'}
            </p>
          </div>
        </div>
      )}

      {/* Official Digital Receipt Card */}
      <div className="rounded-3xl border border-surface-border bg-white shadow-card overflow-hidden print-clean print-border">
        {/* Receipt Header Banner */}
        <div className="border-b border-surface-border bg-surface-muted/50 p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Logo size="md" showText={false} />
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-brand-950">
                {isRtl ? 'القدس ماركت' : 'Al Quds Market'}
              </h2>
              <p className="text-xs font-semibold text-brand-700 mt-0.5">
                {isRtl ? 'فاتورة مبيعات إلكترونية معتمدة • الدفع نقداً عند الاستلام' : 'Official Sales Receipt • Cash on Delivery'}
              </p>
            </div>
          </div>

          <div className="text-start sm:text-end text-xs space-y-1">
            <p className="font-mono font-bold text-sm text-foreground">
              {isRtl ? 'رقم الفاتورة:' : 'Receipt #:'} #{order.order_number}
            </p>
            <p className="text-foreground-muted">{dateStr}</p>
            <p className="text-emerald-700 font-bold">
              {isRtl ? 'طريقة الدفع: الدفع عند الاستلام' : 'Payment: Cash on Delivery'}
            </p>
          </div>
        </div>

        {/* Customer & Delivery Information Grid */}
        <div className="p-6 sm:p-8 border-b border-surface-border bg-white">
          <h3 className="text-xs font-bold text-foreground-subtle uppercase tracking-wider mb-4">
            {isRtl ? 'بيانات العميل والتوصيل' : 'Customer & Delivery Info'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
            <div className="p-3.5 rounded-2xl bg-surface-muted/40 border border-surface-border">
              <span className="text-foreground-muted block mb-1">{isRtl ? 'اسم المستلم' : 'Recipient'}</span>
              <p className="font-bold text-foreground text-sm flex items-center gap-1.5">
                <User size={14} className="text-brand-700 shrink-0" />
                <span>{order.recipient_name}</span>
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-surface-muted/40 border border-surface-border">
              <span className="text-foreground-muted block mb-1">{isRtl ? 'رقم الهاتف' : 'Phone'}</span>
              <p className="font-bold text-foreground text-sm flex items-center gap-1.5" dir="ltr">
                <Phone size={14} className="text-brand-700 shrink-0" />
                <span>{order.recipient_phone}</span>
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-surface-muted/40 border border-surface-border">
              <span className="text-foreground-muted block mb-1">{isRtl ? 'منطقة التوصيل' : 'Delivery Area'}</span>
              <p className="font-bold text-foreground text-sm flex items-center gap-1.5">
                <MapPin size={14} className="text-brand-700 shrink-0" />
                <span>{areaName || '—'}</span>
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-surface-muted/40 border border-surface-border">
              <span className="text-foreground-muted block mb-1">{isRtl ? 'حالة الطلب' : 'Status'}</span>
              <p className="font-bold text-brand-800 text-sm flex items-center gap-1.5">
                <StatusIcon size={14} className="shrink-0" />
                <span>{statusBadge.label}</span>
              </p>
            </div>
          </div>

          <div className="mt-3 p-3.5 rounded-2xl bg-surface-muted/40 border border-surface-border text-xs">
            <span className="text-foreground-muted block mb-1">{isRtl ? 'العنوان بالتفصيل' : 'Full Address'}</span>
            <p className="font-semibold text-foreground leading-relaxed">{order.address_line}</p>
            {order.notes && (
              <p className="text-foreground-muted mt-1.5 pt-1.5 border-t border-surface-border italic">
                <span className="font-bold not-italic">{t('checkout.notes')}:</span> {order.notes}
              </p>
            )}
          </div>
        </div>

        {/* Itemized Table */}
        <div className="p-6 sm:p-8">
          <h3 className="text-xs font-bold text-foreground-subtle uppercase tracking-wider mb-4">
            {isRtl ? 'قائمة المنتجات المشتراة' : 'Purchased Items'} ({order.items.length})
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-surface-border text-foreground-muted text-xs">
                  <th className="py-2.5 px-3 text-start font-semibold">{isRtl ? 'م' : '#'}</th>
                  <th className="py-2.5 px-3 text-start font-semibold">{isRtl ? 'المنتج' : 'Product'}</th>
                  <th className="py-2.5 px-3 text-center font-semibold">{isRtl ? 'سعر الوحدة' : 'Unit Price'}</th>
                  <th className="py-2.5 px-3 text-center font-semibold">{isRtl ? 'الكمية' : 'Qty'}</th>
                  <th className="py-2.5 px-3 text-end font-semibold">{isRtl ? 'الإجمالي' : 'Total'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {order.items.map((item, idx) => {
                  const name = localizedText(item.product_name_ar, item.product_name_en, lang);
                  const unit = localizedText(item.unit_label_ar, item.unit_label_en, lang);

                  return (
                    <tr key={item.id} className="hover:bg-surface-muted/30 transition-colors">
                      <td className="py-3 px-3 text-foreground-subtle text-xs">{idx + 1}</td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 shrink-0 rounded-xl bg-surface-muted p-1 border border-surface-border flex items-center justify-center text-sm no-print">
                            {item.image_url ? (
                              <img src={item.image_url} alt="" className="h-full w-full rounded-lg object-contain" />
                            ) : (
                              <span>🛒</span>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-foreground">{name}</p>
                            <p className="text-[11px] text-foreground-muted">{unit}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-center text-foreground-muted font-medium">
                        {item.unit_price.toFixed(2)} {t('common.currency')}
                      </td>
                      <td className="py-3 px-3 text-center font-bold text-foreground">
                        {item.quantity}
                      </td>
                      <td className="py-3 px-3 text-end font-black text-brand-900">
                        {item.line_total.toFixed(2)} {t('common.currency')}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals Breakdown Card */}
          <div className="mt-6 pt-6 border-t border-surface-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-sm">
              <div className="flex items-center gap-2 text-xs font-bold text-brand-900">
                <ShieldCheck size={16} className="text-brand-700" />
                <span>{isRtl ? 'ضمان القدس ماركت والدفع عند الاستلام' : 'Al Quds Guarantee & Cash On Delivery'}</span>
              </div>
              <p className="text-[11px] text-foreground-muted leading-relaxed">
                {isRtl
                  ? 'يتم الدفع نقداً لمندوب التوصيل بعد استلام وفحص جميع الأصناف.'
                  : 'Payment is made in cash directly to the driver after inspecting your items.'}
              </p>
            </div>

            <div className="w-full sm:w-72 rounded-2xl bg-surface-muted/50 p-4 border border-surface-border space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-foreground-muted">
                <span>{t('common.subtotal')}</span>
                <span className="font-semibold text-foreground">{order.subtotal.toFixed(2)} {t('common.currency')}</span>
              </div>

              <div className="flex justify-between items-center text-foreground-muted">
                <span>{t('common.deliveryFee')}</span>
                {order.delivery_fee === 0 ? (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                    {t('common.free')}
                  </span>
                ) : (
                  <span className="font-semibold text-brand-700">
                    {order.delivery_fee.toFixed(2)} {t('common.currency')}
                  </span>
                )}
              </div>

              <div className="flex justify-between border-t border-surface-border pt-2.5 text-base font-black text-brand-950">
                <span>{t('common.total')}</span>
                <span className="text-brand-800">{order.total.toFixed(2)} {t('common.currency')}</span>
              </div>
            </div>
          </div>

          {/* Receipt Footer Note */}
          <div className="mt-8 pt-4 border-t border-surface-border text-center text-xs text-foreground-muted">
            <p className="font-semibold text-brand-900">
              {isRtl
                ? 'شكراً لتسوقكم من القدس ماركت! نتمنى لكم تجربة تسوق ممتعة.'
                : 'Thank you for shopping at Al Quds Market! We hope you enjoyed your experience.'}
            </p>
            <p className="text-[11px] text-foreground-subtle mt-1">
              {isRtl
                ? 'تم إصدار هذه الفاتورة الرقمية إلكترونياً وتعتبر سند استلام معتمد عند السداد.'
                : 'This digital receipt was generated automatically and serves as official receipt.'}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation and Actions Row - Hidden in print */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 no-print">
        <Link to="/orders">
          <Button variant="outline" className="px-5 py-2.5 text-xs font-bold flex items-center gap-1.5">
            <ArrowIcon size={14} />
            <span>{isRtl ? 'العودة لجميع طلباتي' : 'Back to My Orders'}</span>
          </Button>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrintReceipt}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-brand-300 bg-brand-50 text-xs font-bold text-brand-800 hover:bg-brand-100 transition-all shadow-xs"
          >
            <Printer size={15} />
            <span>{isRtl ? 'طباعة هذه الفاتورة' : 'Print This Receipt'}</span>
          </button>

          <Link to="/categories">
            <Button className="px-5 py-2.5 text-xs font-bold shadow-sm">
              {t('cart.continueShopping')}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
