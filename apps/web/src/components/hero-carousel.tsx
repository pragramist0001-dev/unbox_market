'use client';

import { Button } from '@unbox/ui';
import { ArrowRight, ChevronLeft, ChevronRight, PhoneCall } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { Banner, Locale, pickLocale } from '@unbox/types';
import { useAppStore } from '@/lib/store';

export function HeroCarousel({
  banners,
  locale,
}: {
  banners: Banner[];
  locale: Locale;
}) {
  const setContactModalOpen = useAppStore((s) => s.setContactModalOpen);
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  const slides =
    banners.length > 0
      ? banners
      : [
          {
            id: 'default-hero',
            placement: 'HERO' as const,
            badge: { uz: 'TERMIZ • UNBOX TECHNO SHOP', 'uz-cyrl': 'ТЕРМИЗ', ru: 'ТЕРМЕЗ' },
            title: {
              uz: 'Flagman texnikalar — rasmiy kafolat bilan',
              'uz-cyrl': 'Флагман техникалар',
              ru: 'Флагманская техника с гарантией',
            },
            subtitle: {
              uz: '90 daqiqada Termizda yetkazib berish yoki 24 oygacha nasiya.',
              'uz-cyrl': '90 дақиқада етказиш',
              ru: 'Доставка по Термезу за 90 минут или рассрочка до 24 мес.',
            },
            ctaLabel: { uz: 'Katalogga o‘tish', 'uz-cyrl': 'Каталог', ru: 'В каталог' },
            link: '/catalog',
            image: '/images/hero-tech.jpg',
            theme: 'dark' as const,
            sortOrder: 1,
            active: true,
          },
        ];

  const safeIdx = index % slides.length;
  const active = slides[safeIdx];

  React.useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const go = (dir: -1 | 1) => {
    setIndex((prev) => (prev + dir + slides.length) % slides.length);
  };

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="group relative h-[410px] overflow-hidden rounded-3xl bg-[#0E0F12] shadow-[0_20px_50px_rgba(14,15,18,0.18)] sm:h-[440px] lg:col-span-8 lg:h-[452px]"
    >
      {/* Absolute full-bleed background images — zero layout shift! */}
      {slides.map((sl, i) => (
        <img
          key={sl.id}
          src={sl.image || '/images/hero-tech.jpg'}
          alt={pickLocale(sl.title, locale)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
            i === safeIdx ? 'opacity-45' : 'opacity-0 pointer-events-none'
          }`}
        />
      ))}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0E0F12] via-[#0E0F12]/80 to-[#0E0F12]/25" />

      {/* Fixed-bounds overlay grid so nothing jumps when titles wrap differently */}
      <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-10">
        {/* Top row */}
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center rounded-lg bg-[#F5A623] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#0E0F12]">
            {active.badge ? pickLocale(active.badge, locale) : 'AKSIYA'}
          </span>
          {slides.length > 1 && (
            <span className="rounded-lg bg-black/50 px-2.5 py-1 font-mono text-[11px] font-bold text-white/90 backdrop-blur-sm tabular">
              0{safeIdx + 1} / 0{slides.length}
            </span>
          )}
        </div>

        {/* Fixed-height text slot */}
        <div className="max-w-xl">
          <div className="min-h-[136px] sm:min-h-[156px]">
            <h1 className="line-clamp-3 text-3xl font-extrabold leading-[1.1] tracking-[-0.03em] text-white transition-opacity duration-300 sm:text-5xl">
              {pickLocale(active.title, locale)}
            </h1>
            <p className="mt-3 line-clamp-2 max-w-md text-sm leading-relaxed text-white/80 sm:text-base">
              {pickLocale(active.subtitle, locale)}
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Link href={active.link || '/catalog'}>
              <Button variant="accent" size="lg" className="rounded-xl">
                {pickLocale(active.ctaLabel, locale)}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => setContactModalOpen(true, 'Aksiya haqida ma‘lumot')}
              className="rounded-xl border-white/25 bg-white/10 text-white hover:border-[#F5A623] hover:bg-[#F5A623]/20 hover:text-white backdrop-blur"
            >
              <PhoneCall className="h-4 w-4 text-[#F5A623]" />
              Bog‘lanish
            </Button>
          </div>
        </div>

        {/* Bottom fixed row */}
        <div className="flex items-center justify-between gap-4">
          {slides.length > 1 ? (
            <div className="flex max-w-xs flex-1 items-center gap-2">
              {slides.map((sl, i) => (
                <button
                  key={sl.id}
                  type="button"
                  aria-label={`Slayd ${i + 1}`}
                  onClick={() => setIndex(i)}
                  className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/25"
                >
                  {i === safeIdx && (
                    <span
                      key={`${safeIdx}-${paused}`}
                      className={`block h-full rounded-full bg-[#F5A623] ${
                        paused ? 'w-full' : 'animate-progress-5s'
                      }`}
                    />
                  )}
                  {i < safeIdx && (
                    <span className="block h-full w-full rounded-full bg-[#F5A623]/75" />
                  )}
                </button>
              ))}
            </div>
          ) : (
            <div />
          )}

          {slides.length > 1 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Oldingi banner"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/45 text-white backdrop-blur-sm transition hover:border-[#F5A623] hover:bg-[#F5A623] hover:text-[#0E0F12]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Keyingi banner"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/20 bg-black/45 text-white backdrop-blur-sm transition hover:border-[#F5A623] hover:bg-[#F5A623] hover:text-[#0E0F12]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
