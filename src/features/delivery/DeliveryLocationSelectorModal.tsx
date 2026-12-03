import { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { MapPin, X, Check, Search, Building2, Home } from 'lucide-react';
import { useDeliveryAreasQuery } from '@/features/checkout/hooks';
import { useDeliveryLocationStore } from './deliveryLocationStore';
import { localizedText, cn } from '@/lib/utils';
import i18n from '@/lib/i18n';
import type { SupportedLanguage } from '@/lib/i18n';
import type { DeliveryArea } from '@/types';

export default function DeliveryLocationSelectorModal() {
  const { t } = useTranslation();
  const lang = (i18n.language as SupportedLanguage) ?? 'ar';
  const isRtl = lang === 'ar';

  const isOpen = useDeliveryLocationStore((s) => s.isSelectorOpen);
  const setOpen = useDeliveryLocationStore((s) => s.setSelectorOpen);
  const selectedAreaId = useDeliveryLocationStore((s) => s.selectedAreaId);
  const setSelectedArea = useDeliveryLocationStore((s) => s.setSelectedArea);
  const detailedAddress = useDeliveryLocationStore((s) => s.detailedAddress);
  const setDetailedAddress = useDeliveryLocationStore((s) => s.setDetailedAddress);

  const { data: deliveryAreas = [], isLoading } = useDeliveryAreasQuery();

  const [searchQuery, setSearchQuery] = useState('');
  const [localAddress, setLocalAddress] = useState(detailedAddress);

  useEffect(() => {
    if (isOpen) {
      setLocalAddress(detailedAddress);
      setSearchQuery('');
    }
  }, [isOpen, detailedAddress]);

  // Lock body scroll when open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const filteredAreas = useMemo(() => {
    if (!searchQuery.trim()) return deliveryAreas;
    const q = searchQuery.toLowerCase().trim();
    return deliveryAreas.filter((area) => {
      const arName = area.name_ar?.toLowerCase() || '';
      const enName = area.name_en?.toLowerCase() || '';
      return arName.includes(q) || enName.includes(q);
    });
  }, [deliveryAreas, searchQuery]);

  if (!isOpen) return null;

  const handleSelectArea = (area: DeliveryArea) => {
    setSelectedArea(area);
    if (localAddress.trim()) {
      setDetailedAddress(localAddress.trim());
    }
    setOpen(false);
  };

  const handleSaveAndClose = () => {
    if (localAddress.trim()) {
      setDetailedAddress(localAddress.trim());
    }
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="delivery-modal-title"
      className="fixed inset-x-0 bottom-0 top-[76px] sm:top-[84px] z-[48] flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
    >
      {/* Backdrop */}
      <div
        onClick={() => setOpen(false)}
        className="fixed inset-x-0 bottom-0 top-[76px] sm:top-[84px] bg-black/60 backdrop-blur-xs transition-opacity"
      />

      {/* Modal Card / Bottom Sheet on mobile */}
      <div className="relative z-10 w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-surface-border bg-white shadow-2xl overflow-hidden flex flex-col max-h-[calc(100dvh-5.5rem)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-surface-border px-5 py-4 bg-surface-muted/30">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
              <MapPin size={18} />
            </div>
            <div>
              <h2 id="delivery-modal-title" className="text-base font-black text-foreground">
                {isRtl ? 'اختر منطقة التوصيل' : 'Select Delivery Area'}
              </h2>
              <p className="text-[11px] text-foreground-muted">
                {isRtl
                  ? 'مدينة 6 أكتوبر وضواحيها والشيخ زايد'
                  : '6th of October City & Sheikh Zayed'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-foreground-muted hover:bg-surface-muted hover:text-foreground transition-colors"
            aria-label={t('common.cancel')}
          >
            <X size={18} />
          </button>
        </div>

        {/* Search input */}
        <div className="p-4 border-b border-surface-border/60 bg-white">
          <div className="relative">
            <Search
              size={16}
              className="absolute start-3 top-1/2 -translate-y-1/2 text-foreground-subtle pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isRtl ? 'ابحث عن الحي أو المنطقة...' : 'Search district or zone...'}
              className="w-full rounded-2xl border border-surface-border bg-surface-muted ps-9 pe-4 py-2.5 text-xs text-foreground placeholder:text-foreground-subtle focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>
        </div>

        {/* Districts list */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {isLoading ? (
            <div className="space-y-2 py-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-12 rounded-2xl bg-surface-muted animate-pulse" />
              ))}
            </div>
          ) : filteredAreas.length === 0 ? (
            <div className="py-8 text-center text-xs text-foreground-muted">
              {isRtl ? 'لا توجد منطقة مطابقة للبحث' : 'No matching areas found'}
            </div>
          ) : (
            filteredAreas.map((area) => {
              const isSelected = area.id === selectedAreaId;
              const name = localizedText(area.name_ar, area.name_en, lang);

              return (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => handleSelectArea(area)}
                  className={cn(
                    'w-full flex items-center justify-between p-3.5 rounded-2xl border text-start transition-all',
                    isSelected
                      ? 'border-brand-600 bg-brand-50/70 shadow-xs'
                      : 'border-surface-border hover:border-brand-300 hover:bg-surface-muted/50'
                  )}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={cn(
                        'flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-colors',
                        isSelected
                          ? 'bg-brand-700 text-white'
                          : 'bg-surface-muted text-foreground-subtle'
                      )}
                    >
                      <Building2 size={16} />
                    </div>
                    <span
                      className={cn(
                        'text-xs sm:text-sm font-bold truncate',
                        isSelected ? 'text-brand-800' : 'text-foreground'
                      )}
                    >
                      {name}
                    </span>
                  </div>

                  {isSelected && (
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-700 text-white shadow-xs">
                      <Check size={14} className="stroke-[3]" />
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Detailed Address input (Optional) */}
        <div className="border-t border-surface-border p-4 bg-surface-muted/20 space-y-3">
          <div>
            <label className="flex items-center gap-1.5 text-[11px] font-bold text-foreground mb-1">
              <Home size={13} className="text-brand-700" />
              <span>{isRtl ? 'تفاصيل العنوان (الشارع، رقم العمارة، الطابق)' : 'Address details (Street, bldg, floor)'}</span>
              <span className="text-foreground-subtle text-[10px]">({isRtl ? 'اختياري' : 'optional'})</span>
            </label>
            <input
              type="text"
              value={localAddress}
              onChange={(e) => setLocalAddress(e.target.value)}
              placeholder={isRtl ? 'مثال: شارع الروضة، عمارة 15، شقة 4' : 'e.g., Al Rawdah St., Bldg 15, Apt 4'}
              className="w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-xs text-foreground placeholder:text-foreground-subtle focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
            />
          </div>

          <button
            type="button"
            onClick={handleSaveAndClose}
            className="w-full py-2.5 rounded-xl bg-brand-700 text-white font-bold text-xs shadow-md hover:bg-brand-800 active:scale-98 transition-all"
          >
            {isRtl ? 'تأكيد وحفظ العنوان' : 'Confirm & Save Address'}
          </button>
        </div>
      </div>
    </div>
  );
}
