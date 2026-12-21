'use client';

import { useQuery } from '@tanstack/react-query';
import { Button } from '@unbox/ui';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Cable,
  Calculator,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Flame,
  Headphones,
  Laptop,
  LayoutGrid,
  MapPin,
  Percent,
  PhoneCall,
  RefreshCcw,
  Send,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tablet,
  Truck,
  Wallet,
  Watch,
} from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import {
  Product,
  calculateInstallmentMonthly,
  formatUZS,
  pickLocale,
} from '@unbox/types';
import { BrandsCarousel } from '@/components/brand-logos';
import { HeroCarousel } from '@/components/hero-carousel';
import { ProductCarousel } from '@/components/product-carousel';
import { Reveal } from '@/components/reveal';
import { StoreShell, useBootstrap } from '@/components/store-shell';
import { apiFetch, t } from '@/lib/api';
import { useAppStore } from '@/lib/store';

const CAT_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  Smartphone,
  Laptop,
  Watch,
  Headphones,
  Tablet,
  Cable,
};

function FlashCountdown() {
  const [secs, setSecs] = React.useState(5 * 3600 + 42 * 60 + 18);

  React.useEffect(() => {
    const id = window.setInterval(() => {
      setSecs((prev) => (prev > 0 ? prev - 1 : 6 * 3600));
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const h = String(Math.floor(secs / 3600)).padStart(2, '0');
  const m = String(Math.floor((secs % 3600) / 60)).padStart(2, '0');
  const s = String(secs % 60).padStart(2, '0');

  return (
    <div className="inline-flex items-center gap-1.5 font-mono text-sm font-extrabold tabular">
      <span className="rounded-lg bg-[#F5A623] px-2.5 py-1 text-[#0E0F12]">{h}</span>
      <span className="text-[#F5A623]">:</span>
      <span className="rounded-lg bg-[#F5A623] px-2.5 py-1 text-[#0E0F12]">{m}</span>
      <span className="text-[#F5A623]">:</span>
      <span className="rounded-lg bg-[#F5A623] px-2.5 py-1 text-[#0E0F12]">{s}</span>
    </div>
  );
}

function InlineContactForm() {
  const showToast = useAppStore((s) => s.showToast);
  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState('+998');
  const [message, setMessage] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [done, setDone] = React.useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiFetch('/inquiries', {
        method: 'POST',
        body: JSON.stringify({
          name,
          phone,
          topic: 'Bosh sahifa aloqa formasi',
          message,
        }),
      });
      setDone(true);
      setName('');
      setPhone('+998');
      setMessage('');
      showToast('So‘rovingiz qabul qilindi! Tez orada bog‘lanamiz.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Xatolik', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="flex flex-col items-center justify-center rounded-3xl border border-[#F5A623]/40 bg-[#FFF9ED] p-8 text-center">
        <CheckCircle2 className="h-10 w-10 text-[#DD8E0E]" />
        <h3 className="mt-3 text-lg font-extrabold text-[#111214]">
          Rahmat! Siz bilan tez orada bog‘lanamiz
        </h3>
        <p className="mt-1 text-xs text-[#52525B]">Unbox menejeri 10 daqiqa ichida qo‘ng‘iroq qiladi.</p>
        <Button variant="outline" size="sm" className="mt-4" onClick={() => setDone(false)}>
          Yana so‘rov yuborish
        </Button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="relative overflow-hidden rounded-3xl bg-[#0E0F12] p-6 text-white sm:p-8"
    >
      <div
        className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full blur-3xl"
        style={{ background: 'rgba(245,166,35,0.28)' }}
      />
      <div className="relative z-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5A623]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F5A623]">
          <PhoneCall className="h-3.5 w-3.5" /> Aloqa
        </span>
        <h3 className="mt-3 text-2xl font-extrabold tracking-tight">
          Savolingiz bormi? Biz bog‘lanamiz
        </h3>
        <p className="mt-1.5 text-sm text-white/70">
          Raqamingizni qoldiring — narx, nasiya yoki mavjud ranglar bo‘yicha darhol ma‘lumot beramiz.
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ismingiz *"
            className="h-11 rounded-xl border border-white/15 bg-white/10 px-4 text-sm text-white placeholder:text-white/50 focus:border-[#F5A623] focus:outline-none"
          />
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+998901234567 *"
            className="h-11 rounded-xl border border-white/15 bg-white/10 px-4 font-mono text-sm text-white placeholder:text-white/50 focus:border-[#F5A623] focus:outline-none"
          />
        </div>
        <textarea
          rows={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Qaysi model yoki savol sizni qiziqtirmoqda? (ixtiyoriy)"
          className="mt-3 w-full resize-none rounded-xl border border-white/15 bg-white/10 p-3.5 text-sm text-white placeholder:text-white/50 focus:border-[#F5A623] focus:outline-none"
        />
        <Button type="submit" variant="accent" size="lg" disabled={loading} className="mt-4 w-full sm:w-auto">
          <Send className="h-4 w-4" />
          {loading ? 'Yuborilmoqda...' : 'Qo‘ng‘iroq kutaman'}
        </Button>
      </div>
    </form>
  );
}

function HomeContent() {
  const locale = useAppStore((s) => s.locale);
  const { data: bootstrap } = useBootstrap();
  const { data: products = [], isLoading } = useQuery({
    queryKey: ['products', 'home'],
    queryFn: () => apiFetch<Product[]>('/catalog/products'),
  });

  const [calcPrice, setCalcPrice] = React.useState(15890000);
  const plans = bootstrap?.installmentPlans || [];
  const [selectedPlanId, setSelectedPlanId] = React.useState<string>('');

  React.useEffect(() => {
    if (!selectedPlanId && plans.length > 0) {
      const twelve = plans.find((p) => p.months === 12) || plans[0];
      setSelectedPlanId(twelve.id);
    }
  }, [plans, selectedPlanId]);

  const activePlan = plans.find((p) => p.id === selectedPlanId) || plans[0];
  const calcResult = activePlan
    ? calculateInstallmentMonthly(
        calcPrice,
        activePlan.months,
        activePlan.markupPercent,
        activePlan.downPaymentPercent,
      )
    : null;

  const heroBanners = (bootstrap?.banners || []).filter((b) => b.placement === 'HERO');
  const promoBanner = bootstrap?.banners.find((b) => b.placement === 'PROMO');
  const hotDeals = products.filter((p) => p.isHotDeal);
  const featured = products.filter((p) => p.isFeatured);
  const settings = bootstrap?.settings;
  const default12Plan = plans.find((p) => p.months === 12) || plans[0];
  const lat = settings?.contact.lat ?? 37.235195;
  const lng = settings?.contact.lng ?? 67.280552;

  return (
    <div className="mx-auto max-w-7xl px-4 pb-12 pt-5 sm:px-6">
      {/* HERO PROMO CAROUSEL + TWO FEATURED DEALS */}
      <section className="grid gap-4 lg:grid-cols-12">
        <HeroCarousel banners={heroBanners} locale={locale} />

        {/* Right Side Highlight Cards (fixed matching height with carousel!) */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-4 lg:grid-cols-1 lg:h-[452px]">
          <Link
            href="/product/iphone-16-pro-max"
            target="_blank"
            rel="noopener noreferrer"
            className="group shine-card relative flex min-h-[218px] flex-col justify-between overflow-hidden rounded-3xl bg-[#0E0F12] p-5 shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-pop lg:min-h-0 lg:flex-1"
          >
            <img
              src="/images/iphone-16-pro.jpg"
              alt="iPhone 16 Pro Max"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F12]/90 via-[#0E0F12]/25 to-transparent" />
            <div className="relative z-10 flex items-center justify-between">
              <span className="rounded-md bg-[#F5A623] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#111214]">
                Top Flagman
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-[#111214] transition group-hover:bg-[#F5A623]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
            <div className="relative z-10">
              <h3 className="text-xl font-extrabold text-white">iPhone 16 Pro Max</h3>
              <p className="mt-0.5 text-sm font-bold text-[#F5A623] tabular">15 890 000 so‘m dan</p>
            </div>
          </Link>

          <Link
            href="/product/macbook-air-15-m3"
            target="_blank"
            rel="noopener noreferrer"
            className="group shine-card relative flex min-h-[218px] flex-col justify-between overflow-hidden rounded-3xl bg-[#0E0F12] p-5 shadow-card transition duration-300 hover:-translate-y-0.5 hover:shadow-pop lg:min-h-0 lg:flex-1"
          >
            <img
              src="/images/macbook-air-m3.jpg"
              alt="MacBook Air M3"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0E0F12]/90 via-[#0E0F12]/25 to-transparent" />
            <div className="relative z-10 flex items-center justify-between">
              <span className="rounded-md bg-[#111214]/90 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#F5A623]">
                M3 · 16 GB RAM
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/95 text-[#111214] transition group-hover:bg-[#F5A623]">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </div>
            <div className="relative z-10">
              <h3 className="text-xl font-extrabold text-white">MacBook Air 15&quot; M3</h3>
              <p className="mt-0.5 text-sm font-bold text-[#F5A623] tabular">16 490 000 so‘m dan</p>
            </div>
          </Link>
        </div>
      </section>

      {/* ROTATING BRAND LOGOS CAROUSEL (SVG logos!) */}
      {(settings?.homepage.showBrands ?? true) && bootstrap?.brands && (
        <section className="mt-7">
          <BrandsCarousel brands={bootstrap.brands} />
        </section>
      )}

      {/* QUICK SMART CHIPS — icon-led, high-contrast black/amber market shortcuts */}
      <section className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        {[
          { label: 'Barchasi', sub: 'Katalog', href: '/catalog', icon: LayoutGrid, tone: 'dark' },
          { label: 'Yangi kelgan', sub: 'Fresh 2026', href: '/catalog?sort=newest', icon: Sparkles, tone: 'light' },
          { label: 'Chegirmalar', sub: 'Aksiya %', href: '/catalog?hotDeal=true', icon: Percent, tone: 'amber' },
          { label: 'Open-box', sub: 'Arzonroq', href: '/catalog?condition=OPEN_BOX', icon: BadgeCheck, tone: 'light' },
          { label: 'Tekshirilgan', sub: 'Ideal B/U', href: '/catalog?condition=USED', icon: RefreshCcw, tone: 'light' },
          { label: '10 mln gacha', sub: 'Hamyonbop', href: '/catalog?maxPrice=10000000', icon: Wallet, tone: 'light' },
          { label: 'Gaming', sub: 'Noutbuklar', href: '/catalog?category=laptops', icon: Laptop, tone: 'light' },
        ].map((chip) => {
          const Icon = chip.icon;
          const styleClass =
            chip.tone === 'dark'
              ? 'bg-[#0E0F12] text-white border-[#0E0F12] hover:bg-[#1E2025]'
              : chip.tone === 'amber'
                ? 'bg-[#F5A623] text-[#0E0F12] border-[#E09112] hover:bg-[#E09112]'
                : 'bg-white text-[#111214] border-[#111214]/10 hover:border-[#F5A623] hover:bg-[#FFF9ED]';
          const iconBg =
            chip.tone === 'dark'
              ? 'bg-[#F5A623] text-[#0E0F12]'
              : chip.tone === 'amber'
                ? 'bg-[#0E0F12] text-[#F5A623]'
                : 'bg-[#FFF5DF] text-[#B47200] group-hover:bg-[#F5A623] group-hover:text-[#0E0F12]';
          return (
            <Link
              key={chip.label}
              href={chip.href}
              className={`group flex items-center gap-2.5 rounded-2xl border p-2.5 shadow-[0_2px_8px_rgba(17,18,20,0.04)] transition-all duration-200 hover:-translate-y-0.5 ${styleClass}`}
            >
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${iconBg}`}>
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 leading-tight">
                <span className="block truncate text-[13px] font-extrabold">{chip.label}</span>
                <span className={`block truncate text-[10px] font-medium ${chip.tone === 'dark' ? 'text-white/65' : chip.tone === 'amber' ? 'text-[#0E0F12]/70' : 'text-[#71717A]'}`}>
                  {chip.sub}
                </span>
              </span>
            </Link>
          );
        })}
      </section>

      {/* TRUST STRIP */}
      <Reveal className="mt-8">
        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { icon: Truck, title: t(locale, 'deliveryFast'), sub: `Termizda ${settings?.delivery.expressEtaMinutes || 90} daq` },
            { icon: ShieldCheck, title: t(locale, 'warranty'), sub: `${settings?.finance.defaultWarrantyMonths || 12} oygacha elektron talon` },
            { icon: BadgeCheck, title: t(locale, 'imeiVerified'), sub: 'Har bir qurilma tekshirilgan' },
            { icon: CreditCard, title: t(locale, 'tradeIn'), sub: 'Uzum, Alif, Anorbank 24 oy' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="flex items-center gap-3.5 rounded-2xl border border-[#EAEAEF] bg-white px-4 py-4 shadow-card transition hover:-translate-y-0.5 hover:border-[#F5A623]/60"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#111214] text-[#F5A623]">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-[#111214]">{item.title}</p>
                  <p className="truncate text-xs text-[#6B7280]">{item.sub}</p>
                </div>
              </div>
            );
          })}
        </section>
      </Reveal>

      {/* CATEGORIES */}
      {bootstrap?.categories && (
        <Reveal className="mt-14">
          <section>
            <div className="flex items-end justify-between">
              <h2 className="text-2xl font-extrabold tracking-[-0.025em] text-[#111214] sm:text-3xl">
                {t(locale, 'catalog')}
              </h2>
              <Link
                href="/catalog"
                className="inline-flex items-center gap-1 rounded-full border border-[#EAEAEF] bg-white px-3.5 py-1.5 text-xs font-bold text-[#111214] transition hover:border-[#F5A623] hover:bg-[#FFF7E6]"
              >
                {t(locale, 'viewAll')}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
              {bootstrap.categories.map((cat) => {
                const Icon = CAT_ICONS[cat.icon] || Smartphone;
                return (
                  <Link
                    key={cat.id}
                    href={`/catalog?category=${cat.slug}`}
                    className="group flex flex-col items-center rounded-[24px] border border-[#EAEAEF] bg-white p-4 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[#F5A623] hover:shadow-card"
                  >
                    <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-2xl bg-[#F5F5F7] transition-transform duration-300 group-hover:scale-105">
                      {cat.image ? (
                        <img src={cat.image} alt={pickLocale(cat.name, locale)} className="h-full w-full object-cover" />
                      ) : (
                        <Icon className="h-7 w-7 text-[#111214]" />
                      )}
                    </div>
                    <span className="mt-3 text-sm font-bold text-[#111214] group-hover:text-[#B47200]">
                      {pickLocale(cat.name, locale)}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        </Reveal>
      )}

      {/* DEDICATED AKSIYA / FLASH SALE SECTION (Live Countdown + API-ready for React Native!) */}
      {(products.some((p) => p.isHotDeal || p.variants.some((v) => v.compareAtPrice && v.compareAtPrice > v.price))) && (
        <Reveal className="mt-14">
          <section className="relative overflow-hidden rounded-[32px] border border-[#F5A623]/35 bg-[#0E0F12] p-5 sm:p-8 shadow-[0_20px_50px_rgba(14,15,18,0.16)]">
            <div
              className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-[90px]"
              style={{ background: 'rgba(245, 166, 35, 0.25)' }}
            />
            <div className="relative z-10 mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#F5A623] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0E0F12]">
                  <Flame className="h-3.5 w-3.5" /> Aksiya · Chegirmalar
                </span>
                <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                  Bugungi maxsus takliflar
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex flex-col items-end">
                  <span className="mb-1 text-[10px] font-bold uppercase tracking-wider text-white/60">
                    Tugashiga qoldi
                  </span>
                  <FlashCountdown />
                </div>
                <Link
                  href="/catalog?hotDeal=true"
                  className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 text-xs font-bold text-white transition hover:border-[#F5A623] hover:bg-[#F5A623] hover:text-[#0E0F12]"
                >
                  Barchasi <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
            <div className="relative z-10">
              <ProductCarousel
                products={products.filter(
                  (p) => p.isHotDeal || p.variants.some((v) => v.compareAtPrice && v.compareAtPrice > v.price),
                )}
                locale={locale}
                installmentPlan={default12Plan}
              />
            </div>
          </section>
        </Reveal>
      )}

      {/* HOT DEALS CAROUSEL */}
      {(settings?.homepage.showHotDeals ?? true) && hotDeals.length > 0 && (
        <Reveal className="mt-16">
          <section>
            <div className="flex items-end justify-between mb-5">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111214] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#F5A623]">
                  <Sparkles className="h-3 w-3" /> Unbox Deals
                </span>
                <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.025em] text-[#111214] sm:text-3xl">
                  {t(locale, 'hotDeals')}
                </h2>
              </div>
              <Link href="/catalog?hotDeal=true" className="inline-flex items-center gap-1 text-sm font-bold text-[#52525B] hover:text-[#111214]">
                {t(locale, 'viewAll')} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ProductCarousel products={hotDeals.concat(featured.filter((p) => !p.isHotDeal)).slice(0, 8)} locale={locale} installmentPlan={default12Plan} />
          </section>
        </Reveal>
      )}

      {/* PROMO SPLIT BANNER */}
      {promoBanner && (
        <Reveal className="mt-16">
          <section className="relative overflow-hidden rounded-[32px] border border-[#F5A623]/25 bg-[#0E0F12]">
            <div className="grid items-center lg:grid-cols-2">
              <div className="relative z-10 p-8 sm:p-12">
                {promoBanner.badge && (
                  <span className="inline-block rounded-full bg-[#F5A623]/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-widest text-[#F5A623]">
                    {pickLocale(promoBanner.badge, locale)}
                  </span>
                )}
                <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.03em] text-white sm:text-4xl">
                  {pickLocale(promoBanner.title, locale)}
                </h2>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-white/75 sm:text-base">
                  {pickLocale(promoBanner.subtitle, locale)}
                </p>
                <Link href={promoBanner.link} className="mt-7 inline-block">
                  <Button variant="accent" size="lg">
                    {pickLocale(promoBanner.ctaLabel, locale)} <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <div className="relative h-64 overflow-hidden lg:h-full lg:min-h-[340px]">
                <img
                  src={promoBanner.image}
                  alt={pickLocale(promoBanner.title, locale)}
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            </div>
          </section>
        </Reveal>
      )}

      {/* FEATURED PRODUCTS CAROUSEL */}
      <Reveal className="mt-16">
        <section>
          <div className="mb-5 flex items-end justify-between">
            <h2 className="text-2xl font-extrabold tracking-[-0.025em] text-[#111214] sm:text-3xl">
              {t(locale, 'featured')}
            </h2>
            <Link href="/catalog" className="inline-flex items-center gap-1 text-sm font-bold text-[#52525B] hover:text-[#111214]">
              {t(locale, 'viewAll')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {isLoading ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((i) => <div key={i} className="h-[380px] animate-pulse rounded-3xl bg-[#F4F4F6]" />)}
            </div>
          ) : (
            <ProductCarousel products={products} locale={locale} installmentPlan={default12Plan} />
          )}
        </section>
      </Reveal>

      {/* INSTALLMENT CALCULATOR */}
      {(settings?.homepage.showInstallmentSection ?? true) && activePlan && calcResult && (
        <Reveal className="mt-16">
          <section className="relative overflow-hidden rounded-[32px] border border-[#EAEAEF] bg-white p-6 shadow-card sm:p-10">
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-[90px]"
              style={{ background: 'rgba(245,166,35,0.2)' }}
            />
            <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#111214] px-3.5 py-1 text-xs font-bold text-[#F5A623]">
                  <Calculator className="h-3.5 w-3.5" /> Nasiya kalkulyatori
                </span>
                <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.03em] text-[#111214]">
                  {t(locale, 'installmentTitle')}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
                  {t(locale, 'installmentSub')}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {plans.map((plan) => (
                    <button
                      key={plan.id}
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`rounded-full border px-4 py-2 text-sm font-bold transition active:scale-95 ${
                        plan.id === activePlan.id
                          ? 'border-[#111214] bg-[#111214] text-[#F5A623]'
                          : 'border-[#E4E4E9] bg-[#F7F7F8] text-[#111214] hover:border-[#111214]'
                      }`}
                    >
                      {plan.months} oy
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-[24px] border border-[#EAEAEF] bg-[#FBFBFC] p-6 lg:col-span-7">
                <div className="flex items-center justify-between gap-4">
                  <label className="text-sm font-semibold text-[#52525B]">Mahsulot narxi</label>
                  <span className="text-xl font-extrabold text-[#111214] tabular">{formatUZS(calcPrice)}</span>
                </div>
                <input
                  type="range"
                  min={1000000}
                  max={30000000}
                  step={250000}
                  value={calcPrice}
                  onChange={(e) => setCalcPrice(Number(e.target.value))}
                  className="mt-4 h-2 w-full cursor-pointer appearance-none rounded-full bg-[#E4E4E9] accent-[#F5A623]"
                />
                <div className="mt-2 flex justify-between text-[11px] font-medium text-[#71717A] tabular">
                  <span>1 mln</span>
                  <span>15 mln</span>
                  <span>30 mln so‘m</span>
                </div>
                <div className="mt-6 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[#EAEAEF] bg-white p-4">
                    <p className="text-xs text-[#6B7280]">Provayder</p>
                    <p className="mt-1 text-base font-extrabold text-[#111214]">{activePlan.provider}</p>
                  </div>
                  <div className="rounded-2xl border border-[#EAEAEF] bg-white p-4">
                    <p className="text-xs text-[#6B7280]">Boshlang‘ich to‘lov</p>
                    <p className="mt-1 text-base font-extrabold text-[#111214] tabular">{formatUZS(calcResult.downPayment)}</p>
                  </div>
                  <div className="rounded-2xl bg-[#0E0F12] p-4 text-white shadow-amber">
                    <p className="text-xs text-white/70">Oylik ({activePlan.months} oy)</p>
                    <p className="mt-1 text-lg font-extrabold text-[#F5A623] tabular">{formatUZS(calcResult.monthly)}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </Reveal>
      )}

      {/* INLINE CONTACT FORM + TERMIZ EXACT LOCATION */}
      {(settings?.homepage.showStoreSection ?? true) && settings && (
        <Reveal className="mt-16">
          <section className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <InlineContactForm />
            </div>

            <div className="flex flex-col rounded-3xl border border-[#EAEAEF] bg-white p-6 shadow-card sm:p-8 lg:col-span-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-block rounded-full bg-[#FFF7E6] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#9A5B00]">
                    Surxondaryo · Termiz
                  </span>
                  <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-[#111214]">
                    {t(locale, 'termizStore')}
                  </h2>
                </div>
                <div className="flex gap-2">
                  <a
                    href="https://yandex.uz/maps/-/CXdpmCNs"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl bg-[#F5A623] px-3 py-1.5 text-[11px] font-extrabold text-[#111214] hover:bg-[#E09112]"
                  >
                    Yandex Maps <ExternalLink className="h-3 w-3" />
                  </a>
                  <a
                    href={`https://maps.google.com/?q=${lat},${lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl bg-[#111214] px-3 py-1.5 text-[11px] font-bold text-white hover:bg-[#272A30]"
                  >
                    Google <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#3F3F46]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#DD8E0E]" />
                  {pickLocale(settings.contact.address, locale)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#DD8E0E]" />
                  {pickLocale(settings.contact.workHours, locale)}
                </span>
              </div>

              <div className="mt-4 flex-1 overflow-hidden rounded-2xl border border-[#EAEAEF] bg-[#F5F5F7]">
                <iframe
                  title="Unbox Termiz — Yandex Maps"
                  src={`https://yandex.uz/map-widget/v1/?ll=${lng}%2C${lat}&z=17&pt=${lng}%2C${lat}%2Cpm2orgm&l=map`}
                  className="h-64 w-full border-0"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            </div>
          </section>
        </Reveal>
      )}
    </div>
  );
}

export default function HomePage() {
  return (
    <StoreShell>
      <HomeContent />
    </StoreShell>
  );
}
