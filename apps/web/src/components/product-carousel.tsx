'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import * as React from 'react';
import { InstallmentPlan, Locale, Product } from '@unbox/types';
import { ProductCard } from './product-card';

export function ProductCarousel({
  products,
  locale,
  installmentPlan,
}: {
  products: Product[];
  locale: Locale;
  installmentPlan?: InstallmentPlan;
}) {
  const scrollerRef = React.useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(true);

  const updateArrows = React.useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 8);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 8);
  }, []);

  React.useEffect(() => {
    updateArrows();
    window.addEventListener('resize', updateArrows);
    return () => window.removeEventListener('resize', updateArrows);
  }, [products, updateArrows]);

  const scroll = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(280, el.clientWidth * 0.78);
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  return (
    <div className="relative">
      {/* Navigation Arrows */}
      <button
        type="button"
        onClick={() => scroll(-1)}
        disabled={!canPrev}
        aria-label="Oldingi"
        className="absolute -left-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#111214]/15 bg-[#111214] text-[#F5A623] shadow-lg transition hover:scale-105 hover:bg-[#F5A623] hover:text-[#111214] disabled:pointer-events-none disabled:opacity-0 md:flex"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <div
        ref={scrollerRef}
        onScroll={updateArrows}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 pt-1 scroll-smooth no-scrollbar"
      >
        {products.map((p) => (
          <div
            key={p.id}
            className="w-[78vw] shrink-0 snap-start sm:w-[46%] lg:w-[calc(25%-12px)]"
          >
            <ProductCard product={p} locale={locale} installmentPlan={installmentPlan} />
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scroll(1)}
        disabled={!canNext}
        aria-label="Keyingi"
        className="absolute -right-3 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#111214]/15 bg-[#111214] text-[#F5A623] shadow-lg transition hover:scale-105 hover:bg-[#F5A623] hover:text-[#111214] disabled:pointer-events-none disabled:opacity-0 md:flex"
      >
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
