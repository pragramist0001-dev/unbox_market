'use client';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Badge, Button } from '@unbox/ui';
import { Edit2, Plus, Trash2, Upload, X } from 'lucide-react';
import * as React from 'react';
import { Brand, Category, Product, ProductCondition, formatUZS } from '@unbox/types';
import { AdminShell } from '@/components/admin-shell';
import { apiFetch } from '@/lib/api';
import { useAppStore } from '@/lib/store';

interface VariantDraft {
  id?: string;
  sku: string;
  color: string;
  colorHex: string;
  storage: string;
  ram: string;
  condition: ProductCondition;
  price: number;
  compareAtPrice?: number;
  stock: number;
  active: boolean;
}

function AdminProductsContent() {
  const qc = useQueryClient();
  const showToast = useAppStore((s) => s.showToast);

  const { data: products = [] } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => apiFetch<Product[]>('/admin/products'),
  });
  const { data: categories = [] } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: () => apiFetch<Category[]>('/admin/categories'),
  });
  const { data: brands = [] } = useQuery({
    queryKey: ['admin-brands'],
    queryFn: () => apiFetch<Brand[]>('/admin/brands'),
  });

  const [editing, setEditing] = React.useState<string | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);

  const [nameUz, setNameUz] = React.useState('');
  const [nameRu, setNameRu] = React.useState('');
  const [slug, setSlug] = React.useState('');
  const [shortUz, setShortUz] = React.useState('');
  const [descUz, setDescUz] = React.useState('');
  const [categoryId, setCategoryId] = React.useState('');
  const [brandId, setBrandId] = React.useState('');
  const [imageUrl, setImageUrl] = React.useState('/images/iphone-16-pro.jpg');
  const [warrantyMonths, setWarrantyMonths] = React.useState(12);
  const [isFeatured, setIsFeatured] = React.useState(true);
  const [isHotDeal, setIsHotDeal] = React.useState(false);
  const [isNewArrival, setIsNewArrival] = React.useState(true);
  const [variants, setVariants] = React.useState<VariantDraft[]>([]);

  const openCreate = () => {
    setEditing(null);
    setNameUz('');
    setNameRu('');
    setSlug('');
    setShortUz('');
    setDescUz('');
    setCategoryId(categories[0]?.id || '');
    setBrandId(brands[0]?.id || '');
    setImageUrl('/images/iphone-16-pro.jpg');
    setWarrantyMonths(12);
    setIsFeatured(true);
    setIsHotDeal(false);
    setIsNewArrival(true);
    setVariants([
      { sku: `UNB-${Date.now().toString().slice(-5)}`, color: 'Black', colorHex: '#18181B', storage: '256 GB', ram: '8 GB', condition: 'NEW', price: 10000000, stock: 5, active: true },
    ]);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p.id);
    setNameUz(p.name.uz);
    setNameRu(p.name.ru);
    setSlug(p.slug);
    setShortUz(p.shortDescription.uz);
    setDescUz(p.description.uz);
    setCategoryId(p.categoryId);
    setBrandId(p.brandId);
    setImageUrl(p.images[0] || '/images/iphone-16-pro.jpg');
    setWarrantyMonths(p.warrantyMonths);
    setIsFeatured(p.isFeatured);
    setIsHotDeal(p.isHotDeal);
    setIsNewArrival(p.isNewArrival);
    setVariants(
      p.variants.map((v) => ({
        id: v.id,
        sku: v.sku,
        color: v.color,
        colorHex: v.colorHex,
        storage: v.storage || '',
        ram: v.ram || '',
        condition: v.condition,
        price: v.price,
        compareAtPrice: v.compareAtPrice,
        stock: v.stock,
        active: v.active,
      })),
    );
    setModalOpen(true);
  };

  const handleUpload = async (file: File) => {
    const fd = new FormData();
    fd.append('file', file);
    try {
      const res = await apiFetch<{ url: string }>('/admin/upload', { method: 'POST', body: fd });
      setImageUrl(res.url);
      showToast('Rasm yuklandi');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Rasm yuklanmadi', 'error');
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSlug =
      slug.trim() ||
      nameUz
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

    const payload = {
      slug: cleanSlug,
      name: { uz: nameUz, 'uz-cyrl': nameUz, ru: nameRu || nameUz },
      shortDescription: { uz: shortUz || nameUz, 'uz-cyrl': shortUz || nameUz, ru: shortUz || nameUz },
      description: { uz: descUz || shortUz || nameUz, 'uz-cyrl': descUz || shortUz || nameUz, ru: descUz || shortUz || nameUz },
      categoryId,
      brandId,
      images: [imageUrl],
      specs: [],
      warrantyMonths: Number(warrantyMonths),
      isFeatured,
      isHotDeal,
      isNewArrival,
      active: true,
      variants: variants.map((v) => ({
        ...v,
        price: Number(v.price),
        compareAtPrice: v.compareAtPrice ? Number(v.compareAtPrice) : undefined,
        stock: Number(v.stock),
      })),
    };

    try {
      if (editing) {
        await apiFetch(`/admin/products/${editing}`, { method: 'PUT', body: JSON.stringify(payload) });
        showToast('Mahsulot yangilandi');
      } else {
        await apiFetch('/admin/products', { method: 'POST', body: JSON.stringify(payload) });
        showToast('Yangi mahsulot qo‘shildi');
      }
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      setModalOpen(false);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Saqlashda xatolik', 'error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Haqiqatan ham ushbu mahsulotni o‘chirmoqchimisiz?')) return;
    try {
      await apiFetch(`/admin/products/${id}`, { method: 'DELETE' });
      qc.invalidateQueries({ queryKey: ['admin-products'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      showToast('Mahsulot o‘chirildi');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Xatolik', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-[#121316]">Mahsulotlar va SKU variantlar</h2>
          <p className="text-xs text-[#6B7280]">{products.length} ta mahsulot — rang, xotira, RAM va holat bo‘yicha boshqaruv</p>
        </div>
        <Button variant="accent" onClick={openCreate}>
          <Plus className="h-4 w-4" /> Mahsulot qo‘shish
        </Button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E4E4E7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#ECECEE] bg-[#FAFAFA] text-xs uppercase text-[#71717A]">
              <tr>
                <th className="px-4 py-3">Mahsulot</th>
                <th className="px-4 py-3">Variantlar</th>
                <th className="px-4 py-3">Narx</th>
                <th className="px-4 py-3">Qoldiq</th>
                <th className="px-4 py-3">Belgilar</th>
                <th className="px-4 py-3 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F5]">
              {products.map((p) => {
                const totalStock = p.variants.reduce((s, v) => s + v.stock, 0);
                const minPrice = Math.min(...p.variants.map((v) => v.price));
                return (
                  <tr key={p.id} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={p.images[0]} alt="" className="h-11 w-11 rounded-lg bg-[#F4F4F5] object-cover" />
                        <div>
                          <p className="font-bold text-[#121316]">{p.name.uz}</p>
                          <p className="font-mono text-[11px] text-[#71717A]">{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs">{p.variants.length} ta SKU</td>
                    <td className="px-4 py-3 font-bold tabular">{formatUZS(minPrice)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={totalStock <= 2 ? 'warning' : 'success'}>{totalStock} dona</Badge>
                    </td>
                    <td className="px-4 py-3 space-x-1">
                      {p.isHotDeal && <Badge tone="accent">Hot</Badge>}
                      {p.isFeatured && <Badge tone="dark">Top</Badge>}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => openEdit(p)}>
                          <Edit2 className="h-3.5 w-3.5" />
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleDelete(p.id)} className="text-[#DC2626]">
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSave}
            className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#ECECEE] pb-4">
              <h3 className="text-lg font-extrabold text-[#121316]">
                {editing ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <input required value={nameUz} onChange={(e) => setNameUz(e.target.value)} placeholder="Nomi (UZ)" className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm" />
              <input value={nameRu} onChange={(e) => setNameRu(e.target.value)} placeholder="Название (RU)" className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm" />
              <input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="slug (avtomatik)" className="h-10 rounded-xl border border-[#E4E4E7] px-3 font-mono text-xs" />
              <input type="number" value={warrantyMonths} onChange={(e) => setWarrantyMonths(Number(e.target.value))} placeholder="Kafolat (oy)" className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm" />
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name.uz}</option>)}
              </select>
              <select value={brandId} onChange={(e) => setBrandId(e.target.value)} className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm">
                {brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
              <input value={shortUz} onChange={(e) => setShortUz(e.target.value)} placeholder="Qisqa tavsif" className="h-10 rounded-xl border border-[#E4E4E7] px-3 text-sm sm:col-span-2" />
              <textarea value={descUz} onChange={(e) => setDescUz(e.target.value)} rows={2} placeholder="To‘liq tavsif" className="rounded-xl border border-[#E4E4E7] p-3 text-sm sm:col-span-2" />
              <div className="flex items-center gap-2 sm:col-span-2">
                <input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Rasm URL" className="h-10 flex-1 rounded-xl border border-[#E4E4E7] px-3 text-xs font-mono" />
                <label className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-[#F4F4F5] px-3 text-xs font-bold hover:bg-[#E4E4E7]">
                  <Upload className="h-3.5 w-3.5" /> Yuklash
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && handleUpload(e.target.files[0])} />
                </label>
              </div>
              <div className="flex flex-wrap gap-4 text-xs font-semibold sm:col-span-2">
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} /> Tavsiya etilgan</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={isHotDeal} onChange={(e) => setIsHotDeal(e.target.checked)} /> Qaynoq taklif</label>
                <label className="flex items-center gap-1.5"><input type="checkbox" checked={isNewArrival} onChange={(e) => setIsNewArrival(e.target.checked)} /> Yangi kelgan</label>
              </div>
            </div>

            <div className="mt-5 border-t border-[#ECECEE] pt-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[#121316]">SKU Variantlar</h4>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setVariants((prev) => [
                      ...prev,
                      { sku: `UNB-${Date.now().toString().slice(-5)}`, color: 'Silver', colorHex: '#D4D4D8', storage: '512 GB', ram: '8 GB', condition: 'NEW', price: 12000000, stock: 3, active: true },
                    ])
                  }
                >
                  + Variant
                </Button>
              </div>
              <div className="mt-3 space-y-2.5">
                {variants.map((v, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-2 rounded-xl bg-[#FAFAFA] p-3 sm:grid-cols-6">
                    <input value={v.sku} onChange={(e) => setVariants((p) => p.map((x, i) => i === idx ? { ...x, sku: e.target.value } : x))} placeholder="SKU" className="h-8 rounded-lg border px-2 font-mono text-xs" />
                    <input value={v.color} onChange={(e) => setVariants((p) => p.map((x, i) => i === idx ? { ...x, color: e.target.value } : x))} placeholder="Rang" className="h-8 rounded-lg border px-2 text-xs" />
                    <input value={v.storage} onChange={(e) => setVariants((p) => p.map((x, i) => i === idx ? { ...x, storage: e.target.value } : x))} placeholder="Xotira" className="h-8 rounded-lg border px-2 text-xs" />
                    <select value={v.condition} onChange={(e) => setVariants((p) => p.map((x, i) => i === idx ? { ...x, condition: e.target.value as ProductCondition } : x))} className="h-8 rounded-lg border px-1 text-xs">
                      <option value="NEW">Yangi</option>
                      <option value="OPEN_BOX">Open-box</option>
                      <option value="USED">B/U</option>
                    </select>
                    <input type="number" value={v.price} onChange={(e) => setVariants((p) => p.map((x, i) => i === idx ? { ...x, price: Number(e.target.value) } : x))} placeholder="Narx" className="h-8 rounded-lg border px-2 text-xs tabular" />
                    <div className="flex gap-1">
                      <input type="number" value={v.stock} onChange={(e) => setVariants((p) => p.map((x, i) => i === idx ? { ...x, stock: Number(e.target.value) } : x))} placeholder="Soni" className="h-8 w-full rounded-lg border px-2 text-xs tabular" />
                      {variants.length > 1 && (
                        <button type="button" onClick={() => setVariants((p) => p.filter((_, i) => i !== idx))} className="px-1 text-[#DC2626]">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Bekor qilish</Button>
              <Button type="submit" variant="accent">Saqlash</Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <AdminShell>
      <AdminProductsContent />
    </AdminShell>
  );
}
