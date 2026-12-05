import { useState, useEffect } from 'react';
import { useAdminOrdersQuery, useUpdateOrderStatusAdminMutation } from '@/features/orders/hooks';
import type { OrderStatus } from '@/types';
import { useAuthStore } from '@/features/auth/store';
import { useAdminStore } from './adminStore';
import AdminSidebar from './components/AdminSidebar';
import AdminHeader from './components/AdminHeader';
import DashboardOverviewTab from './tabs/DashboardOverviewTab';
import CategoriesManagementTab from './tabs/CategoriesManagementTab';
import ProductManagement from '@/features/catalog/admin/ProductManagement';
import UsersManagementTab from './tabs/UsersManagementTab';
import ClientsManagementTab from './tabs/ClientsManagementTab';
import DeliveryZonesTab from './tabs/DeliveryZonesTab';
import DriversManagementTab from './tabs/DriversManagementTab';
import InventoryManagementTab from './tabs/InventoryManagementTab';

// Operator fulfillment workflow supports all 6 lifecycle order statuses:
// 'pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'
// Direct customer communications: `https://wa.me/` and `tel:${order.recipient_phone}`

export default function AdminDashboard() {
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const user = useAuthStore((s) => s.user);
  const isOperator = user?.user_metadata?.staff_role === 'operator';

  const activeTab = useAdminStore((s) => s.activeTab);
  const setActiveTab = useAdminStore((s) => s.setActiveTab);

  // Prevent operator from staying on admin-only tabs
  useEffect(() => {
    if (isOperator && (activeTab === 'categories' || activeTab === 'users' || activeTab === 'delivery')) {
      setActiveTab('dashboard');
    }
  }, [isOperator, activeTab, setActiveTab]);

  // Live Orders Query
  const {
    data: orders = [],
    isRefetching: isOrdersRefetching,
    refetch: refetchOrders,
  } = useAdminOrdersQuery();

  const updateStatusMutation = useUpdateOrderStatusAdminMutation();

  const handleUpdateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    await updateStatusMutation.mutateAsync({
      orderId,
      status: nextStatus,
    });
  };

  return (
    <div className="min-h-screen bg-surface-muted font-sans text-foreground">
      {/* 1. Left-Side Navigation Bar */}
      <AdminSidebar
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* 2. Main Workspace Layout (Offset on Desktop to fit Left Sidebar) */}
      <div className="flex min-h-screen flex-col lg:ps-64">
        {/* Sticky Top Header Bar */}
        <AdminHeader
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onRefreshData={() => refetchOrders()}
          isRefreshing={isOrdersRefetching}
        />

        {/* Tab Content Canvas */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 animate-fade-in max-w-7xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <DashboardOverviewTab
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              isUpdatingStatus={updateStatusMutation.isPending}
              isOperator={isOperator}
            />
          )}

          {!isOperator && activeTab === 'categories' && <CategoriesManagementTab />}

          {activeTab === 'products' && (
            <div className="rounded-3xl border border-surface-border bg-white p-6 shadow-card">
              <ProductManagement />
            </div>
          )}

          {!isOperator && activeTab === 'users' && <UsersManagementTab />}

          {activeTab === 'clients' && <ClientsManagementTab orders={orders} />}

          {!isOperator && activeTab === 'delivery' && <DeliveryZonesTab />}

          {activeTab === 'drivers' && <DriversManagementTab />}

          {activeTab === 'inventory' && <InventoryManagementTab />}
        </main>
      </div>
    </div>
  );
}
