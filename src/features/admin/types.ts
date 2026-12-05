export type AdminTab =
  | 'dashboard'
  | 'categories'
  | 'products'
  | 'users'
  | 'clients'
  | 'delivery'
  | 'drivers'
  | 'inventory';

export type UserStaffRole = 'admin' | 'operator' | 'guest';

export interface StaffUser {
  id: string;
  username: string;
  full_name: string;
  phone: string;
  email?: string;
  password?: string;
  role: UserStaffRole;
  is_locked: boolean;
  created_at: string;
  last_login?: string;
}

export interface ClientCustomer {
  id: string;
  code: string;
  name: string;
  phone: string;
  address_line: string;
  delivery_area_name: string;
  total_orders: number;
  total_spent: number;
  last_order_date?: string;
  created_at: string;
}

export type DriverVehicleType = 'motorcycle' | 'car' | 'van' | 'scooter';
export type DriverStatus = 'available' | 'delivering' | 'offline';

export interface DeliveryDriver {
  id: string;
  name_ar: string;
  name_en: string;
  phone: string;
  avatar_url?: string | null;
  vehicle_type: DriverVehicleType;
  status: DriverStatus;
  active_orders_count: number;
  completed_orders_count: number;
  rating: number;
  created_at: string;
}

export interface StoreOfferSettings {
  is_free_delivery_enabled: boolean;
  free_delivery_threshold: number;
  is_flash_sale_enabled: boolean;
  flash_sale_discount_percent: number;
  promo_banner_text_ar: string;
  promo_banner_text_en: string;
  is_promo_banner_active: boolean;
}
