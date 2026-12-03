import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Loader2,
} from 'lucide-react';
import {
  fetchAllDeliveryAreasAdmin,
  updateDeliveryAreaAdmin,
  createDeliveryAreaAdmin,
  deleteDeliveryAreaAdmin,
} from '@/features/checkout/api';
import type { DeliveryArea } from '@/types';
import FreeDeliveryPromotionCard from '../FreeDeliveryPromotionCard';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';

export default function DeliveryZonesTab() {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';
  const queryClient = useQueryClient();

  // Query delivery areas
  const { data: deliveryAreas = [], isLoading } = useQuery({
    queryKey: ['admin-delivery-areas'],
    queryFn: fetchAllDeliveryAreasAdmin,
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArea, setEditingArea] = useState<DeliveryArea | null>(null);

  // Form State
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [fee, setFee] = useState('15');
  const [threshold, setThreshold] = useState('150');
  const [isActive, setIsActive] = useState(true);
  const [modalError, setModalError] = useState<string | null>(null);

  // Mutations
  const updateAreaMutation = useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: {
        name_ar?: string;
        name_en?: string;
        fee?: number;
        free_delivery_threshold?: number | null;
        is_active?: boolean;
      };
    }) => updateDeliveryAreaAdmin(id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-delivery-areas'] });
      queryClient.invalidateQueries({ queryKey: ['delivery-areas'] });
      closeModal();
    },
  });

  const createAreaMutation = useMutation({
    mutationFn: (data: {
      name_ar: string;
      name_en: string;
      fee: number;
      free_delivery_threshold: number | null;
    }) => createDeliveryAreaAdmin(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-delivery-areas'] });
      queryClient.invalidateQueries({ queryKey: ['delivery-areas'] });
      closeModal();
    },
    onError: (err: unknown) => {
      setModalError(err instanceof Error ? err.message : 'Failed to add zone');
    },
  });

  const deleteAreaMutation = useMutation({
    mutationFn: (id: string) => deleteDeliveryAreaAdmin(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-delivery-areas'] });
      queryClient.invalidateQueries({ queryKey: ['delivery-areas'] });
    },
  });

  const openAddModal = () => {
    setEditingArea(null);
    setNameAr('');
    setNameEn('');
    setFee('15');
    setThreshold('150');
    setIsActive(true);
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (area: DeliveryArea) => {
    setEditingArea(area);
    setNameAr(area.name_ar);
    setNameEn(area.name_en);
    setFee(String(area.fee));
    setThreshold(area.free_delivery_threshold ? String(area.free_delivery_threshold) : '');
    setIsActive(area.is_active);
    setModalError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingArea(null);
    setModalError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setModalError(null);

    if (!nameAr.trim() || !nameEn.trim()) {
      setModalError(isAr ? 'يرجى إدخال اسم المنطقة بالعربية والإنجليزية' : 'Please provide zone names');
      return;
    }

    const parsedFee = parseFloat(fee);
    if (isNaN(parsedFee) || parsedFee < 0) {
      setModalError(isAr ? 'يرجى إدخال رسوم توصيل صحيحة' : 'Invalid fee amount');
      return;
    }

    const parsedThreshold = threshold.trim() ? parseFloat(threshold) : null;

    if (editingArea) {
      updateAreaMutation.mutate({
        id: editingArea.id,
        updates: {
          name_ar: nameAr.trim(),
          name_en: nameEn.trim(),
          fee: parsedFee,
          free_delivery_threshold: parsedThreshold,
          is_active: isActive,
        },
      });
    } else {
      createAreaMutation.mutate({
        name_ar: nameAr.trim(),
        name_en: nameEn.trim(),
        fee: parsedFee,
        free_delivery_threshold: parsedThreshold,
      });
    }
  };

  const handleSyncAllAreas = async (newThreshold: number | null) => {
    try {
      for (const area of deliveryAreas) {
        await updateDeliveryAreaAdmin(area.id, {
          free_delivery_threshold: newThreshold,
        });
      }
      queryClient.invalidateQueries({ queryKey: ['admin-delivery-areas'] });
      queryClient.invalidateQueries({ queryKey: ['delivery-areas'] });
    } catch (err) {
      console.error('Failed to sync areas:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Free Delivery Promotion Card with Enable/Disable & Min Amount Editor */}
      <FreeDeliveryPromotionCard
        isAr={isAr}
        onSyncAllAreas={handleSyncAllAreas}
      />

      {/* 2. Zones Header & Add Zone Button */}
      <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-base sm:text-lg font-black text-foreground">
              {isAr ? 'جدول مناطق وأحياء التوصيل' : 'Delivery Zones Table'}
            </h3>
            <p className="text-xs text-foreground-muted mt-0.5">
              {isAr
                ? `إجمالي ${deliveryAreas.length} منطقة توصيل معرفة بالنظام`
                : `${deliveryAreas.length} active delivery zones configured`}
            </p>
          </div>

          <Button
            onClick={openAddModal}
            className="px-4 py-2 text-xs font-bold shadow-sm flex items-center gap-1.5"
          >
            <Plus size={15} />
            <span>{isAr ? 'إضافة منطقة جديدة' : 'Add New Zone'}</span>
          </Button>
        </div>
      </div>

      {/* 3. Delivery Zones Table */}
      <div className="rounded-3xl border border-surface-border bg-white shadow-card overflow-hidden">
        {isLoading ? (
          <div className="flex min-h-[300px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-brand-700" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead className="bg-surface-muted/50 border-b border-surface-border text-foreground-muted text-xs">
                <tr>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'المنطقة (عربي)' : 'Zone (Arabic)'}</th>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'المنطقة (إنجليزي)' : 'Zone (English)'}</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'رسوم التوصيل' : 'Delivery Fee'}</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'حد التوصيل المجاني' : 'Free Threshold'}</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'الحالة' : 'Status'}</th>
                  <th className="py-3 px-4 text-end font-semibold">{isAr ? 'الإجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {deliveryAreas.map((area) => (
                  <tr key={area.id} className="hover:bg-surface-muted/20 transition-colors">
                    {/* Arabic Name */}
                    <td className="py-3.5 px-4 font-bold text-foreground">
                      <div className="flex items-center gap-2">
                        <MapPin size={14} className="text-brand-700 shrink-0" />
                        <span>{area.name_ar}</span>
                      </div>
                    </td>

                    {/* English Name */}
                    <td className="py-3.5 px-4 font-medium text-foreground-muted">
                      {area.name_en}
                    </td>

                    {/* Fee */}
                    <td className="py-3.5 px-4 text-center font-black text-brand-800">
                      {Number(area.fee).toFixed(2)} {isAr ? 'ج.م' : 'EGP'}
                    </td>

                    {/* Free Delivery Threshold */}
                    <td className="py-3.5 px-4 text-center font-semibold text-foreground">
                      {area.free_delivery_threshold ? (
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
                          {area.free_delivery_threshold} {isAr ? 'ج.م' : 'EGP'}
                        </span>
                      ) : (
                        <span className="text-foreground-subtle">—</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() =>
                          updateAreaMutation.mutate({
                            id: area.id,
                            updates: { is_active: !area.is_active },
                          })
                        }
                        className={cn(
                          'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold transition-all',
                          area.is_active
                            ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                            : 'bg-rose-100 text-rose-800 hover:bg-rose-200'
                        )}
                      >
                        {area.is_active ? <Check size={12} /> : <X size={12} />}
                        <span>{area.is_active ? (isAr ? 'مفعلة' : 'Active') : (isAr ? 'معطلة' : 'Inactive')}</span>
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-end">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(area)}
                          className="p-1.5 rounded-xl border border-surface-border text-foreground hover:bg-surface-muted hover:border-brand-400 transition-colors"
                          title={isAr ? 'تعديل المنطقة' : 'Edit Zone'}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(isAr ? `تأكيد حذف منطقة "${area.name_ar}"؟` : `Delete zone "${area.name_en}"?`)) {
                              deleteAreaMutation.mutate(area.id);
                            }
                          }}
                          className="p-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors"
                          title={isAr ? 'حذف المنطقة' : 'Delete Zone'}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal: Add or Edit Zone */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-surface-border space-y-5 animate-scale-in">
            <div className="flex items-center justify-between border-b border-surface-border pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <MapPin size={20} />
                </div>
                <h3 className="text-base sm:text-lg font-black text-foreground">
                  {editingArea
                    ? isAr
                      ? 'تعديل منطقة التوصيل'
                      : 'Edit Delivery Zone'
                    : isAr
                    ? 'إضافة منطقة توصيل جديدة'
                    : 'Add Delivery Zone'}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl p-1.5 text-foreground-muted hover:bg-surface-muted hover:text-foreground"
              >
                <X size={18} />
              </button>
            </div>

            {modalError && (
              <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
                {modalError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-foreground mb-1">
                  {isAr ? 'اسم المنطقة بالعربية' : 'Zone Name (Arabic)'} *
                </label>
                <Input
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  placeholder="مثال: الحي الأول - 6 أكتوبر"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">
                  {isAr ? 'اسم المنطقة بالإنجليزية' : 'Zone Name (English)'} *
                </label>
                <Input
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  placeholder="e.g. 1st District - 6th of October"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">
                    {isAr ? 'رسوم التوصيل (ج.م)' : 'Delivery Fee (EGP)'} *
                  </label>
                  <Input
                    type="number"
                    step="0.5"
                    value={fee}
                    onChange={(e) => setFee(e.target.value)}
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">
                    {isAr ? 'حد التوصيل المجاني' : 'Free Threshold'}
                  </label>
                  <Input
                    type="number"
                    value={threshold}
                    onChange={(e) => setThreshold(e.target.value)}
                    placeholder="150"
                  />
                </div>
              </div>

              {editingArea && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="checkbox"
                    id="areaIsActive"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 rounded text-brand-600 focus:ring-brand-500"
                  />
                  <label htmlFor="areaIsActive" className="font-bold text-foreground cursor-pointer">
                    {isAr ? 'المنطقة مفعلة ومتاحة للطلب بالمتجر' : 'Zone is active and available'}
                  </label>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-surface-border">
                <Button type="button" variant="secondary" onClick={closeModal}>
                  {isAr ? 'إلغاء' : 'Cancel'}
                </Button>
                <Button
                  type="submit"
                  disabled={createAreaMutation.isPending || updateAreaMutation.isPending}
                  className="font-bold px-5"
                >
                  {(createAreaMutation.isPending || updateAreaMutation.isPending) && (
                    <Loader2 size={14} className="animate-spin me-1.5" />
                  )}
                  <span>{editingArea ? (isAr ? 'حفظ التعديلات' : 'Save Changes') : (isAr ? 'إضافة المنطقة' : 'Add Zone')}</span>
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
