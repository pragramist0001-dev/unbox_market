'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Badge, Button } from '@unbox/ui';
import { ShieldCheck } from 'lucide-react';
import * as React from 'react';
import { Order, OrderStatus, formatUZS } from '@unbox/types';
import { AdminShell } from '@/components/admin-shell';
import { apiFetch, ORDER_STATUS_META } from '@/lib/api';
import { useAppStore } from '@/lib/store';

const STATUSES: OrderStatus[] = ['NEW', 'CONFIRMED', 'PACKING', 'COURIER', 'DELIVERED', 'CANCELLED'];

function AdminOrdersContent() {
  const qc = useQueryClient();
  const showToast = useAppStore((s) => s.showToast);
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['admin-orders'],
    queryFn: () => apiFetch<Order[]>('/admin/orders'),
  });
  const [filter, setFilter] = React.useState<OrderStatus | ''>('');
  const [serialInputs, setSerialInputs] = React.useState<Record<string, string>>({});

  const visible = filter ? orders.filter((o) => o.status === filter) : orders;

  const updateStatus = async (id: string, status: OrderStatus) => {
    try {
      await apiFetch(`/admin/orders/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          note: `Holat o‘zgartirildi: ${ORDER_STATUS_META[status]?.label}`,
          paymentStatus: status === 'DELIVERED' ? 'PAID' : undefined,
        }),
      });
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      showToast('Buyurtma holati yangilandi');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Xatolik', 'error');
    }
  };

  const assignSerial = async (orderId: string, itemId: string) => {
    const imei = serialInputs[itemId]?.trim();
    if (!imei) return;
    try {
      await apiFetch(`/admin/orders/${orderId}/items/${itemId}/serial`, {
        method: 'POST',
        body: JSON.stringify({ imeiOrSerial: imei }),
      });
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      setSerialInputs((prev) => ({ ...prev, [itemId]: '' }));
      showToast('IMEI / seriya raqam biriktirildi');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Xatolik', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#121316]">Buyurtmalar boshqaruvi</h2>
          <p className="text-xs text-[#6B7280]">Statusni yangilang va qurilma IMEI/seriyasini elektron kafolatga biriktiring</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilter('')}
            className={`rounded-lg px-3 py-1.5 text-xs font-bold ${!filter ? 'bg-[#121316] text-white' : 'bg-white text-[#52525B]'}`}
          >
            Barchasi ({orders.length})
          </button>
          {STATUSES.map((st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold ${filter === st ? 'bg-[#F5A623] text-white' : 'bg-white text-[#52525B]'}`}
            >
              {ORDER_STATUS_META[st]?.label}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-white" />
      ) : (
        <div className="space-y-4">
          {visible.map((order) => (
            <div key={order.id} className="rounded-2xl border border-[#E4E4E7] bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#F4F4F5] pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-base font-extrabold text-[#121316]">{order.orderNumber}</span>
                    <Badge tone={ORDER_STATUS_META[order.status]?.tone || 'neutral'}>
                      {ORDER_STATUS_META[order.status]?.label}
                    </Badge>
                    <Badge tone={order.paymentStatus === 'PAID' ? 'success' : 'warning'}>
                      {order.paymentMethod} · {order.paymentStatus}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-[#3F3F46]">
                    <span className="font-bold">{order.customerName}</span> · <span className="font-mono">{order.customerPhone}</span>
                    {order.address ? ` · ${order.address}` : ' · Do‘kondan olib ketish'}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-lg font-extrabold text-[#121316] tabular">{formatUZS(order.total)}</span>
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value as OrderStatus)}
                    className="h-9 rounded-xl border border-[#E4E4E7] bg-[#FAFAFA] px-3 text-xs font-bold focus:border-[#121316] focus:outline-none"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>{ORDER_STATUS_META[st]?.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                {order.items.map((item) => (
                  <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#FAFAFA] p-3">
                    <div className="flex items-center gap-3">
                      <img src={item.image} alt="" className="h-12 w-12 rounded-lg bg-white object-cover" />
                      <div>
                        <p className="text-sm font-bold text-[#121316]">{item.productName}</p>
                        <p className="text-xs text-[#6B7280]">{item.variantLabel} × {item.quantity}</p>
                      </div>
                    </div>

                    {item.assignedSerial ? (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#ECFDF3] px-3 py-1.5 text-xs font-semibold text-[#027A48]">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        IMEI: <span className="font-mono font-bold">{item.assignedSerial}</span>
                      </span>
                    ) : (
                      <div className="flex items-center gap-2">
                        <input
                          value={serialInputs[item.id] || ''}
                          onChange={(e) => setSerialInputs((p) => ({ ...p, [item.id]: e.target.value }))}
                          placeholder="IMEI / Serial raqam"
                          className="h-8 w-44 rounded-lg border border-[#E4E4E7] bg-white px-2.5 font-mono text-xs focus:border-[#121316] focus:outline-none"
                        />
                        <Button size="sm" variant="primary" onClick={() => assignSerial(order.id, item.id)}>
                          Biriktirish
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <AdminShell>
      <AdminOrdersContent />
    </AdminShell>
  );
}
