import { Badge } from '@unbox/ui';
import { Check, ChevronLeft, ChevronRight, Heart, Plus, Star } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import {
  InstallmentPlan,
  Locale,
  Product,
  calculateInstallmentMonthly,
  formatUZS,
  pickLocale,
} from '@unbox/types';
import { conditionLabel, t } from '@/lib/api';
import { useAppStore, useCartStore, useWishlistStore } from '@/lib/store';

export function ProductCard({
  product,
  locale,
  installmentPlan,
}: {
  product: Product;
  locale: Locale;
  installmentPlan?: InstallmentPlan;
}) {
  const addItem = useCartStore((s) => s.addItem);
  const showToast = useAppStore((s) => s.showToast);
  const liked = useWishlistStore((s) => s.items.some((i) => i.productId === product.id));
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);

  const [selectedIdx, setSelectedIdx] = React.useState(0);
  const [imageIdx, setImageIdx] = React.useState(0);
  const [justAdded, setJustAdded] = React.useState(false);
  const [heartBump, setHeartBump] = React.useState(false);

  const variant = product.variants[selectedIdx] || product.variants[0];
  if (!variant) return null;

  const images = product.images.length > 0 ? product.images : ['/images/iphone-16-pro.jpg'];
  const currentImg = images[imageIdx % images.length];

  const hasDiscount = Boolean(variant.compareAtPrice && variant.compareAtPrice > variant.price);
  const discountPct = hasDiscount
    ? Math.round(((variant.compareAtPrice! - variant.price) / variant.compareAtPrice!) * 100)
    : 0;

  const monthly = installmentPlan
    ? calculateInstallmentMonthly(
        variant.price,
        installmentPlan.months,
        installmentPlan.markupPercent,
        installmentPlan.downPaymentPercent,
      ).monthly
    : Math.ceil((variant.price * 1.24) / 12 / 1000) * 1000;

  const variantLabel = [variant.color, variant.storage, variant.ram, conditionLabel(variant.condition, locale)]
    .filter(Boolean)
    .join(' · ');

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (variant.stock <= 0) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      variantId: variant.id,
      name: pickLocale(product.name, locale),
      variantLabel,
      sku: variant.sku,
      image: images[0],
      unitPrice: variant.price,
      quantity: 1,
      warrantyMonths: product.warrantyMonths,
    });
    setJustAdded(true);
    showToast(`${pickLocale(product.name, locale)} — ${t(locale, 'addedToCart')}`);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist({
      productId: product.id,
      slug: product.slug,
      variantId: variant.id,
      name: pickLocale(product.name, locale),
      variantLabel,
      sku: variant.sku,
      image: images[0],
      unitPrice: variant.price,
      warrantyMonths: product.warrantyMonths,
    });
    setHeartBump(true);
    window.setTimeout(() => setHeartBump(false), 380);
    showToast(
      added ? `${pickLocale(product.name, locale)} sevimlilarga qo‘shildi` : 'Sevimlilardan olib tashlandi',
      added ? 'success' : 'info',
    );
  };

  const stepImage = (e: React.MouseEvent, dir: -1 | 1) => {
    e.preventDefault();
    e.stopPropagation();
    setImageIdx((prev) => (prev + dir + images.length) % images.length);
  };

  const uniqueColors = Array.from(
    new Map(product.variants.map((v, idx) => [`${v.colorHex}-${v.color}`, { hex: v.colorHex, idx, color: v.color }])).values(),
  );

  return (
    <Link
      href={`/product/${product.slug}`}
      target="_blank"
      rel="noopener noreferrer"
      className="group shine-card flex h-full flex-col rounded-2xl border border-[#111214]/10 bg-white p-3 shadow-[0_2px_10px_rgba(17,18,20,0.04)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#F5A623] hover:shadow-[0_18px_38px_rgba(17,18,20,0.12)]"
    >
      {/* Card Image Carousel */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl bg-[#F5F5F7]">
        <img
          key={currentImg}
          src={currentImg}
          alt={pickLocale(product.name, locale)}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          loading="lazy"
        />

        {/* Top-left Badges */}
        <div className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {hasDiscount && (
            <span className="rounded-md bg-[#F5A623] px-2 py-0.5 text-[11px] font-extrabold text-[#111214] tabular">
              -{discountPct}%
            </span>
          )}
          {variant.condition !== 'NEW' && (
            <Badge tone="warning" className="bg-white/95 backdrop-blur">
              {conditionLabel(variant.condition, locale)}
            </Badge>
          )}
          {product.isNewArrival && !hasDiscount && variant.condition === 'NEW' && (
            <span className="rounded-md bg-[#111214] px-2 py-0.5 text-[10px] font-bold uppercase text-[#F5A623]">
              Yangi
            </span>
          )}
        </div>

        {/* Top-right Persistent Heart Button */}
        <button
          type="button"
          onClick={handleWishlist}
          aria-label={liked ? 'Sevimlilardan o‘chirish' : 'Sevimlilarga qo‘shish'}
          className={`absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-sm backdrop-blur transition hover:scale-105 ${
            heartBump ? 'animate-heart-pop' : ''
          }`}
        >
          <Heart
            className={`h-[18px] w-[18px] transition-colors ${
              liked ? 'fill-[#EF4444] text-[#EF4444]' : 'text-[#3F3F46] hover:text-[#EF4444]'
            }`}
          />
        </button>

        {/* Mini Carousel Arrows */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => stepImage(e, -1)}
              aria-label="Oldingi rasm"
              className="absolute left-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#111214] opacity-0 shadow-sm transition hover:bg-[#F5A623] group-hover:opacity-100"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => stepImage(e, 1)}
              aria-label="Keyingi rasm"
              className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#111214] opacity-0 shadow-sm transition hover:bg-[#F5A623] group-hover:opacity-100"
            >
              <ChevronRight className="h-4 w-4" />
            </button>

            <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1 rounded-full bg-black/45 px-2 py-1 backdrop-blur-sm">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Rasm ${i + 1}`}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setImageIdx(i);
                  }}
                  className={`h-1.5 rounded-full transition-all ${
                    i === imageIdx ? 'w-3.5 bg-[#F5A623]' : 'w-1.5 bg-white/60 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {/* Quick Add Cart Button */}
        <button
          type="button"
          onClick={handleAdd}
          disabled={variant.stock <= 0}
          aria-label={t(locale, 'addToCart')}
          className={`absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-xl shadow-md transition-all active:scale-95 ${
            justAdded
              ? 'bg-[#027A48] text-white'
              : 'bg-[#111214] text-[#F5A623] hover:bg-[#F5A623] hover:text-[#111214]'
          } disabled:opacity-40`}
        >
          {justAdded ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>

      <div className="mt-3 flex flex-1 flex-col px-0.5 pb-0.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {uniqueColors.slice(0, 4).map((c) => (
              <button
                key={`${c.hex}-${c.color}`}
                type="button"
                title={c.color}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedIdx(c.idx);
                }}
                className={`h-3.5 w-3.5 rounded-full border transition-transform ${
                  selectedIdx === c.idx
                    ? 'scale-110 border-[#111214] ring-1 ring-[#F5A623] ring-offset-1'
                    : 'border-black/15 hover:scale-110'
                }`}
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#52525B] tabular">
            <Star className="h-3 w-3 fill-[#F5A623] text-[#F5A623]" />
            {product.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="mt-2 line-clamp-2 text-[14px] font-bold leading-snug text-[#111214] transition-colors group-hover:text-[#9A5B00]">
          {pickLocale(product.name, locale)}
        </h3>

        <p className="mt-0.5 line-clamp-1 text-xs text-[#6B7280]">
          {[variant.storage, variant.ram].filter(Boolean).join(' · ') || pickLocale(product.shortDescription, locale)}
        </p>

        <div className="mt-auto pt-3">
          <div className="flex items-baseline gap-2">
            <span className="text-[16px] font-extrabold tracking-tight text-[#111214] tabular">
              {formatUZS(variant.price)}
            </span>
          </div>
          {hasDiscount && (
            <p className="text-[11px] text-[#9CA3AF] line-through tabular">
              {formatUZS(variant.compareAtPrice!)}
            </p>
          )}
          <div className="mt-2 flex items-center justify-between rounded-lg bg-[#FFF6DC] px-2.5 py-1 text-[11px]">
            <span className="font-medium text-[#7A5200]">{t(locale, 'fromMonthly')}</span>
            <span className="font-extrabold text-[#111214] tabular">{formatUZS(monthly)}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}
