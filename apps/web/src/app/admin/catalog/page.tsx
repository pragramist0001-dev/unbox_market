'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@unbox/ui';
import { Plus, Trash2 } from 'lucide-react';
import * as React from 'react';
import { Brand, Category } from '@unbox/types';
import { AdminShell } from '@/components/admin-shell';
import { apiFetch } from '@/lib/api';
import { useAppStore } from '@/lib/store';

function AdminCatalogContent() {
  const qc = useQueryClient();
  const showToast = useAppStore((s) => s.showToast);

  const { data: categories = [] } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => apiFetch<Category[]>('/admin/categories'),
  });
  const { data: brands = [] } = useQuery({
    queryKey: ['admin-brands'],
    queryFn: () => apiFetch<Brand[]>('/admin/brands'),
  });

  const [catNameUz, setCatNameUz] = React.useState('');
  const [catNameRu, setCatNameRu] = React.useState('');
  const [catSlug, setCatSlug] = React.useState('');
  const [brandName, setBrandName] = React.useState('');

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/admin/categories', {
        method: 'POST',
        body: JSON.stringify({
          slug: catSlug.trim() || catNameUz.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          name: { uz: catNameUz, 'uz-cyrl': catNameUz, ru: catNameRu || catNameUz },
          icon: 'Smartphone',
          sortOrder: categories.length + 1,
          active: true,
        }),
      });
      setCatNameUz('');
      setCatNameRu('');
      setCatSlug('');
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
      qc.invalidateQueries({ queryKey: ['bootstrap'] });
      showToast('Kategoriya qo‘shildi');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Xatolik', 'error');
    }
  };

  const addBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiFetch('/admin/brands', {
      method: 'POST',
      body: JSON.stringify({
        name: brandName,
        slug: brandName.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        active: true,
      }),
    });
    setBrandName('');
    qc.invalidateQueries({ queryKey: ['admin-brands'] });
    qc.invalidateQueries({ queryKey: ['bootstrap'] });
    showToast('Brend qo‘shildi');
  };

  const delCat = async (id: string) => {
    try {
      await apiFetch(`/admin/categories/${id}`, { method: 'DELETE' });
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
      qc.invalidateQueries({ queryKey: ['bootstrap'] });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Xatolik', 'error');
    }
  };

  const delBrand = async (id: string) => {
    await apiFetch(`/admin/brands/${id}`, { method: 'DELETE' });
    qc.invalidateQueries({ queryKey: ['admin-brands'] });
    qc.invalidateQueries({ queryKey: ['bootstrap'] });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6">
        <h2 className="text-lg font-extrabold text-[#121316]">Kategoriyalar</h2>
        <form onSubmit={addCategory} className="mt-4 grid gap-2 sm:grid-cols-3">
          <input required value={catNameUz} onChange={(e) => setCatNameUz(e.target.value)} placeholder="Nomi (UZ)" className="h-9 rounded-lg border px-3 text-xs" />
          <input value={catNameRu} onChange={(e) => setCatNameRu(e.target.value)} placeholder="Название (RU)" className="h-9 rounded-lg border px-3 text-xs" />
          <Button type="submit" size="sm" variant="accent"><Plus className="h-3.5 w-3.5" /> Qo‘shish</Button>
        </form>
        <div className="mt-4 divide-y divide-[#F4F4F5]">
          {categories.map((c) => (
            <div key={c.id} className="flex items-center justify-between py-2.5 text-sm">
              <div>
                <p className="font-semibold text-[#121316]">{c.name.uz}</p>
                <p className="font-mono text-[11px] text-[#71717A]">{c.slug}</p>
              </div>
              <button onClick={() => delCat(c.id)} className="text-[#DC2626]"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#E4E4E7] bg-white p-6">
        <h2 className="text-lg font-extrabold text-[#121316]">Brendlar</h2>
        <form onSubmit={addBrand} className="mt-4 flex gap-2">
          <input required value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="Brend nomi (masalan: Dyson)" className="h-9 flex-1 rounded-lg border px-3 text-xs" />
          <Button type="submit" size="sm" variant="accent"><Plus className="h-3.5 w-3.5" /> Qo‘shish</Button>
        </form>
        <div className="mt-4 divide-y divide-[#F4F4F5]">
          {brands.map((b) => (
            <div key={b.id} className="flex items-center justify-between py-2.5 text-sm">
              <span className="font-bold text-[#121316]">{b.name}</span>
              <button onClick={() => delBrand(b.id)} className="text-[#DC2626]"><Trash2 className="h-4 w-4" /></button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdminCatalogPage() {
  return (
    <AdminShell>
      <AdminCatalogContent />
    </AdminShell>
  );
}
