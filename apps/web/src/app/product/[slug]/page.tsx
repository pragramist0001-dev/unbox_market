'use client';

import { useQuery } from '@tanstack/react-query';
import { Badge, Button } from '@unbox/ui';
import {
  BadgeCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import * as React from 'react';
import {
  Product,
  calculateInstallmentMonthly,
  formatUZS,
  pickLocale,
} from '@unbox/types';
import { ProductCarousel } from '@/components/product-carousel';
import { StoreShell, useBootstrap } from '@/components/store-shell';
import { apiFetch, conditionLabel, t } from '@/lib/api';
import { useAppStore, useCartStore, useWishlistStore } from '@/lib/store';

function ProductDetailContent() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const locale = useAppStore((s) => s.locale);
  const showToast = useAppStore((s) => s.showToast);
  const addItem = useCartStore((s) => s.addItem);
  const setCartDrawerOpen = useAppStore((s) => s.setCartDrawerOpen);
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);
  const wishItems = useWishlistStore((s) => s.items);

  const { data: bootstrap } = useBootstrap();
  const { data: product, isLoading, error } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => apiFetch<Product>(`/catalog/products/${slug}`),
  });
  const { data: allProducts = [] } = useQuery({
    queryKey: ['products', 'similar-pool'],
    queryFn: () => apiFetch<Product[]>('/catalog/products'),
  });

  const [selectedVariantId, setSelectedVariantId] = React.useState<string>('');
  const [selectedImage, setSelectedImage] = React.useState(0);
  const [selectedPlanId, setSelectedPlanId] = React.useState('');

  React.useEffect(() => {
    if (product?.variants.length && !selectedVariantId) {
      setSelectedVariantId(product.variants[0].id);
    }
  }, [product, selectedVariantId]);

  const plans = bootstrap?.installmentPlans || [];
  React.useEffect(() => {
    if (plans.length && !selectedPlanId) {
      setSelectedPlanId((plans.find((p) => p.months === 12) || plans[0]).id);
    }
  }, [plans, selectedPlanId]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-3xl bg-[#F4F4F5]" />
          <div className="space-y-4">
            <div className="h-8 w-2/3 animate-pulse rounded-xl bg-[#F4F4F5]" />
            <div className="h-12 w-1/3 animate-pulse rounded-xl bg-[#F4F4F5]" />
            <div className="h-48 animate-pulse rounded-2xl bg-[#F4F4F5]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#121316]">Mahsulot topilmadi</h1>
        <Link href="/catalog" className="mt-5 inline-block">
          <Button variant="primary">Katalogga qaytish</Button>
        </Link>
      </div>
    );
  }

  const variant = product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const hasDiscount = Boolean(variant.compareAtPrice && variant.compareAtPrice > variant.price);
  const activePlan = plans.find((p) => p.id === selectedPlanId) || plans[0];
  const calc = activePlan
    ? calculateInstallmentMonthly(
        variant.price,
        activePlan.months,
        activePlan.markupPercent,
        activePlan.downPaymentPercent,
      )
    : null;

  const pushToCart = (openCheckout = false) => {
    if (variant.stock <= 0) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      variantId: variant.id,
      name: pickLocale(product.name, locale),
      variantLabel: [variant.color, variant.storage, variant.ram, conditionLabel(variant.condition, locale)]
        .filter(Boolean)
        .join(' · '),
      sku: variant.sku,
      image: product.images[0] || '/images/iphone-16-pro.jpg',
      unitPrice: variant.price,
      quantity: 1,
      warrantyMonths: product.warrantyMonths,
    });
    if (openCheckout) {
      router.push('/checkout');
    } else {
      showToast(t(locale, 'addedToCart'));
      setCartDrawerOpen(true);
    }
  };

  const images = product.images.length > 0 ? product.images : ['/images/iphone-16-pro.jpg'];
  const safeImgIdx = selectedImage % images.length;
  const stepImg = (dir: -1 | 1) => setSelectedImage((prev) => (prev + dir + images.length) % images.length);
  const similarProducts = allProducts
    .filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const aScore = (a.categoryId === product.categoryId ? 2 : 0) + (a.brandId === product.brandId ? 1 : 0);
      const bScore = (b.categoryId === product.categoryId ? 2 : 0) + (b.brandId === product.brandId ? 1 : 0);
      return bScore - aScore;
    })
    .slice(0, 8);
  const default12Plan = plans.find((p) => p.months === 12) || plans[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs font-medium text-[#71717A]">
        <Link href="/" className="hover:text-[#121316]">Bosh sahifa</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/catalog" className="hover:text-[#121316]">{t(locale, 'catalog')}</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate text-[#121316]">{pickLocale(product.name, locale)}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        {/* Gallery Carousel */}
        <div className="lg:col-span-6">
          <div className="group relative aspect-square overflow-hidden rounded-3xl border border-[#111214]/10 bg-white shadow-card">
            {images.map((img, i) => (
              <img
                key={img + i}
                src={img}
                alt={pickLocale(product.name, locale)}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
                  i === safeImgIdx ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              />
            ))}

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => stepImg(-1)}
                  aria-label="Oldingi rasm"
                  className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#111214]/85 text-[#F5A623] shadow-lg transition hover:scale-105 hover:bg-[#F5A623] hover:text-[#111214]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => stepImg(1)}
                  aria-label="Keyingi rasm"
                  className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#111214]/85 text-[#F5A623] shadow-lg transition hover:scale-105 hover:bg-[#F5A623] hover:text-[#111214]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <span className="absolute right-3 top-3 z-10 rounded-lg bg-black/55 px-2.5 py-1 font-mono text-[11px] font-bold text-white backdrop-blur-sm tabular">
                  {safeImgIdx + 1} / {images.length}
                </span>
                <div className="absolute bottom-3 left-1/2 z-10 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1.5 backdrop-blur-sm">
                  {images.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedImage(i)}
                      aria-label={`Rasm ${i + 1}`}
                      className={`h-1.5 rounded-full transition-all ${
                        i === safeImgIdx ? 'w-5 bg-[#F5A623]' : 'w-1.5 bg-white/60 hover:bg-white'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="mt-3 flex gap-3 overflow-x-auto pb-1 no-scrollbar">
              {images.map((img, i) => (
                <button
                  key={img + i}
                  type="button"
                  onClick={() => setSelectedImage(i)}
                  className={`h-20 w-20 shrink-0 overflow-hidden rounded-2xl border-2 bg-white transition ${
                    safeImgIdx === i ? 'border-[#F5A623] ring-2 ring-[#F5A623]/30' : 'border-[#EAEAEF] opacity-75 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Buy Box */}
        <div className="lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={variant.stock > 0 ? 'success' : 'danger'}>
              {variant.stock > 0 ? `${t(locale, 'inStock')} · ${variant.stock} dona` : t(locale, 'outOfStock')}
            </Badge>
            <Badge tone="neutral">SKU: {variant.sku}</Badge>
            <span className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[#52525B] tabular">
              <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
              {product.rating.toFixed(1)} ({product.reviewCount})
            </span>
          </div>

          <h1 className="mt-3 text-3xl font-extrabold tracking-[-0.03em] text-[#121316] sm:text-4xl">
            {pickLocale(product.name, locale)}
          </h1>
          <p className="mt-2 text-sm text-[#52525B]">{pickLocale(product.shortDescription, locale)}</p>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-extrabold tracking-tight text-[#121316] tabular">
              {formatUZS(variant.price)}
            </span>
            {hasDiscount && (
              <span className="text-lg text-[#9CA3AF] line-through tabular">
                {formatUZS(variant.compareAtPrice!)}
              </span>
            )}
          </div>

          {/* Variants Selector */}
          <div className="mt-6">
            <p className="text-xs font-bold uppercase tracking-wider text-[#71717A]">
              Variantni tanlang (rang / xotira / holat)
            </p>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
              {product.variants.map((v) => {
                const active = v.id === variant.id;
                return (
                  <button
                    key={v.id}
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                      active
                        ? 'border-[#121316] bg-[#FAFAFA] ring-1 ring-[#121316]'
                        : 'border-[#E4E4E7] bg-white hover:border-[#A1A1AA]'
                    }`}
                  >
                    <span
                      className="h-6 w-6 shrink-0 rounded-full border border-black/15"
                      style={{ backgroundColor: v.colorHex }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-bold text-[#121316]">{v.color}</p>
                      <p className="truncate text-xs text-[#6B7280]">
                        {[v.storage, v.ram, conditionLabel(v.condition, locale)].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-[#121316] tabular shrink-0">
                      {(v.price / 1_000_000).toFixed(2)}m
                    </span>
                  </button>
                );
              })}
            </div>
            {variant.conditionNote && (
              <p className="mt-2.5 rounded-xl bg-[#FFFAEB] px-3.5 py-2 text-xs font-medium text-[#B54708]">
                Holat eslatmasi: {variant.conditionNote}
              </p>
            )}
          </div>

          {/* Installment Calculator Inline */}
          {activePlan && calc && (
            <div className="mt-6 rounded-2xl border border-[#E4E4E7] bg-[#F4F4F5] p-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#121316]">
                  <CreditCard className="h-4 w-4 text-[#F5A623]" />
                  Muddatli to‘lov ({activePlan.provider})
                </span>
                <span className="text-base font-extrabold text-[#F5A623] tabular">
                  {formatUZS(calc.monthly)} / oy
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {plans.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setSelectedPlanId(p.id)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      p.id === activePlan.id
                        ? 'bg-[#121316] text-white'
                        : 'bg-white text-[#3F3F46] hover:bg-[#E4E4E7]'
                    }`}
                  >
                    {p.months} oy
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[11px] text-[#6B7280] tabular">
                Boshlang‘ich: {formatUZS(calc.downPayment)} · Jami: {formatUZS(calc.total)}
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              variant="primary"
              size="lg"
              disabled={variant.stock <= 0}
              onClick={() => pushToCart(false)}
              className="flex-1 min-w-[160px]"
            >
              <ShoppingBag className="h-4 w-4" />
              {t(locale, 'addToCart')}
            </Button>
            <Button
              variant="accent"
              size="lg"
              disabled={variant.stock <= 0}
              onClick={() => pushToCart(true)}
              className="flex-1 min-w-[150px]"
            >
              {t(locale, 'buyNow')}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              aria-label="Sevimlilar"
              onClick={() => {
                const added = toggleWishlist({
                  productId: product.id,
                  slug: product.slug,
                  variantId: variant.id,
                  name: pickLocale(product.name, locale),
                  variantLabel: [variant.color, variant.storage, variant.ram].filter(Boolean).join(' · '),
                  sku: variant.sku,
                  image: product.images[0] || '/images/iphone-16-pro.jpg',
                  unitPrice: variant.price,
                  warrantyMonths: product.warrantyMonths,
                });
                showToast(added ? 'Sevimlilarga qo‘shildi' : 'Sevimlilardan olib tashlandi', added ? 'success' : 'info');
              }}
              className="px-4"
            >
              <Heart
                className={`h-5 w-5 ${
                  wishItems.some((i) => i.productId === product.id)
                    ? 'fill-[#EF4444] text-[#EF4444]'
                    : 'text-[#111214]'
                }`}
              />
            </Button>
          </div>

          {/* Trust Row */}
          <div className="mt-6 grid grid-cols-3 gap-2 text-center text-[11px] font-medium text-[#52525B]">
            <div className="rounded-xl border border-[#ECECEE] p-3">
              <Truck className="mx-auto h-4 w-4 text-[#F5A623]" />
              <p className="mt-1">Termizda 90 daq</p>
            </div>
            <div className="rounded-xl border border-[#ECECEE] p-3">
              <ShieldCheck className="mx-auto h-4 w-4 text-[#F5A623]" />
              <p className="mt-1">{product.warrantyMonths} oy kafolat</p>
            </div>
            <div className="rounded-xl border border-[#ECECEE] p-3">
              <BadgeCheck className="mx-auto h-4 w-4 text-[#F5A623]" />
              <p className="mt-1">IMEI kafolati</p>
            </div>
          </div>
        </div>
      </div>

      {/* Description & Specs */}
      <div className="mt-14 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 className="text-xl font-extrabold text-[#121316]">Tavsif</h2>
          <p className="mt-3 text-sm leading-7 text-[#3F3F46]">
            {pickLocale(product.description, locale)}
          </p>
          <ul className="mt-5 space-y-2 text-sm text-[#3F3F46]">
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#027A48]" /> Original zavod qadoqlanishi va aksessuarlari
            </li>
            <li className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#027A48]" /> Elektron kafolat taloni va IMEI biriktirish
            </li>
          </ul>
        </div>
        <div className="lg:col-span-6">
          <h2 className="text-xl font-extrabold text-[#121316]">Texnik xususiyatlar</h2>
          <div className="mt-3 overflow-hidden rounded-2xl border border-[#ECECEE]">
            <table className="w-full text-sm">
              <tbody className="divide-y divide-[#ECECEE]">
                {product.specs.map((spec, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-[#FAFAFA]' : 'bg-white'}>
                    <td className="w-2/5 px-4 py-3 font-medium text-[#6B7280]">
                      {pickLocale(spec.label, locale)}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#121316]">{spec.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Similar Products Carousel (Uzum Market style) */}
      {similarProducts.length > 0 && (
        <section className="mt-16 border-t border-[#111214]/10 pt-10">
          <div className="mb-5 flex items-end justify-between">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-[#9A5B00]">
                Tavsiya
              </span>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-[#111214]">
                Shunga o‘xshash mahsulotlar
              </h2>
            </div>
            <Link href="/catalog" className="text-sm font-bold text-[#111214] hover:text-[#DD8E0E]">
              Barchasi →
            </Link>
          </div>
          <ProductCarousel
            products={similarProducts}
            locale={locale}
            installmentPlan={default12Plan}
          />
        </section>
      )}
    </div>
  );
}

export default function ProductPage() {
  return (
    <StoreShell>
      <ProductDetailContent />
    </StoreShell>
  );
}
