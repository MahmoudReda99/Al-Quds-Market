import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Bike,
  Plus,
  Pencil,
  Trash2,
  Phone,
  MessageCircle,
  Search,
  X,
  LayoutGrid,
  Table as TableIcon,
  Star,
  Car,
  Truck,
} from 'lucide-react';
import { useAdminStore } from '../adminStore';
import type { DeliveryDriver, DriverStatus, DriverVehicleType } from '../types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { cn } from '@/lib/utils';

export default function DriversManagementTab() {
  const { i18n } = useTranslation();
  const isAr = i18n.language === 'ar';

  const drivers = useAdminStore((s) => s.drivers);
  const addDriver = useAdminStore((s) => s.addDriver);
  const updateDriver = useAdminStore((s) => s.updateDriver);
  const removeDriver = useAdminStore((s) => s.removeDriver);

  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<DriverStatus | 'all'>('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<DeliveryDriver | null>(null);

  // Form State
  const [nameAr, setNameAr] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [vehicleType, setVehicleType] = useState<DriverVehicleType>('motorcycle');
  const [status, setStatus] = useState<DriverStatus>('available');
  const [formError, setFormError] = useState<string | null>(null);

  const filteredDrivers = useMemo(() => {
    return drivers.filter((d) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const mAr = d.name_ar.toLowerCase().includes(q);
        const mEn = d.name_en.toLowerCase().includes(q);
        const mPhone = d.phone.includes(q);
        if (!mAr && !mEn && !mPhone) return false;
      }
      if (statusFilter !== 'all' && d.status !== statusFilter) return false;
      return true;
    });
  }, [drivers, searchQuery, statusFilter]);

  const openAddModal = () => {
    setEditingDriver(null);
    setNameAr('');
    setNameEn('');
    setPhone('');
    setAvatarUrl('');
    setVehicleType('motorcycle');
    setStatus('available');
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (driver: DeliveryDriver) => {
    setEditingDriver(driver);
    setNameAr(driver.name_ar);
    setNameEn(driver.name_en);
    setPhone(driver.phone);
    setAvatarUrl(driver.avatar_url || '');
    setVehicleType(driver.vehicle_type);
    setStatus(driver.status);
    setFormError(null);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingDriver(null);
    setFormError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!nameAr.trim() || !phone.trim()) {
      setFormError(isAr ? 'يرجى إدخال اسم المندوب ورقم الهاتف' : 'Please provide driver name and phone');
      return;
    }

    if (editingDriver) {
      updateDriver(editingDriver.id, {
        name_ar: nameAr.trim(),
        name_en: nameEn.trim() || nameAr.trim(),
        phone: phone.trim(),
        avatar_url: avatarUrl.trim() || null,
        vehicle_type: vehicleType,
        status,
      });
    } else {
      addDriver({
        name_ar: nameAr.trim(),
        name_en: nameEn.trim() || nameAr.trim(),
        phone: phone.trim(),
        avatar_url: avatarUrl.trim() || null,
        vehicle_type: vehicleType,
        status,
      });
    }

    closeModal();
  };

  const handleDelete = (driver: DeliveryDriver) => {
    const msg = isAr
      ? `هل أنت متأكد من حذف المندوب "${driver.name_ar}" من الأسطول؟`
      : `Are you sure you want to remove driver "${driver.name_en}"?`;
    if (window.confirm(msg)) {
      removeDriver(driver.id);
    }
  };

  const getStatusBadge = (st: DriverStatus) => {
    switch (st) {
      case 'available':
        return {
          label: isAr ? 'متاح للطلب' : 'Available',
          badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
          dot: 'bg-emerald-500',
        };
      case 'delivering':
        return {
          label: isAr ? 'في الطريق لتسليم طلب' : 'Delivering',
          badge: 'bg-orange-100 text-orange-800 border-orange-200',
          dot: 'bg-orange-500',
        };
      case 'offline':
        return {
          label: isAr ? 'غير متصل' : 'Offline',
          badge: 'bg-surface-subtle text-foreground-muted border-surface-border',
          dot: 'bg-foreground-subtle',
        };
    }
  };

  const getVehicleLabel = (vt: DriverVehicleType) => {
    switch (vt) {
      case 'motorcycle':
        return { label: isAr ? 'موتوسيكل' : 'Motorcycle', icon: Bike };
      case 'car':
        return { label: isAr ? 'سيارة' : 'Car', icon: Car };
      case 'van':
        return { label: isAr ? 'فان توصيل' : 'Delivery Van', icon: Truck };
      case 'scooter':
        return { label: isAr ? 'سكوتر' : 'Scooter', icon: Bike };
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Controls: Search, View Toggle, Filter, Add Driver */}
      <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search
              size={16}
              className="absolute start-3.5 top-1/2 -translate-y-1/2 text-foreground-muted"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isAr ? 'بحث عن مندوب بالاسم أو الهاتف...' : 'Search drivers...'}
              className="w-full rounded-2xl border border-surface-border bg-surface-muted/40 py-2.5 ps-10 pe-4 text-xs text-foreground placeholder:text-foreground-subtle focus:border-brand-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* View Mode Toggle: Cards vs Table */}
            <div className="flex rounded-xl border border-surface-border p-1 bg-surface-muted/50">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={cn(
                  'p-1.5 rounded-lg transition-colors',
                  viewMode === 'cards' ? 'bg-white shadow-xs text-brand-700 font-bold' : 'text-foreground-muted hover:text-foreground'
                )}
                title={isAr ? 'عرض بطاقات' : 'Cards view'}
              >
                <LayoutGrid size={16} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={cn(
                  'p-1.5 rounded-lg transition-colors',
                  viewMode === 'table' ? 'bg-white shadow-xs text-brand-700 font-bold' : 'text-foreground-muted hover:text-foreground'
                )}
                title={isAr ? 'عرض جدول' : 'Table view'}
              >
                <TableIcon size={16} />
              </button>
            </div>

            {/* Status Filter */}
            <div className="flex rounded-xl border border-surface-border p-1 bg-surface-muted/50 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={cn(
                  'px-3 py-1 rounded-lg transition-colors',
                  statusFilter === 'all' ? 'bg-white shadow-xs font-bold text-foreground' : 'text-foreground-muted'
                )}
              >
                {isAr ? 'الكل' : 'All'} ({drivers.length})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('available')}
                className={cn(
                  'px-3 py-1 rounded-lg transition-colors',
                  statusFilter === 'available' ? 'bg-white shadow-xs font-bold text-emerald-800' : 'text-foreground-muted'
                )}
              >
                {isAr ? 'المتاحين' : 'Available'}
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('delivering')}
                className={cn(
                  'px-3 py-1 rounded-lg transition-colors',
                  statusFilter === 'delivering' ? 'bg-white shadow-xs font-bold text-orange-800' : 'text-foreground-muted'
                )}
              >
                {isAr ? 'في توصيل' : 'Delivering'}
              </button>
            </div>

            <Button
              onClick={openAddModal}
              className="px-4 py-2 text-xs font-bold shadow-sm flex items-center gap-1.5"
            >
              <Plus size={15} />
              <span>{isAr ? 'إضافة مندوب جديد' : 'Add Driver'}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Drivers List */}
      {filteredDrivers.length === 0 ? (
        <div className="rounded-3xl border border-surface-border bg-white p-16 text-center text-foreground-muted shadow-card">
          <Bike size={40} className="mx-auto text-foreground-subtle mb-3" />
          <h3 className="text-base font-bold text-foreground">
            {isAr ? 'لا يوجد مناديب مطابقين' : 'No drivers found'}
          </h3>
          <p className="text-xs text-foreground-muted mt-1">
            {isAr ? 'أضف مندوباً جديداً لأسطول التوصيل أو جرب تغيير كلمة البحث.' : 'Add a new driver or adjust filters.'}
          </p>
        </div>
      ) : viewMode === 'cards' ? (
        /* Cards View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filteredDrivers.map((driver) => {
            const stBadge = getStatusBadge(driver.status);
            const vInfo = getVehicleLabel(driver.vehicle_type);
            const VehicleIcon = vInfo.icon;
            const rawPhone = driver.phone.replace(/[^0-9]/g, '');

            return (
              <div
                key={driver.id}
                className="rounded-3xl border border-surface-border bg-white p-5 shadow-card hover:border-brand-300 transition-all flex flex-col justify-between space-y-4"
              >
                {/* Driver Header */}
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="relative">
                      {driver.avatar_url ? (
                        <img
                          src={driver.avatar_url}
                          alt={driver.name_ar}
                          className="h-14 w-14 rounded-2xl object-cover border-2 border-surface-border shadow-xs"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-700 text-xl font-bold border-2 border-brand-200">
                          {driver.name_ar.charAt(0)}
                        </div>
                      )}
                      <span
                        className={cn(
                          'absolute -bottom-1 -end-1 h-4 w-4 rounded-full border-2 border-white',
                          stBadge.dot
                        )}
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(driver)}
                        className="p-1.5 rounded-xl border border-surface-border text-foreground hover:bg-surface-muted transition-colors"
                        title={isAr ? 'تعديل' : 'Edit'}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(driver)}
                        className="p-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors"
                        title={isAr ? 'حذف' : 'Delete'}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3">
                    <h4 className="text-base font-black text-foreground">{driver.name_ar}</h4>
                    <p className="text-xs text-foreground-muted">{driver.name_en}</p>
                    <p className="text-xs font-semibold text-brand-700 mt-1" dir="ltr">
                      {driver.phone}
                    </p>
                  </div>
                </div>

                {/* Details & Status */}
                <div className="space-y-2 border-t border-surface-border pt-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-foreground-muted flex items-center gap-1.5">
                      <VehicleIcon size={14} className="text-brand-700" />
                      <span>{vInfo.label}</span>
                    </span>
                    <span
                      className={cn(
                        'px-2 py-0.5 rounded-full text-[11px] font-bold border',
                        stBadge.badge
                      )}
                    >
                      {stBadge.label}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-foreground-muted text-[11px]">
                    <span>{isAr ? 'طلبات مكتملة:' : 'Completed:'} {driver.completed_orders_count}</span>
                    <span className="flex items-center gap-0.5 text-amber-600 font-bold">
                      <Star size={11} className="fill-amber-500 text-amber-500" />
                      <span>{driver.rating.toFixed(1)}</span>
                    </span>
                  </div>
                </div>

                {/* Actions: Call & WhatsApp */}
                <div className="flex items-center gap-2 pt-1 border-t border-surface-border">
                  <a
                    href={`https://wa.me/${rawPhone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 text-xs font-bold transition-colors shadow-2xs"
                  >
                    <MessageCircle size={14} />
                    <span>{isAr ? 'واتساب' : 'WhatsApp'}</span>
                  </a>

                  <a
                    href={`tel:${driver.phone}`}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-surface-muted text-foreground border border-surface-border hover:bg-brand-50 hover:text-brand-700 text-xs font-bold transition-colors shadow-2xs"
                  >
                    <Phone size={14} />
                    <span>{isAr ? 'اتصال' : 'Call'}</span>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="rounded-3xl border border-surface-border bg-white shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead className="bg-surface-muted/50 border-b border-surface-border text-foreground-muted text-xs">
                <tr>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'المندوب' : 'Driver'}</th>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'رقم الهاتف' : 'Phone'}</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'وسيلة التوصيل' : 'Vehicle'}</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'الحالة' : 'Status'}</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'التقييم' : 'Rating'}</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'الطلبات المنجزة' : 'Orders'}</th>
                  <th className="py-3 px-4 text-end font-semibold">{isAr ? 'الإجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {filteredDrivers.map((driver) => {
                  const stBadge = getStatusBadge(driver.status);
                  const vInfo = getVehicleLabel(driver.vehicle_type);
                  const VehicleIcon = vInfo.icon;
                  const rawPhone = driver.phone.replace(/[^0-9]/g, '');

                  return (
                    <tr key={driver.id} className="hover:bg-surface-muted/20 transition-colors">
                      {/* Name & Avatar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          {driver.avatar_url ? (
                            <img
                              src={driver.avatar_url}
                              alt=""
                              className="h-10 w-10 rounded-xl object-cover border border-surface-border"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-700 font-bold border border-brand-200">
                              {driver.name_ar.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="font-bold text-foreground">{driver.name_ar}</p>
                            <p className="text-[11px] text-foreground-muted">{driver.name_en}</p>
                          </div>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="py-3.5 px-4 font-semibold text-foreground" dir="ltr">
                        {driver.phone}
                      </td>

                      {/* Vehicle */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-surface-muted border border-surface-border text-xs font-semibold">
                          <VehicleIcon size={14} className="text-brand-700" />
                          <span>{vInfo.label}</span>
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={cn(
                            'inline-block px-2.5 py-0.5 rounded-full text-xs font-bold border',
                            stBadge.badge
                          )}
                        >
                          {stBadge.label}
                        </span>
                      </td>

                      {/* Rating */}
                      <td className="py-3.5 px-4 text-center font-bold text-amber-700">
                        ★ {driver.rating.toFixed(1)}
                      </td>

                      {/* Orders */}
                      <td className="py-3.5 px-4 text-center font-bold text-foreground">
                        {driver.completed_orders_count}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-end">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={`https://wa.me/${rawPhone}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition-colors"
                            title={isAr ? 'واتساب' : 'WhatsApp'}
                          >
                            <MessageCircle size={14} />
                          </a>
                          <a
                            href={`tel:${driver.phone}`}
                            className="p-1.5 rounded-xl border border-surface-border text-foreground hover:bg-surface-muted transition-colors"
                            title={isAr ? 'اتصال' : 'Call'}
                          >
                            <Phone size={14} className="text-brand-700" />
                          </a>
                          <button
                            type="button"
                            onClick={() => openEditModal(driver)}
                            className="p-1.5 rounded-xl border border-surface-border text-foreground hover:bg-surface-muted transition-colors"
                            title={isAr ? 'تعديل' : 'Edit'}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(driver)}
                            className="p-1.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors"
                            title={isAr ? 'حذف' : 'Delete'}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Driver Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-surface-border space-y-5 animate-scale-in">
            <div className="flex items-center justify-between border-b border-surface-border pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
                  <Bike size={20} />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-foreground">
                    {editingDriver
                      ? isAr
                        ? 'تعديل بيانات المندوب'
                        : 'Edit Courier Details'
                      : isAr
                      ? 'إضافة مندوب جديد للأسطول'
                      : 'Add New Courier'}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={closeModal}
                className="rounded-xl p-1.5 text-foreground-muted hover:bg-surface-muted hover:text-foreground"
              >
                <X size={18} />
              </button>
            </div>

            {formError && (
              <div className="rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-700 border border-red-200">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-foreground mb-1">
                  {isAr ? 'اسم المندوب بالعربية' : 'Driver Name (Arabic)'} *
                </label>
                <Input
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  placeholder={isAr ? 'مثال: أحمد سمير' : 'e.g. Ahmed Samir'}
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-foreground mb-1">
                  {isAr ? 'اسم المندوب بالإنجليزية' : 'Driver Name (English)'}
                </label>
                <Input
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                  placeholder="e.g. Ahmed Samir"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">
                    {isAr ? 'رقم هاتف المندوب' : 'Phone Number'} *
                  </label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="01012345678"
                    required
                  />
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">
                    {isAr ? 'وسيلة التوصيل' : 'Vehicle Type'}
                  </label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value as DriverVehicleType)}
                    className="w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-xs font-bold text-foreground focus:border-brand-600 focus:outline-none"
                  >
                    <option value="motorcycle">{isAr ? 'موتوسيكل' : 'Motorcycle'}</option>
                    <option value="scooter">{isAr ? 'سكوتر' : 'Scooter'}</option>
                    <option value="car">{isAr ? 'سيارة' : 'Car'}</option>
                    <option value="van">{isAr ? 'فان توصيل' : 'Delivery Van'}</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-foreground mb-1">
                    {isAr ? 'حالة المندوب' : 'Driver Status'}
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as DriverStatus)}
                    className="w-full rounded-xl border border-surface-border bg-white px-3 py-2 text-xs font-bold text-foreground focus:border-brand-600 focus:outline-none"
                  >
                    <option value="available">{isAr ? 'متاح لاستقبال طلبات' : 'Available'}</option>
                    <option value="delivering">{isAr ? 'في الطريق لتسليم طلب' : 'Delivering'}</option>
                    <option value="offline">{isAr ? 'غير متصل' : 'Offline'}</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-foreground mb-1">
                    {isAr ? 'رابط صورة المندوب (اختياري)' : 'Photo URL (Optional)'}
                  </label>
                  <Input
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    placeholder="https://.../photo.jpg"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-surface-border">
                <Button type="button" variant="secondary" onClick={closeModal}>
                  {isAr ? 'إلغاء' : 'Cancel'}
                </Button>
                <Button type="submit" className="font-bold px-5">
                  {editingDriver
                    ? isAr
                      ? 'حفظ التعديلات'
                      : 'Save Changes'
                    : isAr
                    ? 'إضافة المندوب'
                    : 'Add Driver'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
