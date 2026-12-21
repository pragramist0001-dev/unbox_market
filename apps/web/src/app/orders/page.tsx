'use client';

import { Badge, Button } from '@unbox/ui';
import { Printer, Search, ShieldCheck } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import * as React from 'react';
import { Order, formatUZS } from '@unbox/types';
import { StoreShell } from '@/components/store-shell';
import { apiFetch, ORDER_STATUS_META } from '@/lib/api';

const STEPS = ['NEW', 'CONFIRMED', 'PACKING', 'COURIER', 'DELIVERED'];

function OrdersContent() {
  const sp = useSearchParams();
  const [code, setCode] = React.useState(sp.get('code') || 'UNB-2026-1001');
  const [order, setOrder] = React.useState<Order | null>(null);
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const search = React.useCallback(async (orderNumber: string) => {
    if (!orderNumber.trim()) return;
    setLoading(true);
    setError('');
    try {
      const data = await apiFetch<Order>(`/orders/track/${encodeURIComponent(orderNumber.trim())}`);
      setOrder(data);
    } catch (err) {
      setOrder(null);
      setError(err instanceof Error ? err.message : 'Buyurtma topilmadi');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    if (sp.get('code')) search(sp.get('code')!);
  }, [sp, search]);

  const currentIdx = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="text-center no-print">
        <h1 className="text-3xl font-extrabold tracking-[-0.03em] text-[#121316]">
          Buyurtma kuzatuvi va elektron kafolat
        </h1>
        <p className="mt-2 text-sm text-[#6B7280]">
          Buyurtma raqamini kiriting (masalan: <span className="font-mono font-semibold text-[#121316]">UNB-2026-1001</span>)
        </p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            search(code);
          }}
          className="mx-auto mt-6 flex max-w-md gap-2"
        >
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="UNB-2026-1001"
            className="h-11 flex-1 rounded-xl border border-[#E4E4E7] px-4 font-mono text-sm uppercase focus:border-[#121316] focus:outline-none"
          />
          <Button type="submit" variant="primary" size="lg" disabled={loading}>
            <Search className="h-4 w-4" />
            Qidirish
          </Button>
        </form>
        {error && <p className="mt-3 text-sm font-medium text-[#DC2626]">{error}</p>}
      </div>

      {order && (
        <div className="mt-8 rounded-3xl border border-[#E4E4E7] bg-white p-6 shadow-card sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#ECECEE] pb-5">
            <div>
              <p className="text-xs font-semibold text-[#71717A]">Buyurtma</p>
              <h2 className="font-mono text-2xl font-extrabold text-[#121316]">{order.orderNumber}</h2>
            </div>
            <div className="flex items-center gap-2">
              <Badge tone={ORDER_STATUS_META[order.status]?.tone || 'neutral'}>
                {ORDER_STATUS_META[order.status]?.label || order.status}
              </Badge>
              <Button variant="outline" size="sm" onClick={() => window.print()} className="no-print">
                <Printer className="h-4 w-4" /> Chop etish
              </Button>
            </div>
          </div>

          {/* Stepper */}
          {order.status !== 'CANCELLED' && (
            <div className="mt-6 grid grid-cols-5 gap-2">
              {STEPS.map((st, idx) => {
                const done = idx <= currentIdx;
                return (
                  <div key={st} className="text-center">
                    <div className={`h-2 rounded-full ${done ? 'bg-[#F5A623]' : 'bg-[#E4E4E7]'}`} />
                    <p className={`mt-2 text-[11px] font-semibold ${done ? 'text-[#121316]' : 'text-[#9CA3AF]'}`}>
                      {ORDER_STATUS_META[st]?.label}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Items + Electronic Warranty / IMEI */}
          <div className="mt-6 space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="rounded-2xl border border-[#ECECEE] bg-[#FAFAFA] p-4">
                <div className="flex items-center gap-3.5">
                  <img src={item.image} alt={item.productName} className="h-16 w-16 rounded-xl bg-white object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-[#121316]">{item.productName}</p>
                    <p className="text-xs text-[#6B7280]">{item.variantLabel} × {item.quantity}</p>
                  </div>
                  <span className="font-bold text-[#121316] tabular">{formatUZS(item.totalPrice)}</span>
                </div>
                {item.assignedSerial && (
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#ABEFC6] bg-[#ECFDF3] px-3.5 py-2 text-xs text-[#027A48]">
                    <span className="inline-flex items-center gap-1.5 font-semibold">
                      <ShieldCheck className="h-4 w-4" />
                      Elektron kafolat · IMEI: <span className="font-mono font-bold">{item.assignedSerial}</span>
                    </span>
                    {item.warrantyExpiresAt && (
                      <span className="tabular">
                        Muddati: {new Date(item.warrantyExpiresAt).toLocaleDateString('ru-RU')} gacha
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="mt-6 grid gap-3 border-t border-[#ECECEE] pt-5 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-[#71717A]">Mijoz</p>
              <p className="font-semibold text-[#121316]">{order.customerName}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs text-[#71717A]">Jami summa</p>
              <p className="text-xl font-extrabold text-[#121316] tabular">{formatUZS(order.total)}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <StoreShell>
      <React.Suspense fallback={<div className="p-10 text-center text-sm text-[#6B7280]">Yuklanmoqda...</div>}>
        <OrdersContent />
      </React.Suspense>
    </StoreShell>
  );
}
