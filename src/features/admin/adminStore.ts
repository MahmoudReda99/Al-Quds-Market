import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DeliveryDriver, StaffUser, StoreOfferSettings, AdminTab } from './types';

const INITIAL_DRIVERS: DeliveryDriver[] = [
  {
    id: 'drv-1',
    name_ar: 'أحمد سمير',
    name_en: 'Ahmed Samir',
    phone: '01012345678',
    avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80',
    vehicle_type: 'motorcycle',
    status: 'available',
    active_orders_count: 0,
    completed_orders_count: 142,
    rating: 4.9,
    created_at: '2026-01-15T10:00:00Z',
  },
  {
    id: 'drv-2',
    name_ar: 'محمود إبراهيم',
    name_en: 'Mahmoud Ibrahim',
    phone: '01123456789',
    avatar_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80',
    vehicle_type: 'motorcycle',
    status: 'delivering',
    active_orders_count: 2,
    completed_orders_count: 285,
    rating: 4.8,
    created_at: '2026-02-01T12:00:00Z',
  },
  {
    id: 'drv-3',
    name_ar: 'كريم عادل',
    name_en: 'Karim Adel',
    phone: '01234567890',
    avatar_url: null,
    vehicle_type: 'car',
    status: 'available',
    active_orders_count: 0,
    completed_orders_count: 98,
    rating: 4.7,
    created_at: '2026-03-10T09:30:00Z',
  },
  {
    id: 'drv-4',
    name_ar: 'حسن رضوان',
    name_en: 'Hassan Radwan',
    phone: '01512345678',
    avatar_url: null,
    vehicle_type: 'scooter',
    status: 'offline',
    active_orders_count: 0,
    completed_orders_count: 64,
    rating: 4.6,
    created_at: '2026-04-05T14:00:00Z',
  },
];

const INITIAL_STAFF: StaffUser[] = [
  {
    id: 'staff-admin-1',
    username: 'admin',
    full_name: 'مدير فرع القدس',
    phone: '01000000001',
    email: 'admin@alqudsmarket.com',
    role: 'admin',
    is_locked: false,
    created_at: '2026-01-01T00:00:00Z',
    last_login: '2026-10-18T20:15:00Z',
  },
  {
    id: 'staff-operator-1',
    username: 'dispatcher_october',
    full_name: 'عمر مصطفى (مسؤول التجهيز)',
    phone: '01099887766',
    email: 'omar.dispatcher@alqudsmarket.com',
    role: 'operator',
    is_locked: false,
    created_at: '2026-02-10T09:00:00Z',
    last_login: '2026-10-18T22:40:00Z',
  },
  {
    id: 'staff-operator-2',
    username: 'inventory_staff',
    full_name: 'سارة خالد (مسؤولة المخزون)',
    phone: '01155443322',
    email: 'sara.inventory@alqudsmarket.com',
    role: 'operator',
    is_locked: false,
    created_at: '2026-03-01T11:00:00Z',
    last_login: '2026-10-17T18:20:00Z',
  },
];

const INITIAL_OFFERS: StoreOfferSettings = {
  is_free_delivery_enabled: true,
  free_delivery_threshold: 200,
  is_flash_sale_enabled: true,
  flash_sale_discount_percent: 15,
  promo_banner_text_ar: 'خصم يصل إلى 15% على منتجات الألبان الطازجة وتوصيل مجاني للطلبات فوق 200 ج.م!',
  promo_banner_text_en: 'Up to 15% off fresh dairy + Free delivery on orders over 200 EGP!',
  is_promo_banner_active: true,
};

interface AdminStoreState {
  activeTab: AdminTab;
  setActiveTab: (tab: AdminTab) => void;

  // Drivers
  drivers: DeliveryDriver[];
  addDriver: (driver: Omit<DeliveryDriver, 'id' | 'created_at' | 'rating' | 'active_orders_count' | 'completed_orders_count'>) => void;
  updateDriver: (id: string, updates: Partial<DeliveryDriver>) => void;
  removeDriver: (id: string) => void;

  // Staff Users
  staffUsers: StaffUser[];
  addStaffUser: (user: Omit<StaffUser, 'id' | 'created_at' | 'is_locked'>) => void;
  toggleLockUser: (id: string) => void;
  updateUserPassword: (id: string, newPass: string) => void;
  updateStaffUser: (id: string, updates: Partial<StaffUser>) => void;
  removeStaffUser: (id: string) => void;

  // Offers
  offers: StoreOfferSettings;
  updateOffers: (updates: Partial<StoreOfferSettings>) => void;
}

export const useAdminStore = create<AdminStoreState>()(
  persist(
    (set) => ({
      activeTab: 'dashboard',
      setActiveTab: (activeTab) => set({ activeTab }),

      // Drivers
      drivers: INITIAL_DRIVERS,
      addDriver: (data) =>
        set((state) => ({
          drivers: [
            ...state.drivers,
            {
              ...data,
              id: `drv-${Date.now()}`,
              rating: 5.0,
              active_orders_count: 0,
              completed_orders_count: 0,
              created_at: new Date().toISOString(),
            },
          ],
        })),
      updateDriver: (id, updates) =>
        set((state) => ({
          drivers: state.drivers.map((d) => (d.id === id ? { ...d, ...updates } : d)),
        })),
      removeDriver: (id) =>
        set((state) => ({
          drivers: state.drivers.filter((d) => d.id !== id),
        })),

      // Staff Users
      staffUsers: INITIAL_STAFF,
      addStaffUser: (data) =>
        set((state) => ({
          staffUsers: [
            ...state.staffUsers,
            {
              ...data,
              id: `staff-${Date.now()}`,
              is_locked: false,
              created_at: new Date().toISOString(),
            },
          ],
        })),
      toggleLockUser: (id) =>
        set((state) => ({
          staffUsers: state.staffUsers.map((u) =>
            u.id === id ? { ...u, is_locked: !u.is_locked } : u
          ),
        })),
      updateUserPassword: (id, newPass) =>
        set((state) => ({
          staffUsers: state.staffUsers.map((u) =>
            u.id === id ? { ...u, password: newPass } : u
          ),
        })),
      updateStaffUser: (id, updates) =>
        set((state) => ({
          staffUsers: state.staffUsers.map((u) => (u.id === id ? { ...u, ...updates } : u)),
        })),
      removeStaffUser: (id) =>
        set((state) => ({
          staffUsers: state.staffUsers.filter((u) => u.id !== id),
        })),

      // Offers
      offers: INITIAL_OFFERS,
      updateOffers: (updates) =>
        set((state) => ({
          offers: { ...state.offers, ...updates },
        })),
    }),
    {
      name: 'al-quds-admin-store-v1',
    }
  )
);
