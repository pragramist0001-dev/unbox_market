'use client';

import { useQuery } from '@tanstack/react-query';
import { Button } from '@unbox/ui';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import * as React from 'react';
import { Product, ProductCondition, pickLocale } from '@unbox/types';
import { ProductCard } from '@/components/product-card';
import { StoreShell, useBootstrap } from '@/components/store-shell';
import { apiFetch, conditionLabel, t } from '@/lib/api';
import { useAppStore } from '@/lib/store';

const STORAGE_OPTIONS = ['64 GB', '256 GB', '512 GB', '1 TB'];
const RAM_OPTIONS = ['8 GB', '12 GB', '16 GB', '32 GB'];

function CatalogContent() {
  const searchParams = useSearchParams();
  const locale = useAppStore((s) => s.locale);
  const { data: bootstrap } = useBootstrap();

  const [q, setQ] = React.useState(searchParams.get('q') || '');
  const [category, setCategory] = React.useState(searchParams.get('category') || '');
  const [brand, setBrand] = React.useState(searchParams.get('brand') || '');
  const [condition, setCondition] = React.useState<ProductCondition | ''>(
    (searchParams.get('condition') as ProductCondition) || '',
  );
  const [storage, setStorage] = React.useState(searchParams.get('storage') || '');
  const [ram, setRam] = React.useState(searchParams.get('ram') || '');
  const [hotDeal, setHotDeal] = React.useState(searchParams.get('hotDeal') === 'true');
  const [sort, setSort] = React.useState<'featured' | 'price_asc' | 'price_desc' | 'newest' | 'rating'>(
    (searchParams.get('sort') as 'featured' | 'price_asc' | 'price_desc' | 'newest' | 'rating') || 'featured',
  );
  const [minPrice, setMinPrice] = React.useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = React.useState(searchParams.get('maxPrice') || '');
  const [mobileFiltersOpen, setMobileFiltersOpen] = React.useState(false);

  React.useEffect(() => {
    setQ(searchParams.get('q') || '');
    setCategory(searchParams.get('category') || '');
    setBrand(searchParams.get('brand') || '');
    setCondition((searchParams.get('condition') as ProductCondition) || '');
    setStorage(searchParams.get('storage') || '');
    setRam(searchParams.get('ram') || '');
    setHotDeal(searchParams.get('hotDeal') === 'true');
    if (searchParams.get('minPrice')) setMinPrice(searchParams.get('minPrice')!);
    if (searchParams.get('maxPrice')) setMaxPrice(searchParams.get('maxPrice')!);
    if (searchParams.get('sort')) {
      setSort(searchParams.get('sort') as 'featured' | 'price_asc' | 'price_desc' | 'newest' | 'rating');
    }
  }, [searchParams]);

  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (category) params.set('category', category);
  if (brand) params.set('brand', brand);
  if (condition) params.set('condition', condition);
  if (storage) params.set('storage', storage);
  if (ram) params.set('ram', ram);
  if (hotDeal) params.set('hotDeal', 'true');
  if (minPrice) params.set('minPrice', minPrice);
  if (maxPrice) params.set('maxPrice', maxPrice);
  if (sort) params.set('sort', sort);

  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products', params.toString()],
    queryFn: () => apiFetch<Product[]>(`/catalog/products?${params.toString()}`),
  });

  const resetFilters = () => {
    setQ('');
    setCategory('');
    setBrand('');
    setCondition('');
    setStorage('');
    setRam('');
    setHotDeal(false);
    setMinPrice('');
    setMaxPrice('');
    setSort('featured');
  };

  const activeCount = [q, category, brand, condition, storage, ram, hotDeal ? '1' : '', minPrice, maxPrice].filter(Boolean).length;
  const default12Plan = bootstrap?.installmentPlans.find((p) => p.months === 12) || bootstrap?.installmentPlans[0];

  const filterPanel = (
    <div className="space-y-5 rounded-2xl border border-[#111214]/10 bg-white p-5 shadow-card">
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center gap-2 text-sm font-extrabold text-[#111214]">
          <SlidersHorizontal className="h-4 w-4 text-[#DD8E0E]" />
          Filtrlar
          {activeCount > 0 && (
            <span className="rounded-full bg-[#F5A623] px-2 py-0.5 text-[10px] font-extrabold text-[#111214] tabular">
              {activeCount}
            </span>
          )}
        </span>
        {activeCount > 0 && (
          <button onClick={resetFilters} className="text-xs font-bold text-[#DD8E0E] hover:underline">
            Tozalash
          </button>
        )}
      </div>

      {/* Category */}
      <div>
        <label className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
          Kategoriya
        </label>
        <div className="mt-2 space-y-1">
          <button
            onClick={() => setCategory('')}
            className={`block w-full rounded-xl px-3 py-1.5 text-left text-sm transition ${
              !category ? 'bg-[#111214] font-bold text-[#F5A623]' : 'text-[#3F3F46] hover:bg-[#FFF7E6]'
            }`}
          >
            Barchasi
          </button>
          {(bootstrap?.categories || []).map((c) => (
            <button
              key={c.id}
              onClick={() => setCategory(c.slug)}
              className={`block w-full rounded-xl px-3 py-1.5 text-left text-sm transition ${
                category === c.slug
                  ? 'bg-[#111214] font-bold text-[#F5A623]'
                  : 'text-[#3F3F46] hover:bg-[#FFF7E6]'
              }`}
            >
              {pickLocale(c.name, locale)}
            </button>
          ))}
        </div>
      </div>

      {/* Brand */}
      <div>
        <label className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
          Brend
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(bootstrap?.brands || []).map((b) => (
            <button
              key={b.id}
              onClick={() => setBrand(brand === b.slug ? '' : b.slug)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                brand === b.slug
                  ? 'border-[#111214] bg-[#111214] text-[#F5A623]'
                  : 'border-[#E4E4E9] bg-[#FAFAFB] text-[#3F3F46] hover:border-[#F5A623]'
              }`}
            >
              {b.name}
            </button>
          ))}
        </div>
      </div>

      {/* Condition */}
      <div>
        <label className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
          Holati
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {(['NEW', 'OPEN_BOX', 'USED'] as ProductCondition[]).map((cond) => (
            <button
              key={cond}
              onClick={() => setCondition(condition === cond ? '' : cond)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                condition === cond
                  ? 'border-[#F5A623] bg-[#F5A623] text-[#111214]'
                  : 'border-[#E4E4E9] bg-[#FAFAFB] text-[#3F3F46] hover:border-[#111214]'
              }`}
            >
              {conditionLabel(cond, locale)}
            </button>
          ))}
        </div>
      </div>

      {/* Storage */}
      <div>
        <label className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
          Doimiy xotira
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {STORAGE_OPTIONS.map((opt) => (
            <button
              key={opt}
              onClick={() => setStorage(storage === opt ? '' : opt)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                storage === opt
                  ? 'border-[#111214] bg-[#111214] text-[#F5A623]'
                  : 'border-[#E4E4E9] bg-[#FAFAFB] text-[#3F3F46] hover:border-[#F5A623]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* RAM */}
      <div>
        <label className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
          Tezkor xotira (RAM)
        </label>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {RAM_OPTIONS.map((opt) => (
            <button
              key={opt}
              onClick={() => setRam(ram === opt ? '' : opt)}
              className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                ram === opt
                  ? 'border-[#111214] bg-[#111214] text-[#F5A623]'
                  : 'border-[#E4E4E9] bg-[#FAFAFB] text-[#3F3F46] hover:border-[#F5A623]'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div>
        <label className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
          Narx oralig‘i (so‘m)
        </label>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <input
            type="number"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Dan"
            className="h-9 rounded-xl border border-[#E4E4E9] bg-[#FAFAFB] px-2.5 text-xs tabular focus:border-[#F5A623] focus:bg-white focus:outline-none"
          />
          <input
            type="number"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Gacha"
            className="h-9 rounded-xl border border-[#E4E4E9] bg-[#FAFAFB] px-2.5 text-xs tabular focus:border-[#F5A623] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold text-[#111214]">
        <input
          type="checkbox"
          checked={hotDeal}
          onChange={(e) => setHotDeal(e.target.checked)}
          className="h-4 w-4 accent-[#F5A623]"
        />
        Faqat chegirmadagilar
      </label>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Top Search & Sort Bar */}
      <div className="rounded-2xl border border-[#111214]/10 bg-white p-4 shadow-card sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-[-0.025em] text-[#111214] sm:text-3xl">
              {q.trim() ? `«${q.trim()}» bo‘yicha natijalar` : t(locale, 'catalog')}
            </h1>
            <p className="mt-0.5 text-xs font-medium text-[#6B7280] tabular">
              {products.length} ta mahsulot topildi
            </p>
          </div>

          <div className="flex flex-1 flex-wrap items-center gap-2.5 lg:max-w-xl">
            <div className="relative flex-1 min-w-[180px]">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Model, RAM, xotira, rang..."
                className="h-10 w-full rounded-xl border border-[#E4E4E9] bg-[#F5F5F7] pl-10 pr-8 text-sm text-[#111214] focus:border-[#F5A623] focus:bg-white focus:outline-none"
              />
              {q && (
                <button
                  onClick={() => setQ('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#71717A] hover:text-[#111214]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              className="h-10 rounded-xl border border-[#E4E4E9] bg-white px-3 text-xs font-bold text-[#111214] focus:border-[#F5A623] focus:outline-none"
            >
              <option value="featured">Tavsiya etilgan</option>
              <option value="price_asc">Avval arzonlari</option>
              <option value="price_desc">Avval qimmatlari</option>
              <option value="newest">Yangilari</option>
              <option value="rating">Reyting bo‘yicha</option>
            </select>

            <button
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#111214] px-3.5 text-xs font-bold text-[#F5A623] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" /> Filtr
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside className={`${mobileFiltersOpen ? 'block' : 'hidden'} lg:col-span-3 lg:block`}>
          {filterPanel}
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {activeCount > 0 && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              {q && (
                <button onClick={() => setQ('')} className="inline-flex items-center gap-1 rounded-full bg-[#111214] px-3 py-1 text-xs font-bold text-[#F5A623]">
                  «{q}» <X className="h-3 w-3" />
                </button>
              )}
              {category && (
                <button onClick={() => setCategory('')} className="inline-flex items-center gap-1 rounded-full bg-white border border-[#111214]/15 px-3 py-1 text-xs font-bold">
                  {category} <X className="h-3 w-3" />
                </button>
              )}
              {brand && (
                <button onClick={() => setBrand('')} className="inline-flex items-center gap-1 rounded-full bg-white border border-[#111214]/15 px-3 py-1 text-xs font-bold">
                  {brand} <X className="h-3 w-3" />
                </button>
              )}
              {storage && (
                <button onClick={() => setStorage('')} className="inline-flex items-center gap-1 rounded-full bg-[#F5A623] px-3 py-1 text-xs font-bold text-[#111214]">
                  {storage} <X className="h-3 w-3" />
                </button>
              )}
              {ram && (
                <button onClick={() => setRam('')} className="inline-flex items-center gap-1 rounded-full bg-[#F5A623] px-3 py-1 text-xs font-bold text-[#111214]">
                  RAM {ram} <X className="h-3 w-3" />
                </button>
              )}
              {condition && (
                <button onClick={() => setCondition('')} className="inline-flex items-center gap-1 rounded-full bg-white border border-[#111214]/15 px-3 py-1 text-xs font-bold">
                  {conditionLabel(condition, locale)} <X className="h-3 w-3" />
                </button>
              )}
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-[380px] animate-pulse rounded-2xl bg-white/70" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#111214]/20 bg-white/80 py-20 text-center">
              <p className="text-lg font-extrabold text-[#111214]">Hech qanday mahsulot topilmadi</p>
              <p className="mt-1 text-sm text-[#6B7280]">Qidiruv so‘zi yoki filtrlarni o‘zgartirib ko‘ring</p>
              <Button variant="accent" size="sm" onClick={resetFilters} className="mt-5">
                Barcha filtrlarni tozalash
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} locale={locale} installmentPlan={default12Plan} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CatalogPage() {
  return (
    <StoreShell>
      <React.Suspense fallback={<div className="mx-auto max-w-7xl p-10 text-sm text-[#6B7280]">Yuklanmoqda...</div>}>
        <CatalogContent />
      </React.Suspense>
    </StoreShell>
  );
}
