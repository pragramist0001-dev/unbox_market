'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@unbox/ui';
import { Save } from 'lucide-react';
import * as React from 'react';
import { SiteSettings } from '@unbox/types';
import { AdminShell } from '@/components/admin-shell';
import { apiFetch } from '@/lib/api';
import { useAppStore } from '@/lib/store';

function AdminSettingsContent() {
  const qc = useQueryClient();
  const showToast = useAppStore((s) => s.showToast);

  const { data: settings } = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () => apiFetch<SiteSettings>('/admin/settings'),
  });

  const [form, setForm] = React.useState<SiteSettings | null>(null);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  if (!form) return <div className="h-64 animate-pulse rounded-2xl bg-white" />;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      qc.invalidateQueries({ queryKey: ['admin-settings'] });
      qc.invalidateQueries({ queryKey: ['bootstrap'] });
      showToast('Barcha sayt sozlamalari saqlandi va vitrina yangilandi!');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Xatolik', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={save} className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#121316]">Sayt sozlamalari (To‘liq CMS)</h2>
          <p className="text-xs text-[#6B7280]">Bu yerda o‘zgartirilgan barcha ma‘lumotlar darhol vitrinada aks etadi</p>
        </div>
        <Button type="submit" variant="accent" disabled={saving}>
          <Save className="h-4 w-4" /> {saving ? 'Saqlanmoqda...' : 'O‘zgarishlarni saqlash'}
        </Button>
      </div>

      {/* Brand & Announcement */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 space-y-4">
        <h3 className="text-base font-bold text-[#121316]">Brend va Yuqori e‘lon lentasi</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Brend nomi</label>
            <input value={form.brandName} onChange={(e) => setForm({ ...form, brandName: e.target.value })} className="mt-1 h-10 w-full rounded-xl border px-3 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Shior (UZ)</label>
            <input value={form.tagline.uz} onChange={(e) => setForm({ ...form, tagline: { ...form.tagline, uz: e.target.value } })} className="mt-1 h-10 w-full rounded-xl border px-3 text-sm" />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input
            type="checkbox"
            checked={form.announcement.enabled}
            onChange={(e) => setForm({ ...form, announcement: { ...form.announcement, enabled: e.target.checked } })}
          />
          Yuqori e‘lon lentasini ko‘rsatish
        </label>
        <input
          value={form.announcement.text.uz}
          onChange={(e) => setForm({ ...form, announcement: { ...form.announcement, text: { ...form.announcement.text, uz: e.target.value } } })}
          className="h-10 w-full rounded-xl border px-3 text-sm"
        />
      </div>

      {/* Contact & Termiz Store */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 space-y-4">
        <h3 className="text-base font-bold text-[#121316]">Aloqa va Termiz do‘koni</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Asosiy telefon</label>
            <input value={form.contact.phone} onChange={(e) => setForm({ ...form, contact: { ...form.contact, phone: e.target.value } })} className="mt-1 h-10 w-full rounded-xl border px-3 font-mono text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Telegram havola</label>
            <input value={form.contact.telegram} onChange={(e) => setForm({ ...form, contact: { ...form.contact, telegram: e.target.value } })} className="mt-1 h-10 w-full rounded-xl border px-3 text-sm" />
          </div>
          <div className="sm:col-span-2">
            <label className="text-xs font-semibold text-[#52525B]">Manzil (Termiz)</label>
            <input value={form.contact.address.uz} onChange={(e) => setForm({ ...form, contact: { ...form.contact, address: { ...form.contact.address, uz: e.target.value } } })} className="mt-1 h-10 w-full rounded-xl border px-3 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Ish vaqti</label>
            <input value={form.contact.workHours.uz} onChange={(e) => setForm({ ...form, contact: { ...form.contact, workHours: { ...form.contact.workHours, uz: e.target.value } } })} className="mt-1 h-10 w-full rounded-xl border px-3 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Email</label>
            <input value={form.contact.email} onChange={(e) => setForm({ ...form, contact: { ...form.contact, email: e.target.value } })} className="mt-1 h-10 w-full rounded-xl border px-3 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Xarita Latitude (Kenglik)</label>
            <input type="number" step="0.000001" value={form.contact.lat} onChange={(e) => setForm({ ...form, contact: { ...form.contact, lat: Number(e.target.value) } })} className="mt-1 h-10 w-full rounded-xl border px-3 font-mono text-sm tabular" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Xarita Longitude (Uzunlik)</label>
            <input type="number" step="0.000001" value={form.contact.lng} onChange={(e) => setForm({ ...form, contact: { ...form.contact, lng: Number(e.target.value) } })} className="mt-1 h-10 w-full rounded-xl border px-3 font-mono text-sm tabular" />
          </div>
        </div>
      </div>

      {/* Delivery & Finance */}
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 space-y-4">
        <h3 className="text-base font-bold text-[#121316]">Yetkazib berish tariflari va Moliya</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Termiz Express (so‘m)</label>
            <input type="number" value={form.delivery.termizExpressFee} onChange={(e) => setForm({ ...form, delivery: { ...form.delivery, termizExpressFee: Number(e.target.value) } })} className="mt-1 h-10 w-full rounded-xl border px-3 text-sm tabular" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Viloyat kuryeri (so‘m)</label>
            <input type="number" value={form.delivery.regionCourierFee} onChange={(e) => setForm({ ...form, delivery: { ...form.delivery, regionCourierFee: Number(e.target.value) } })} className="mt-1 h-10 w-full rounded-xl border px-3 text-sm tabular" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Bepul yetkazish chegarasi</label>
            <input type="number" value={form.delivery.freeDeliveryThreshold} onChange={(e) => setForm({ ...form, delivery: { ...form.delivery, freeDeliveryThreshold: Number(e.target.value) } })} className="mt-1 h-10 w-full rounded-xl border px-3 text-sm tabular" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Yetkazish vaqti (daq)</label>
            <input type="number" value={form.delivery.expressEtaMinutes} onChange={(e) => setForm({ ...form, delivery: { ...form.delivery, expressEtaMinutes: Number(e.target.value) } })} className="mt-1 h-10 w-full rounded-xl border px-3 text-sm tabular" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#52525B]">USD kursi (so‘m)</label>
            <input type="number" value={form.finance.usdRate} onChange={(e) => setForm({ ...form, finance: { ...form.finance, usdRate: Number(e.target.value) } })} className="mt-1 h-10 w-full rounded-xl border px-3 text-sm tabular" />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Standart kafolat (oy)</label>
            <input type="number" value={form.finance.defaultWarrantyMonths} onChange={(e) => setForm({ ...form, finance: { ...form.finance, defaultWarrantyMonths: Number(e.target.value) } })} className="mt-1 h-10 w-full rounded-xl border px-3 text-sm tabular" />
          </div>
        </div>
      </div>

      {/* Homepage & Integrations Toggles */}
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 space-y-3">
          <h3 className="text-base font-bold text-[#121316]">Bosh sahifa bo‘limlari</h3>
          {[
            ['showHotDeals', 'Qaynoq takliflar bloki'],
            ['showInstallmentSection', 'Nasiya kalkulyatori'],
            ['showBrands', 'Brendlar qatori'],
            ['showStoreSection', 'Termiz do‘koni va xarita'],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.homepage[key as keyof SiteSettings['homepage']]}
                onChange={(e) => setForm({ ...form, homepage: { ...form.homepage, [key]: e.target.checked } })}
              />
              {label}
            </label>
          ))}
        </div>

        <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6 space-y-3">
          <h3 className="text-base font-bold text-[#121316]">To‘lov va xabarnomalar</h3>
          {[
            ['paymeEnabled', 'Payme'],
            ['clickEnabled', 'Click'],
            ['uzumEnabled', 'Uzum Bank'],
            ['installmentEnabled', 'Nasiya (Uzum/Alif/Anor)'],
            ['telegramAlertsEnabled', 'Telegram buyurtma xabarnomalari'],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={Boolean(form.integrations[key as keyof SiteSettings['integrations']])}
                onChange={(e) => setForm({ ...form, integrations: { ...form.integrations, [key]: e.target.checked } })}
              />
              {label}
            </label>
          ))}
        </div>
      </div>
    </form>
  );
}

export default function AdminSettingsPage() {
  return (
    <AdminShell>
      <AdminSettingsContent />
    </AdminShell>
  );
}
