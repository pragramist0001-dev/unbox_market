'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Badge, Button } from '@unbox/ui';
import { Plus, Trash2 } from 'lucide-react';
import * as React from 'react';
import { InstallmentPlan, PromoCode, formatUZS } from '@unbox/types';
import { AdminShell } from '@/components/admin-shell';
import { apiFetch } from '@/lib/api';
import { useAppStore } from '@/lib/store';

function AdminFinanceContent() {
  const qc = useQueryClient();
  const showToast = useAppStore((s) => s.showToast);

  const { data: plans = [] } = useQuery({
    queryKey: ['admin-installments'],
    queryFn: () => apiFetch<InstallmentPlan[]>('/admin/installment-plans'),
  });
  const { data: promos = [] } = useQuery({
    queryKey: ['admin-promos'],
    queryFn: () => apiFetch<PromoCode[]>('/admin/promo-codes'),
  });

  const [provider, setProvider] = React.useState('Uzum Nasiya');
  const [months, setMonths] = React.useState(6);
  const [markup, setMarkup] = React.useState(12);
  const [downPct, setDownPct] = React.useState(0);

  const [code, setCode] = React.useState('');
  const [promoType, setPromoType] = React.useState<'PERCENT' | 'FIXED'>('FIXED');
  const [promoVal, setPromoVal] = React.useState(200000);
  const [minOrder, setMinOrder] = React.useState(3000000);

  const addPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/admin/installment-plans', {
      method: 'POST',
      body: JSON.stringify({
        provider,
        months: Number(months),
        markupPercent: Number(markup),
        downPaymentPercent: Number(downPct),
        minAmount: 500000,
        maxAmount: 50000000,
        active: true,
      }),
    });
    qc.invalidateQueries({ queryKey: ['admin-installments'] });
    qc.invalidateQueries({ queryKey: ['bootstrap'] });
    showToast('Nasiya rejasi qo‘shildi');
  };

  const addPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/promo-codes', {
        method: 'POST',
        body: JSON.stringify({
          code: code.toUpperCase(),
          type: promoType,
          value: Number(promoVal),
          minOrder: Number(minOrder),
          maxUses: 500,
          active: true,
        }),
      });
      setCode('');
      qc.invalidateQueries({ queryKey: ['admin-promos'] });
      showToast('Promo-kod yaratildi');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Xatolik', 'error');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6">
        <h2 className="text-lg font-extrabold text-[#121316]">Nasiya rejalari</h2>
        <form onSubmit={addPlan} className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          <input value={provider} onChange={(e) => setProvider(e.target.value)} placeholder="Provayder" className="h-9 rounded-lg border px-2 text-xs col-span-2" />
          <input type="number" value={months} onChange={(e) => setMonths(Number(e.target.value))} placeholder="Oy" className="h-9 rounded-lg border px-2 text-xs" />
          <input type="number" value={markup} onChange={(e) => setMarkup(Number(e.target.value))} placeholder="Ustama %" className="h-9 rounded-lg border px-2 text-xs" />
          <Button type="submit" size="sm" variant="accent"><Plus className="h-3.5 w-3.5" /></Button>
        </form>
        <div className="mt-4 divide-y divide-[#F4F4F5]">
          {plans.map((p) => (
            <div key={p.id} className="flex items-center justify-between py-3 text-sm">
              <div>
                <p className="font-bold text-[#121316]">{p.provider} · {p.months} oy</p>
                <p className="text-xs text-[#6B7280]">Ustama: {p.markupPercent}% · Boshlang‘ich: {p.downPaymentPercent}%</p>
              </div>
              <button
                onClick={async () => {
                  await apiFetch(`/admin/installment-plans/${p.id}`, { method: 'DELETE' });
                  qc.invalidateQueries({ queryKey: ['admin-installments'] });
                  qc.invalidateQueries({ queryKey: ['bootstrap'] });
                }}
                className="text-[#DC2626]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6">
        <h2 className="text-lg font-extrabold text-[#121316]">Promo-kodlar</h2>
        <form onSubmit={addPromo} className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
          <input required value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="KOD" className="h-9 rounded-lg border px-2 font-mono text-xs uppercase" />
          <select value={promoType} onChange={(e) => setPromoType(e.target.value as 'PERCENT' | 'FIXED')} className="h-9 rounded-lg border px-2 text-xs">
            <option value="FIXED">So‘m</option>
            <option value="PERCENT">%</option>
          </select>
          <input type="number" value={promoVal} onChange={(e) => setPromoVal(Number(e.target.value))} placeholder="Qiymat" className="h-9 rounded-lg border px-2 text-xs" />
          <input type="number" value={minOrder} onChange={(e) => setMinOrder(Number(e.target.value))} placeholder="Min sum" className="h-9 rounded-lg border px-2 text-xs" />
          <Button type="submit" size="sm" variant="accent"><Plus className="h-3.5 w-3.5" /></Button>
        </form>
        <div className="mt-4 divide-y divide-[#F4F4F5]">
          {promos.map((pr) => (
            <div key={pr.id} className="flex items-center justify-between py-3 text-sm">
              <div>
                <span className="font-mono font-bold text-[#121316]">{pr.code}</span>
                <Badge tone="accent" className="ml-2">
                  {pr.type === 'PERCENT' ? `-${pr.value}%` : `-${formatUZS(pr.value)}`}
                </Badge>
                <p className="text-xs text-[#6B7280] tabular">Min: {formatUZS(pr.minOrder)} · Ishlatildi: {pr.usedCount}/{pr.maxUses}</p>
              </div>
              <button
                onClick={async () => {
                  await apiFetch(`/admin/promo-codes/${pr.id}`, { method: 'DELETE' });
                  qc.invalidateQueries({ queryKey: ['admin-promos'] });
                }}
                className="text-[#DC2626]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminFinancePage() {
  return (
    <AdminShell>
      <AdminFinanceContent />
    </AdminShell>
  );
}
