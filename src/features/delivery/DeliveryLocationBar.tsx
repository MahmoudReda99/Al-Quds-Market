import { MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import { useDeliveryLocationStore } from './deliveryLocationStore';
import { localizedText } from '@/lib/utils';
import i18n from '@/lib/i18n';
import type { SupportedLanguage } from '@/lib/i18n';

interface DeliveryLocationBarProps {
  className?: string;
  variant?: 'banner' | 'compact';
}

export default function DeliveryLocationBar({
  className = '',
  variant = 'banner',
}: DeliveryLocationBarProps) {
  const lang = (i18n.language as SupportedLanguage) ?? 'ar';
  const isRtl = lang === 'ar';
  const ChevronIcon = isRtl ? ChevronLeft : ChevronRight;

  const selectedArea = useDeliveryLocationStore((s) => s.selectedArea);
  const detailedAddress = useDeliveryLocationStore((s) => s.detailedAddress);
  const setSelectorOpen = useDeliveryLocationStore((s) => s.setSelectorOpen);

  const areaName = selectedArea
    ? localizedText(selectedArea.name_ar, selectedArea.name_en, lang)
    : null;

  const displayText = areaName
    ? detailedAddress
      ? `${areaName} / ${detailedAddress}`
      : areaName
    : isRtl
    ? 'اختر منطقة التوصيل في 6 أكتوبر...'
    : 'Select delivery area in 6th of October...';

  if (variant === 'compact') {
    return (
      <button
        type="button"
        onClick={() => setSelectorOpen(true)}
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-surface-border bg-white text-xs font-semibold hover:border-brand-300 hover:bg-surface-muted/50 transition-all text-start max-w-[220px] sm:max-w-xs ${className}`}
        aria-label={isRtl ? 'تغيير منطقة التوصيل' : 'Change delivery area'}
      >
        <MapPin size={14} className="text-brand-700 shrink-0" />
        <span className="truncate text-foreground font-bold">{areaName || (isRtl ? 'منطقة التوصيل' : 'Delivery Area')}</span>
        <ChevronIcon size={14} className="text-foreground-muted shrink-0 ms-auto" />
      </button>
    );
  }

  return (
    <div className={`w-full ${className}`}>
      <button
        type="button"
        onClick={() => setSelectorOpen(true)}
        className="w-full flex items-center justify-between rounded-2xl border border-surface-border bg-white px-4 py-3 shadow-xs hover:border-brand-300 hover:shadow-card transition-all text-start group"
        aria-label={isRtl ? 'اختر أو غيّر منطقة التوصيل' : 'Select or change delivery area'}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-accent-300 shadow-xs">
            <MapPin size={18} />
          </div>
          <div className="min-w-0">
            <span className="block text-[11px] font-medium text-foreground-muted leading-tight">
              {isRtl ? 'التوصيل إلى' : 'Delivering to'}
            </span>
            <span className="block text-xs sm:text-sm font-bold text-brand-700 group-hover:text-brand-800 transition-colors truncate">
              {displayText}
            </span>
          </div>
        </div>
        <ChevronIcon
          size={18}
          className="text-foreground-muted shrink-0 group-hover:text-brand-700 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 transition-all"
        />
      </button>
    </div>
  );
}
