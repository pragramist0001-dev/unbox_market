'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Badge, Button } from '@unbox/ui';
import { Plus, Trash2 } from 'lucide-react';
import * as React from 'react';
import { Banner } from '@unbox/types';
import { AdminShell } from '@/components/admin-shell';
import { apiFetch } from '@/lib/api';
import { useAppStore } from '@/lib/store';

function AdminBannersContent() {
  const qc = useQueryClient();
  const showToast = useAppStore((s) => s.showToast);

  const { data: banners = [] } = useQuery({
    queryKey: ['admin-banners'],
    queryFn: () => apiFetch<Banner[]>('/admin/banners'),
  });

  const [editing, setEditing] = React.useState<Banner | null>(null);
  const [titleUz, setTitleUz] = React.useState('');
  const [subtitleUz, setSubtitleUz] = React.useState('');
  const [ctaUz, setCtaUz] = React.useState('Xarid qilish');
  const [badgeUz, setBadgeUz] = React.useState('TERMIZ');
  const [link, setLink] = React.useState('/catalog');
  const [image, setImage] = React.useState('/images/hero-tech.jpg');
  const [placement, setPlacement] = React.useState<'HERO' | 'PROMO'>('HERO');

  const startEdit = (b: Banner) => {
    setEditing(b);
    setTitleUz(b.title.uz);
    setSubtitleUz(b.subtitle.uz);
    setCtaUz(b.ctaLabel.uz);
    setBadgeUz(b.badge?.uz || '');
    setLink(b.link);
    setImage(b.image);
    setPlacement(b.placement === 'PROMO' ? 'PROMO' : 'HERO');
  };

  const resetForm = () => {
    setEditing(null);
    setTitleUz('');
    setSubtitleUz('');
    setCtaUz('Xarid qilish');
    setBadgeUz('TERMIZ');
    setLink('/catalog');
    setImage('/images/hero-tech.jpg');
    setPlacement('HERO');
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/banners', {
        method: 'POST',
        body: JSON.stringify({
          id: editing?.id,
          placement,
          badge: { uz: badgeUz, 'uz-cyrl': badgeUz, ru: badgeUz },
          title: { uz: titleUz, 'uz-cyrl': titleUz, ru: titleUz },
          subtitle: { uz: subtitleUz, 'uz-cyrl': subtitleUz, ru: subtitleUz },
          ctaLabel: { uz: ctaUz, 'uz-cyrl': ctaUz, ru: ctaUz },
          link,
          image,
          theme: 'dark',
          sortOrder: editing?.sortOrder ?? banners.length + 1,
          active: true,
        }),
      });
      qc.invalidateQueries({ queryKey: ['admin-banners'] });
      qc.invalidateQueries({ queryKey: ['bootstrap'] });
      showToast(editing ? 'Banner yangilandi' : 'Banner qo‘shildi');
      resetForm();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Xatolik', 'error');
    }
  };

  const remove = async (id: string) => {
    await apiFetch(`/admin/banners/${id}`, { method: 'DELETE' });
    qc.invalidateQueries({ queryKey: ['admin-banners'] });
    qc.invalidateQueries({ queryKey: ['bootstrap'] });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <form onSubmit={save} className="space-y-3 rounded-2xl border border-[#E4E4E7] bg-white p-6 lg:col-span-5">
        <h2 className="text-lg font-extrabold text-[#121316]">
          {editing ? 'Bannerni tahrirlash' : 'Yangi banner'}
        </h2>
        <select value={placement} onChange={(e) => setPlacement(e.target.value as 'HERO' | 'PROMO')} className="h-10 w-full rounded-xl border px-3 text-sm">
          <option value="HERO">Bosh Hero banner</option>
          <option value="PROMO">O‘rta Promo banner</option>
        </select>
        <input value={badgeUz} onChange={(e) => setBadgeUz(e.target.value)} placeholder="Badge matni" className="h-10 w-full rounded-xl border px-3 text-sm" />
        <input required value={titleUz} onChange={(e) => setTitleUz(e.target.value)} placeholder="Asosiy sarlavha" className="h-10 w-full rounded-xl border px-3 text-sm" />
        <textarea required value={subtitleUz} onChange={(e) => setSubtitleUz(e.target.value)} rows={2} placeholder="Tavsif" className="w-full rounded-xl border p-3 text-sm" />
        <input value={ctaUz} onChange={(e) => setCtaUz(e.target.value)} placeholder="Tugma matni" className="h-10 w-full rounded-xl border px-3 text-sm" />
        <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Havola (/catalog)" className="h-10 w-full rounded-xl border px-3 font-mono text-xs" />
        <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="Rasm URL" className="h-10 w-full rounded-xl border px-3 font-mono text-xs" />
        <div className="flex gap-2">
          <Button type="submit" variant="accent" className="flex-1">
            <Plus className="h-4 w-4" /> {editing ? 'Yangilash' : 'Qo‘shish'}
          </Button>
          {editing && <Button type="button" variant="outline" onClick={resetForm}>Bekor</Button>}
        </div>
      </form>

      <div className="space-y-4 lg:col-span-7">
        {banners.map((b) => (
          <div key={b.id} className="flex flex-col overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white sm:flex-row">
            <img src={b.image} alt="" className="h-40 w-full object-cover sm:h-auto sm:w-48" />
            <div className="flex flex-1 flex-col p-4">
              <div className="flex items-center justify-between gap-2">
                <Badge tone="accent">{b.placement}</Badge>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => startEdit(b)}>Tahrirlash</Button>
                  <button onClick={() => remove(b.id)} className="text-[#DC2626]"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <h3 className="mt-2 font-extrabold text-[#121316]">{b.title.uz}</h3>
              <p className="mt-1 text-xs text-[#6B7280]">{b.subtitle.uz}</p>
              <p className="mt-auto pt-2 font-mono text-[11px] text-[#71717A]">{b.link}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminBannersPage() {
  return (
    <AdminShell>
      <AdminBannersContent />
    </AdminShell>
  );
}
