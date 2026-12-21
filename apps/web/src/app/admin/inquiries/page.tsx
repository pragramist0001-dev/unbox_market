'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Badge, Button } from '@unbox/ui';
import { PhoneCall, Trash2 } from 'lucide-react';
import * as React from 'react';
import { CustomerInquiry, InquiryStatus } from '@unbox/types';
import { AdminShell } from '@/components/admin-shell';
import { apiFetch } from '@/lib/api';
import { useAppStore } from '@/lib/store';

function InquiriesContent() {
  const qc = useQueryClient();
  const showToast = useAppStore((s) => s.showToast);

  const { data: inquiries = [], isLoading } = useQuery({
    queryKey: ['admin-inquiries'],
    queryFn: () => apiFetch<CustomerInquiry[]>('/admin/inquiries'),
  });

  const changeStatus = async (id: string, status: InquiryStatus) => {
    try {
      await apiFetch(`/admin/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      qc.invalidateQueries({ queryKey: ['admin-inquiries'] });
      showToast('Murojaat holati yangilandi');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Xatolik', 'error');
    }
  };

  const remove = async (id: string) => {
    await apiFetch(`/admin/inquiries/${id}`, { method: 'DELETE' });
    qc.invalidateQueries({ queryKey: ['admin-inquiries'] });
    showToast('Murojaat o‘chirildi');
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-[#111214]">Mijoz murojaatlari (Bog‘lanish formasi)</h2>
        <p className="text-xs text-[#6B7280]">Saytdan qayta qo‘ng‘iroq so‘ragan barcha mijozlar</p>
      </div>

      {isLoading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-white" />
      ) : inquiries.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D4D4D8] bg-white p-12 text-center text-sm text-[#6B7280]">
          Hozircha yangi murojaatlar yo‘q
        </div>
      ) : (
        <div className="space-y-3">
          {inquiries.map((inq) => (
            <div key={inq.id} className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-[#E4E4E7] bg-white p-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-base font-extrabold text-[#111214]">{inq.name}</span>
                  <Badge tone={inq.status === 'NEW' ? 'accent' : inq.status === 'CONTACTED' ? 'info' : 'success'}>
                    {inq.status === 'NEW' ? 'Yangi' : inq.status === 'CONTACTED' ? 'Bog‘lanildi' : 'Yopildi'}
                  </Badge>
                  <span className="text-xs font-medium text-[#71717A]">{inq.topic}</span>
                </div>
                <a
                  href={`tel:${inq.phone}`}
                  className="mt-1 inline-flex items-center gap-1.5 font-mono text-sm font-bold text-[#DD8E0E] hover:underline"
                >
                  <PhoneCall className="h-3.5 w-3.5" /> {inq.phone}
                </a>
                {inq.message && <p className="mt-2 text-sm text-[#3F3F46]">{inq.message}</p>}
                <p className="mt-2 text-[11px] text-[#9CA3AF]">
                  {new Date(inq.createdAt).toLocaleString('ru-RU')}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={inq.status}
                  onChange={(e) => changeStatus(inq.id, e.target.value as InquiryStatus)}
                  className="h-9 rounded-xl border border-[#E4E4E7] bg-[#FAFAFB] px-3 text-xs font-bold"
                >
                  <option value="NEW">Yangi</option>
                  <option value="CONTACTED">Bog‘lanildi</option>
                  <option value="CLOSED">Yopildi</option>
                </select>
                <Button size="sm" variant="outline" onClick={() => remove(inq.id)} className="text-[#DC2626]">
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AdminInquiriesPage() {
  return (
    <AdminShell>
      <InquiriesContent />
    </AdminShell>
  );
}
