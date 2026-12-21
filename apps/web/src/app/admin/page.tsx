'use client';

import { useQuery } from '@tanstack/react-query';
import { Badge } from '@unbox/ui';
import {
  AlertTriangle,
  Barcode,
  Package,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { DashboardStats, Order, formatUZS } from '@unbox/types';
import { AdminShell } from '@/components/admin-shell';
import { apiFetch, ORDER_STATUS_META } from '@/lib/api';

function DashboardContent() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => apiFetch<DashboardStats>('/admin/dashboard'),
  });
  const { data: orders = [] } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => apiFetch<Order[]>('/admin/orders'),
  });

  if (isLoading || !stats) {
    return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[1, 2, 3, 4].map((i) => <div key={i} className="h-28 animate-pulse rounded-2xl bg-white" />)}</div>;
  }

  const maxRev = Math.max(1, ...stats.revenueByDay.map((d) => d.revenue));

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Umumiy tushum', value: formatUZS(stats.totalRevenue), sub: `O‘rtacha chek: ${formatUZS(stats.averageOrderValue)}`, icon: TrendingUp },
          { label: 'Jami buyurtmalar', value: String(stats.totalOrders), sub: `${stats.pendingOrders} ta jarayonda`, icon: ShoppingCart },
          { label: 'Mahsulotlar', value: String(stats.totalProducts), sub: `${stats.lowStockVariants} ta kam qoldi`, icon: Package },
          { label: 'Skladdagi IMEI', value: String(stats.serialsInStock), sub: 'Sotuvga tayyor qurilmalar', icon: Barcode },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[#6B7280]">{card.label}</span>
                <Icon className="h-4 w-4 text-[#F5A623]" />
              </div>
              <p className="mt-2 text-2xl font-extrabold tracking-tight text-[#121316] tabular">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-[#6B7280] tabular">{card.sub}</p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* 7-day Revenue Chart */}
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-[#121316]">Oxirgi 7 kunlik tushum</h2>
          <div className="mt-6 flex h-56 items-end justify-between gap-2.5">
            {stats.revenueByDay.map((d) => {
              const h = Math.max(6, Math.round((d.revenue / maxRev) * 100));
              return (
                <div key={d.date} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[10px] font-semibold text-[#52525B] tabular">
                    {d.revenue > 0 ? `${(d.revenue / 1_000_000).toFixed(1)}m` : '0'}
                  </span>
                  <div className="relative flex h-40 w-full items-end rounded-xl bg-[#F4F4F5] p-1">
                    <div
                      className="w-full rounded-lg bg-[#121316] transition-all hover:bg-[#F5A623]"
                      style={{ height: `${h}%` }}
                      title={`${d.date}: ${formatUZS(d.revenue)}`}
                    />
                  </div>
                  <span className="text-[11px] font-medium text-[#71717A] tabular">{d.date.slice(5)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Products */}
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#121316]">Eng ko‘p sotilganlar</h2>
            {stats.lowStockVariants > 0 && (
              <Badge tone="warning">
                <AlertTriangle className="h-3 w-3" /> {stats.lowStockVariants} kam qoldi
              </Badge>
            )}
          </div>
          <div className="mt-4 space-y-3">
            {stats.topProducts.length === 0 ? (
              <p className="text-sm text-[#6B7280]">Hali savdolar yo‘q</p>
            ) : (
              stats.topProducts.map((p) => (
                <div key={p.productId} className="flex items-center justify-between rounded-xl bg-[#FAFAFA] px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-[#121316]">{p.name}</p>
                    <p className="text-xs text-[#6B7280] tabular">{p.sold} dona sotilgan</p>
                  </div>
                  <span className="text-sm font-bold text-[#121316] tabular">{formatUZS(p.revenue)}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#121316]">So‘nggi buyurtmalar</h2>
          <Link href="/admin/orders" className="text-xs font-bold text-[#F5A623] hover:underline">
            Barchasini boshqarish →
          </Link>
        </div>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#ECECEE] text-xs uppercase text-[#71717A]">
              <tr>
                <th className="py-2.5 pr-4">Raqam</th>
                <th className="py-2.5 pr-4">Mijoz</th>
                <th className="py-2.5 pr-4">Yetkazish</th>
                <th className="py-2.5 pr-4">To‘lov</th>
                <th className="py-2.5 pr-4">Summa</th>
                <th className="py-2.5">Holat</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F5]">
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id}>
                  <td className="py-3 pr-4 font-mono text-xs font-bold">{o.orderNumber}</td>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-[#121316]">{o.customerName}</p>
                    <p className="text-xs text-[#6B7280] font-mono">{o.customerPhone}</p>
                  </td>
                  <td className="py-3 pr-4 text-xs">{o.deliveryType}</td>
                  <td className="py-3 pr-4 text-xs font-semibold">{o.paymentMethod}</td>
                  <td className="py-3 pr-4 font-bold tabular">{formatUZS(o.total)}</td>
                  <td className="py-3">
                    <Badge tone={ORDER_STATUS_META[o.status]?.tone || 'neutral'}>
                      {ORDER_STATUS_META[o.status]?.label || o.status}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminShell>
      <DashboardContent />
    </AdminShell>
  );
}
