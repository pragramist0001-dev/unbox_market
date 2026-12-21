'use client';

import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  ArrowUpRight,
  Cable,
  ChevronRight,
  Headphones,
  Heart,
  Laptop,
  LayoutGrid,
  MapPin,
  PackageSearch,
  Phone,
  PhoneCall,
  Search,
  ShoppingBag,
  Smartphone,
  Tablet,
  Watch,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import {
  Banner,
  Brand,
  Category,
  InstallmentPlan,
  Locale,
  Product,
  SiteSettings,
  formatUZS,
  pickLocale,
} from '@unbox/types';
import { apiFetch, t } from '@/lib/api';
import { useAppStore, useCartStore, useWishlistStore } from '@/lib/store';

export interface BootstrapData {
  settings: SiteSettings;
  banners: Banner[];
  categories: Category[];
  brands: Brand[];
  installmentPlans: InstallmentPlan[];
}

const CAT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Smartphone,
  Laptop,
  Watch,
  Headphones,
  Tablet,
  Cable,
};

function CategoryMiniIcon({ slug, className = 'h-[15px] w-[15px]' }: { slug: string; className?: string }) {
  switch (slug) {
    case 'all':
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <rect x="2.5" y="2.5" width="6" height="6" rx="1.5" />
          <rect x="11.5" y="2.5" width="6" height="6" rx="1.5" />
          <rect x="2.5" y="11.5" width="6" height="6" rx="1.5" />
          <rect x="11.5" y="11.5" width="6" height="6" rx="1.5" />
        </svg>
      );
    case 'smartphones':
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <rect x="5" y="2" width="10" height="16" rx="2.2" />
          <path d="M8.5 15h3" strokeLinecap="round" />
        </svg>
      );
    case 'laptops':
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <rect x="3" y="4" width="14" height="9.5" rx="1.5" />
          <path d="M1.5 15.5h17" strokeLinecap="round" />
        </svg>
      );
    case 'smartwatches':
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <rect x="5.5" y="5" width="9" height="10" rx="2.5" />
          <path d="M7.5 5l.5-3h4l.5 3M7.5 15l.5 3h4l.5-3" strokeLinejoin="round" />
          <path d="M10 8v2.2l1.5 1" strokeLinecap="round" />
        </svg>
      );
    case 'audio':
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <path d="M3.5 11.5V10a6.5 6.5 0 0 1 13 0v1.5" strokeLinecap="round" />
          <rect x="2.5" y="11" width="3.5" height="6" rx="1.5" />
          <rect x="14" y="11" width="3.5" height="6" rx="1.5" />
        </svg>
      );
    case 'tablets':
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <rect x="3.5" y="2.5" width="13" height="15" rx="2" />
          <circle cx="10" cy="14.8" r=".7" fill="currentColor" />
        </svg>
      );
    case 'accessories':
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <path d="M7 2.5v4M13 2.5v4M5.5 6.5h9v3a4.5 4.5 0 0 1-9 0v-3z" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M10 14v3.5" strokeLinecap="round" />
        </svg>
      );
    case 'open-box':
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <path d="M3 8l7-4 7 4v8l-7 2-7-2V8z" strokeLinejoin="round" />
          <path d="M3 8l7 3 7-3M10 11v7" strokeLinejoin="round" />
        </svg>
      );
    case 'hot':
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <circle cx="6.5" cy="6.5" r="2" />
          <circle cx="13.5" cy="13.5" r="2" />
          <path d="M14.5 5.5l-9 9" strokeLinecap="round" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" className={className}>
          <circle cx="10" cy="10" r="6.5" />
        </svg>
      );
  }
}

export function UnboxLogo({ dark = false, size = 'md' }: { dark?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const boxClass =
    size === 'lg'
      ? 'h-12 w-[160px]'
      : size === 'sm'
        ? 'h-8 w-[112px]'
        : 'h-9 w-[126px] sm:h-10 sm:w-[140px]';

  return (
    <span
      className={`inline-flex items-center select-none ${
        dark ? 'rounded-xl bg-white px-2.5 py-1 shadow-sm' : ''
      }`}
    >
      <span className={`relative block overflow-hidden ${boxClass}`}>
        <img
          src="/images/logo.png"
          alt="Unbox Techno Shop"
          className="h-full w-full scale-[1.08] object-cover object-center mix-blend-multiply"
        />
      </span>
    </span>
  );
}

export function Header({ bootstrap }: { bootstrap?: BootstrapData }) {
  const router = useRouter();
  const locale = useAppStore((s) => s.locale);
  const setLocale = useAppStore((s) => s.setLocale);
  const setCartDrawerOpen = useAppStore((s) => s.setCartDrawerOpen);
  const setWishlistDrawerOpen = useAppStore((s) => s.setWishlistDrawerOpen);
  const setContactModalOpen = useAppStore((s) => s.setContactModalOpen);
  const cartItems = useCartStore((s) => s.items);
  const cartCount = cartItems.reduce((sum, i) => sum + i.quantity, 0);
  const wishCount = useWishlistStore((s) => s.items.length);

  const [query, setQuery] = React.useState('');
  const [focused, setFocused] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const [megaOpen, setMegaOpen] = React.useState(false);
  const [activeCatId, setActiveCatId] = React.useState<string>('');

  const categories = bootstrap?.categories || [];
  const brands = bootstrap?.brands || [];

  React.useEffect(() => {
    if (!activeCatId && categories.length > 0) {
      setActiveCatId(categories[0].id);
    }
  }, [categories, activeCatId]);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMegaOpen(false);
    };
    if (megaOpen) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [megaOpen]);

  const { data: suggestions } = useQuery({
    queryKey: ['search-suggest', query],
    queryFn: () => apiFetch<Product[]>(`/catalog/products?q=${encodeURIComponent(query)}`),
    enabled: query.trim().length >= 2 && focused,
  });

  const { data: allProducts = [] } = useQuery({
    queryKey: ['products', 'mega-menu'],
    queryFn: () => apiFetch<Product[]>('/catalog/products'),
    enabled: megaOpen,
    staleTime: 30_000,
  });

  const activeCategory = categories.find((c) => c.id === activeCatId) || categories[0];
  const categoryProducts = activeCategory
    ? allProducts.filter((p) => p.categoryId === activeCategory.id)
    : allProducts;
  const categoryBrandIds = new Set(categoryProducts.map((p) => p.brandId));
  const categoryBrands = brands.filter((b) => categoryBrandIds.has(b.id));

  const settings = bootstrap?.settings;

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setFocused(false);
    setMegaOpen(false);
    router.push(`/catalog${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ''}`);
  };

  const locales: { code: Locale; label: string }[] = [
    { code: 'uz', label: 'UZ' },
    { code: 'uz-cyrl', label: 'ЎЗ' },
    { code: 'ru', label: 'RU' },
  ];

  return (
    <>
      <header
        className={`sticky top-0 z-40 bg-white transition-shadow duration-200 no-print ${
          scrolled
            ? 'border-b border-[#F5A623]/50 shadow-[0_8px_28px_rgba(17,18,20,0.12)]'
            : 'border-b border-[#111214]/10 shadow-[0_1px_4px_rgba(17,18,20,0.04)]'
        }`}
      >
        {/* Slim Luxury Black Announcement Bar */}
        {settings?.announcement?.enabled && (
          <div className="bg-[#0E0F12] text-white">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2 text-[12px] font-medium sm:px-6">
              <div className="flex items-center gap-2 truncate">
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-[#F5A623]" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F5A623]" />
                </span>
                <span className="truncate">{pickLocale(settings.announcement.text, locale)}</span>
              </div>
              <div className="hidden items-center gap-4 text-white/80 md:flex shrink-0">
                <a
                  href="https://yandex.uz/maps/-/CXdpmCNs"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 transition hover:text-[#F5A623]"
                >
                  <MapPin className="h-3 w-3 text-[#F5A623]" />
                  Termiz · Unbox
                </a>
                <a
                  href={`tel:${settings.contact.phone.replace(/\s+/g, '')}`}
                  className="inline-flex items-center gap-1 font-semibold transition hover:text-[#F5A623]"
                >
                  <Phone className="h-3 w-3 text-[#F5A623]" />
                  {settings.contact.phone}
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Main Navigation Row */}
        <div className="mx-auto flex max-w-7xl items-center gap-2.5 px-4 py-2.5 sm:gap-4 sm:px-6">
          <Link
            href="/"
            onClick={() => setMegaOpen(false)}
            className="shrink-0 transition-transform duration-200 hover:scale-[1.02]"
          >
            <UnboxLogo />
          </Link>

          {/* Uzum-style Catalog Mega Menu Button */}
          <button
            type="button"
            onClick={() => setMegaOpen((o) => !o)}
            className={`inline-flex h-10 items-center gap-2 rounded-full px-3.5 text-sm font-bold transition active:scale-[0.97] sm:px-4 shrink-0 ${
              megaOpen
                ? 'bg-[#F5A623] text-[#111214] shadow-[0_6px_18px_rgba(245,166,35,0.35)]'
                : 'bg-[#111214] text-white hover:bg-[#23252A]'
            }`}
          >
            {megaOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <LayoutGrid className="h-4 w-4 text-[#F5A623]" />
            )}
            <span className="hidden sm:inline">{t(locale, 'catalog')}</span>
          </button>

          {/* Pill Search */}
          <div className="relative flex-1">
            <form onSubmit={onSearch} className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => {
                  setFocused(true);
                  setMegaOpen(false);
                }}
                onBlur={() => window.setTimeout(() => setFocused(false), 180)}
                placeholder={t(locale, 'searchPlaceholder')}
                className="h-10 w-full rounded-full border border-[#E4E4E9] bg-[#F5F5F7] pl-11 pr-4 text-sm text-[#111214] placeholder:text-[#71717A] transition-all focus:border-[#F5A623] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#F5A623]/15"
              />
            </form>

            {focused && query.trim().length >= 2 && suggestions && (
              <div className="animate-hero-up absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-[#E4E4E9] bg-white shadow-pop">
                {suggestions.length === 0 ? (
                  <div className="px-4 py-6 text-center text-sm text-[#6B7280]">
                    Natija topilmadi
                  </div>
                ) : (
                  <div className="divide-y divide-[#F4F4F6]">
                    {suggestions.slice(0, 5).map((p) => {
                      const minPrice = Math.min(...p.variants.map((v) => v.price));
                      return (
                        <Link
                          key={p.id}
                          href={`/product/${p.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group flex items-center gap-3 px-4 py-2.5 transition hover:bg-[#FFF9ED]"
                        >
                          <img
                            src={p.images[0] || '/images/iphone-16-pro.jpg'}
                            alt={pickLocale(p.name, locale)}
                            className="h-11 w-11 rounded-xl bg-[#F4F4F6] object-cover"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-[#111214] group-hover:text-[#B47200]">
                              {pickLocale(p.name, locale)}
                            </p>
                            <p className="truncate text-xs text-[#6B7280]">
                              {pickLocale(p.shortDescription, locale)}
                            </p>
                          </div>
                          <span className="text-sm font-bold text-[#111214] tabular shrink-0">
                            {formatUZS(minPrice)}
                          </span>
                          <ArrowUpRight className="h-4 w-4 text-[#A1A1AA] group-hover:text-[#111214]" />
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Controls (NO Admin button — replaced with Contact Form trigger!) */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden items-center rounded-full border border-[#E4E4E9] bg-[#F5F5F7] p-0.5 sm:flex">
              {locales.map((l) => (
                <button
                  key={l.code}
                  onClick={() => setLocale(l.code)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
                    locale === l.code
                      ? 'bg-[#111214] text-[#F5A623] shadow-sm'
                      : 'text-[#71717A] hover:text-[#111214]'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <Link
              href="/orders"
              title={t(locale, 'trackOrder')}
              className="hidden h-10 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-[#3F3F46] transition hover:bg-[#F5F5F7] lg:inline-flex"
            >
              <PackageSearch className="h-4 w-4" />
              <span>{t(locale, 'trackOrder')}</span>
            </Link>

            <button
              type="button"
              onClick={() => setWishlistDrawerOpen(true)}
              aria-label="Sevimlilar"
              className="relative hidden h-10 w-10 items-center justify-center rounded-full border border-[#E4E4E9] bg-white text-[#111214] transition hover:border-[#EF4444] hover:bg-[#FEF2F2] sm:inline-flex"
            >
              <Heart className={`h-[18px] w-[18px] ${wishCount > 0 ? 'fill-[#EF4444] text-[#EF4444]' : ''}`} />
              {wishCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#EF4444] px-1 text-[10px] font-bold text-white tabular">
                  {wishCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setContactModalOpen(true)}
              className="hidden h-10 items-center gap-2 rounded-full border border-[#F5A623] bg-[#FFF8E8] px-4 text-sm font-bold text-[#111214] transition hover:bg-[#F5A623] active:scale-[0.97] sm:inline-flex"
            >
              <PhoneCall className="animate-phone-ring h-4 w-4 text-[#C97D00]" />
              <span>Bog‘lanish</span>
            </button>

            <button
              type="button"
              onClick={() => setCartDrawerOpen(true)}
              className="group relative inline-flex h-10 items-center gap-2 rounded-full bg-[#111214] px-3.5 text-sm font-semibold text-white transition hover:bg-[#F5A623] hover:text-[#111214] active:scale-[0.97]"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">{t(locale, 'cart')}</span>
              {cartCount > 0 && (
                <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#F5A623] px-1.5 text-[11px] font-extrabold text-[#111214] group-hover:bg-[#111214] group-hover:text-[#F5A623] tabular">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Category Quick Strip — crisp readable size + custom SVG icons */}
        {categories.length > 0 && (
          <div className="border-t border-[#ECECEE] bg-white">
            <div className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-4 py-2 sm:px-6 no-scrollbar">
              <Link
                href="/catalog"
                onClick={() => setMegaOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13.5px] font-bold text-[#111214] transition hover:bg-[#FFF7E6] whitespace-nowrap"
              >
                <CategoryMiniIcon slug="all" className="h-[15px] w-[15px] text-[#DD8E0E]" />
                <span>{t(locale, 'allProducts')}</span>
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/catalog?category=${cat.slug}`}
                  onClick={() => setMegaOpen(false)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13.5px] font-semibold text-[#1E2025] transition hover:bg-[#FFF7E6] hover:text-[#111214] whitespace-nowrap"
                >
                  <CategoryMiniIcon slug={cat.slug} className="h-[15px] w-[15px] text-[#52525B]" />
                  <span>{pickLocale(cat.name, locale)}</span>
                </Link>
              ))}
              <Link
                href="/catalog?condition=OPEN_BOX"
                onClick={() => setMegaOpen(false)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13.5px] font-semibold text-[#1E2025] transition hover:bg-[#FFF7E6] whitespace-nowrap"
              >
                <CategoryMiniIcon slug="open-box" className="h-[15px] w-[15px] text-[#52525B]" />
                <span>Open-box</span>
              </Link>
              <Link
                href="/catalog?hotDeal=true"
                onClick={() => setMegaOpen(false)}
                className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[#F5A623] px-3.5 py-1.5 text-[13.5px] font-extrabold text-[#111214] transition hover:bg-[#E09112] whitespace-nowrap"
              >
                <CategoryMiniIcon slug="hot" className="h-[15px] w-[15px]" />
                <span>{t(locale, 'hotDeals')}</span>
              </Link>
            </div>
          </div>
        )}
        {/* Subtle bottom brand accent line */}
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-[#F5A623]/65 to-transparent" />
      </header>

      {/* UZUM-STYLE CATALOG MEGA MENU */}
      {megaOpen && (
        <div className="fixed inset-0 z-30 no-print">
          <div
            className="fixed inset-0 bg-[#0E0F12]/55 backdrop-blur-[2px]"
            onClick={() => setMegaOpen(false)}
          />
          <div className="animate-hero-up relative z-10 mx-auto max-w-7xl px-4 pt-2 sm:px-6">
            <div className="mt-[108px] grid max-h-[75vh] overflow-hidden rounded-[28px] border border-[#111214]/10 bg-white shadow-2xl md:grid-cols-12">
              {/* Left Categories List */}
              <div className="overflow-y-auto border-b border-[#ECECEE] bg-[#FAFAFB] p-3 md:col-span-4 md:border-b-0 md:border-r lg:col-span-3">
                <p className="px-3 pb-2 pt-1 text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
                  Kategoriyalar
                </p>
                <div className="space-y-1">
                  {categories.map((cat) => {
                    const Icon = CAT_ICONS[cat.icon] || Smartphone;
                    const active = activeCategory?.id === cat.id;
                    return (
                      <Link
                        key={cat.id}
                        href={`/catalog?category=${cat.slug}`}
                        onMouseEnter={() => setActiveCatId(cat.id)}
                        onClick={() => setMegaOpen(false)}
                        className={`flex items-center justify-between rounded-2xl px-3 py-2.5 text-sm font-semibold transition ${
                          active
                            ? 'bg-[#111214] text-white shadow-sm'
                            : 'text-[#272A30] hover:bg-white'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <span
                            className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                              active ? 'bg-[#F5A623] text-[#111214]' : 'bg-white text-[#111214] border border-[#EAEAEF]'
                            }`}
                          >
                            <Icon className="h-4 w-4" />
                          </span>
                          <span>{pickLocale(cat.name, locale)}</span>
                        </span>
                        <ChevronRight className={`h-4 w-4 ${active ? 'text-[#F5A623]' : 'text-[#A1A1AA]'}`} />
                      </Link>
                    );
                  })}
                </div>

                <div className="mt-3 border-t border-[#ECECEE] pt-3 px-2 space-y-1">
                  <Link
                    href="/catalog?hotDeal=true"
                    onClick={() => setMegaOpen(false)}
                    className="flex items-center justify-between rounded-xl bg-[#FFF7E6] px-3 py-2 text-xs font-bold text-[#9A5B00] hover:bg-[#F5A623] hover:text-[#111214]"
                  >
                    <span>Qaynoq chegirmalar</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setMegaOpen(false);
                      setContactModalOpen(true, 'Mahsulot tanlash bo‘yicha maslahat');
                    }}
                    className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[#3F3F46] hover:bg-white"
                  >
                    <span>Maslahat olish (Bog‘lanish)</span>
                    <PhoneCall className="h-3.5 w-3.5 text-[#DD8E0E]" />
                  </button>
                </div>
              </div>

              {/* Right Category Details & Featured Items */}
              <div className="hidden overflow-y-auto p-6 md:col-span-8 md:block lg:col-span-9">
                {activeCategory && (
                  <>
                    <div className="flex items-center justify-between border-b border-[#ECECEE] pb-4">
                      <div>
                        <h3 className="text-2xl font-extrabold tracking-tight text-[#111214]">
                          {pickLocale(activeCategory.name, locale)}
                        </h3>
                        {activeCategory.description && (
                          <p className="mt-0.5 text-xs text-[#6B7280]">
                            {pickLocale(activeCategory.description, locale)}
                          </p>
                        )}
                      </div>
                      <Link
                        href={`/catalog?category=${activeCategory.slug}`}
                        onClick={() => setMegaOpen(false)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#F5A623] px-4 py-2 text-xs font-extrabold text-[#111214] hover:bg-[#E09112]"
                      >
                        Barchasini ko‘rish <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>

                    {/* Brands & Conditions Quick Filter */}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {(categoryBrands.length > 0 ? categoryBrands : brands.slice(0, 5)).map((b) => (
                        <Link
                          key={b.id}
                          href={`/catalog?category=${activeCategory.slug}&brand=${b.slug}`}
                          onClick={() => setMegaOpen(false)}
                          className="rounded-full border border-[#E4E4E9] bg-[#FBFBFC] px-3.5 py-1.5 text-xs font-bold text-[#111214] transition hover:border-[#F5A623] hover:bg-[#FFF7E6]"
                        >
                          {b.name}
                        </Link>
                      ))}
                      <span className="mx-1 text-[#D4D4D8]">|</span>
                      {(['NEW', 'OPEN_BOX', 'USED'] as const).map((cond) => (
                        <Link
                          key={cond}
                          href={`/catalog?category=${activeCategory.slug}&condition=${cond}`}
                          onClick={() => setMegaOpen(false)}
                          className="rounded-full bg-[#111214]/5 px-3 py-1.5 text-xs font-semibold text-[#3F3F46] hover:bg-[#111214] hover:text-[#F5A623]"
                        >
                          {cond === 'NEW' ? 'Yangi' : cond === 'OPEN_BOX' ? 'Open-box' : 'B/U'}
                        </Link>
                      ))}
                    </div>

                    {/* Category Products Preview */}
                    <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-3">
                      {(categoryProducts.length > 0 ? categoryProducts : allProducts)
                        .slice(0, 6)
                        .map((p) => {
                          const minPrice = Math.min(...p.variants.map((v) => v.price));
                          return (
                            <Link
                              key={p.id}
                              href={`/product/${p.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setMegaOpen(false)}
                              className="group flex items-center gap-3 rounded-2xl border border-[#EAEAEF] bg-white p-2.5 transition hover:border-[#F5A623] hover:shadow-card"
                            >
                              <img
                                src={p.images[0] || '/images/iphone-16-pro.jpg'}
                                alt={pickLocale(p.name, locale)}
                                className="h-14 w-14 shrink-0 rounded-xl bg-[#F5F5F7] object-cover transition group-hover:scale-105"
                              />
                              <div className="min-w-0">
                                <p className="truncate text-xs font-bold text-[#111214] group-hover:text-[#B47200]">
                                  {pickLocale(p.name, locale)}
                                </p>
                                <p className="mt-0.5 text-xs font-extrabold text-[#111214] tabular">
                                  {formatUZS(minPrice)}
                                </p>
                              </div>
                            </Link>
                          );
                        })}
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
