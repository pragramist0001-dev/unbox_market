'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Badge, Button } from '@unbox/ui';
import { Plus, Trash2 } from 'lucide-react';
import * as React from 'react';
import { Product, SerialItem, SerialStatus } from '@unbox/types';
import { AdminShell } from '@/components/admin-shell';
import { apiFetch } from '@/lib/api';
import { useAppStore } from '@/lib/store';

function InventoryContent() {
  const qc = useQueryClient();
  const showToast = useAppStore((s) => s.showToast);

  const { data: serials = [] } = useQuery({
    queryKey: ['admin-serials'],
    queryFn: () => apiFetch<Array<SerialItem & { productName?: string; variantLabel?: string; sku?: string }>>('/admin/serials'),
  });
  const { data: products = [] } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => apiFetch<Product[]>('/admin/products'),
  });

  const allVariants = products.flatMap((p) =>
    p.variants.map((v) => ({ id: v.id, label: `${p.name.uz} — ${v.color} ${v.storage || ''} (${v.sku})` })),
  );

  const [variantId, setVariantId] = React.useState('');
  const [imeiOrSerial, setImeiOrSerial] = React.useState('');

  React.useEffect(() => {
    if (!variantId && allVariants[0]) setVariantId(allVariants[0].id);
  }, [allVariants, variantId]);

  const addSerial = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/serials', {
        method: 'POST',
        body: JSON.stringify({ variantId, imeiOrSerial }),
      });
      setImeiOrSerial('');
      qc.invalidateQueries({ queryKey: ['admin-serials'] });
      showToast('IMEI / seriya raqam qo‘shildi');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Xatolik', 'error');
    }
  };

  const changeStatus = async (id: string, status: SerialStatus) => {
    await apiFetch(`/admin/serials/${id}`, { method: 'PATCH', body: JSON.stringify({ status }) });
    qc.invalidateQueries({ queryKey: ['admin-serials'] });
  };

  const remove = async (id: string) => {
    await apiFetch(`/admin/serials/${id}`, { method: 'DELETE' });
    qc.invalidateQueries({ queryKey: ['admin-serials'] });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-extrabold text-[#121316]">Sklad va IMEI / Seriya raqamlar</h2>
        <p className="text-xs text-[#6B7280]">Har bir telefon va noutbukning noyob seriya raqamini kuzating</p>
      </div>

      <form onSubmit={addSerial} className="grid gap-3 rounded-2xl border border-[#E4E4E7] bg-white p-5 sm:grid-cols-12">
        <select value={variantId} onChange={(e) => setVariantId(e.target.value)} className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-xs sm:col-span-6">
          {allVariants.map((v) => <option key={v.id} value={v.id}>{v.label}</option>)}
        </select>
        <input
          required
          value={imeiOrSerial}
          onChange={(e) => setImeiOrSerial(e.target.value)}
          placeholder="IMEI yoki Serial raqam"
          className="h-10 rounded-xl border border-[#E4E4E7] px-3 font-mono text-xs sm:col-span-4"
        />
        <Button type="submit" variant="accent" className="sm:col-span-2">
          <Plus className="h-4 w-4" /> Qo‘shish
        </Button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#ECECEE] bg-[#FAFAFA] text-xs uppercase text-[#71717A]">
            <tr>
              <th className="px-4 py-3">IMEI / Serial</th>
              <th className="px-4 py-3">Mahsulot</th>
              <th className="px-4 py-3">Holat</th>
              <th className="px-4 py-3 text-right">Amal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F4F4F5]">
            {serials.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-mono text-xs font-bold">{s.imeiOrSerial}</td>
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#121316]">{s.productName || '—'}</p>
                  <p className="text-xs text-[#6B7280]">{s.variantLabel}</p>
                </td>
                <td className="px-4 py-3">
                  <select
                    value={s.status}
                    onChange={(e) => changeStatus(s.id, e.target.value as SerialStatus)}
                    className="rounded-lg border border-[#E4E4E7] px-2 py-1 text-xs font-semibold"
                  >
                    <option value="IN_STOCK">Skladda</option>
                    <option value="RESERVED">Band</option>
                    <option value="SOLD">Sotilgan</option>
                    <option value="WARRANTY">Kafolatda</option>
                  </select>
                </td>
                <td className="px-4 py-3 text-right">
                  <Badge tone={s.status === 'IN_STOCK' ? 'success' : s.status === 'SOLD' ? 'neutral' : 'warning'} className="mr-2">
                    {s.status}
                  </Badge>
                  <button onClick={() => remove(s.id)} className="text-[#DC2626] hover:opacity-75">
                    <Trash2 className="inline h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function AdminInventoryPage() {
  return (
    <AdminShell>
      <InventoryContent />
    </AdminShell>
  );
}
