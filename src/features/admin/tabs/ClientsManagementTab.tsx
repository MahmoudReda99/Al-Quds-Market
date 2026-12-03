import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Search,
  Phone,
  MessageCircle,
  Contact2,
} from 'lucide-react';
import type { OrderDetail } from '@/features/orders/types';
import type { ClientCustomer } from '../types';
import { localizedText } from '@/lib/utils';
import type { SupportedLanguage } from '@/lib/i18n';

interface ClientsManagementTabProps {
  orders: OrderDetail[];
}

export default function ClientsManagementTab({ orders }: ClientsManagementTabProps) {
  const { i18n } = useTranslation();
  const lang = (i18n.language as SupportedLanguage) ?? 'ar';
  const isAr = lang === 'ar';

  const [searchQuery, setSearchQuery] = useState('');

  // Extract unique clients from orders
  const clientsList: ClientCustomer[] = useMemo(() => {
    const clientMap = new Map<string, ClientCustomer>();

    orders.forEach((order, idx) => {
      const phoneKey = order.recipient_phone?.trim() || `unknown-${order.id}`;
      const existing = clientMap.get(phoneKey);

      const areaName = order.delivery_area
        ? localizedText(order.delivery_area.name_ar, order.delivery_area.name_en, lang)
        : '';

      if (existing) {
        existing.total_orders += 1;
        existing.total_spent += Number(order.total) || 0;
        if (
          !existing.last_order_date ||
          new Date(order.created_at) > new Date(existing.last_order_date)
        ) {
          existing.last_order_date = order.created_at;
          existing.address_line = order.address_line;
          existing.delivery_area_name = areaName;
        }
      } else {
        const clientCode = `CL-${1000 + clientMap.size + 1}`;
        clientMap.set(phoneKey, {
          id: order.profile_id || `cust-${idx}`,
          code: clientCode,
          name: order.recipient_name || (isAr ? 'عميل غير مسجل' : 'Guest Customer'),
          phone: order.recipient_phone || '—',
          address_line: order.address_line || '—',
          delivery_area_name: areaName || '—',
          total_orders: 1,
          total_spent: Number(order.total) || 0,
          last_order_date: order.created_at,
          created_at: order.created_at,
        });
      }
    });

    return Array.from(clientMap.values()).sort((a, b) => b.total_spent - a.total_spent);
  }, [orders, lang, isAr]);

  const filteredClients = useMemo(() => {
    if (!searchQuery.trim()) return clientsList;
    const q = searchQuery.toLowerCase().trim();
    return clientsList.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        c.address_line.toLowerCase().includes(q) ||
        c.delivery_area_name.toLowerCase().includes(q)
    );
  }, [clientsList, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Top Header & Search */}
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
              placeholder={isAr ? 'بحث بكود العميل، الاسم، الهاتف، أو العنوان...' : 'Search clients...'}
              className="w-full rounded-2xl border border-surface-border bg-surface-muted/40 py-2.5 ps-10 pe-4 text-xs text-foreground placeholder:text-foreground-subtle focus:border-brand-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-surface-muted px-4 py-2 border border-surface-border text-xs">
              <span className="text-foreground-muted">{isAr ? 'إجمالي العملاء: ' : 'Total Clients: '}</span>
              <span className="font-bold text-foreground">{clientsList.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Clients Table */}
      <div className="rounded-3xl border border-surface-border bg-white shadow-card overflow-hidden">
        {filteredClients.length === 0 ? (
          <div className="py-16 text-center text-foreground-muted">
            <Contact2 size={40} className="mx-auto text-foreground-subtle mb-3" />
            <h3 className="text-base font-bold text-foreground">
              {isAr ? 'لا يوجد عملاء مطابقين للبحث' : 'No clients found'}
            </h3>
            <p className="text-xs text-foreground-muted mt-1">
              {isAr ? 'تأكد من كتابة الاسم أو رقم الهاتف بشكل صحيح.' : 'Check your spelling or filter query.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start text-xs sm:text-sm">
              <thead className="bg-surface-muted/50 border-b border-surface-border text-foreground-muted text-xs">
                <tr>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'كود العميل' : 'Client Code'}</th>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'اسم العميل' : 'Customer Name'}</th>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'رقم الهاتف' : 'Phone'}</th>
                  <th className="py-3 px-4 text-start font-semibold">{isAr ? 'العنوان والمنطقة' : 'Address & Area'}</th>
                  <th className="py-3 px-4 text-center font-semibold">{isAr ? 'عدد الطلبات' : 'Total Orders'}</th>
                  <th className="py-3 px-4 text-end font-semibold">{isAr ? 'إجمالي الإنفاق' : 'Total Spent'}</th>
                  <th className="py-3 px-4 text-end font-semibold">{isAr ? 'التواصل السريع' : 'Quick Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {filteredClients.map((client) => {
                  const rawPhone = client.phone.replace(/[^0-9]/g, '');

                  return (
                    <tr key={client.code} className="hover:bg-surface-muted/20 transition-colors">
                      {/* Code */}
                      <td className="py-3.5 px-4 font-mono font-bold text-brand-700 text-xs">
                        {client.code}
                      </td>

                      {/* Name */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700 font-bold text-xs border border-purple-200">
                            {client.name.charAt(0)}
                          </div>
                          <span className="font-bold text-foreground">{client.name}</span>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="py-3.5 px-4 font-semibold text-foreground" dir="ltr">
                        {client.phone}
                      </td>

                      {/* Address */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <p className="font-semibold text-foreground text-xs">{client.delivery_area_name}</p>
                        <p className="text-[11px] text-foreground-muted truncate" title={client.address_line}>
                          {client.address_line}
                        </p>
                      </td>

                      {/* Orders Count */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-surface-muted text-foreground font-bold text-xs border border-surface-border">
                          {client.total_orders} {isAr ? 'طلب' : 'orders'}
                        </span>
                      </td>

                      {/* Total Spent */}
                      <td className="py-3.5 px-4 text-end font-black text-brand-900">
                        {client.total_spent.toFixed(2)} {isAr ? 'ج.م' : 'EGP'}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-end">
                        <div className="flex items-center justify-end gap-1.5">
                          {rawPhone && (
                            <a
                              href={`https://wa.me/${rawPhone}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 transition-colors shadow-2xs"
                              title={isAr ? 'مراسلة عبر واتساب' : 'WhatsApp'}
                            >
                              <MessageCircle size={14} />
                            </a>
                          )}
                          {client.phone && client.phone !== '—' && (
                            <a
                              href={`tel:${client.phone}`}
                              className="p-1.5 rounded-xl border border-surface-border bg-white text-foreground hover:bg-surface-muted transition-colors shadow-2xs"
                              title={isAr ? 'اتصال هاتفي' : 'Phone Call'}
                            >
                              <Phone size={14} className="text-brand-700" />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
