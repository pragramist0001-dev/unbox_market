'use client';

import Link from 'next/link';
import * as React from 'react';
import { Brand } from '@unbox/types';

function BrandMark({ slug, name }: { slug: string; name: string }) {
  switch (slug.toLowerCase()) {
    case 'apple':
      return (
        <span className="inline-flex items-center gap-2.5">
          <svg viewBox="0 0 24 24" className="h-6 w-6 fill-current">
            <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.96 6.32c.68-.83 1.14-1.98 1.01-3.14-.98.04-2.17.65-2.87 1.48-.63.73-1.18 1.9-1.03 3.04 1.09.08 2.21-.55 2.89-1.38z" />
          </svg>
          <span className="text-[17px] font-bold tracking-tight">Apple</span>
        </span>
      );
    case 'samsung':
      return (
        <span className="inline-flex items-center">
          <span className="rounded-full border border-current/25 px-3 py-0.5 text-[14px] font-black tracking-[0.2em]">
            SAMSUNG
          </span>
        </span>
      );
    case 'lenovo':
      return (
        <span className="inline-flex items-center rounded-md bg-[#111214] px-3 py-1 text-[15px] font-extrabold tracking-tight text-white group-hover:bg-[#F5A623] group-hover:text-[#111214] transition-colors">
          Lenovo
        </span>
      );
    case 'asus':
      return (
        <span className="text-[18px] font-black italic tracking-[0.14em]">
          ASUS
        </span>
      );
    case 'xiaomi':
      return (
        <span className="inline-flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F5A623] text-[12px] font-black text-[#111214]">
            mi
          </span>
          <span className="text-[16px] font-bold tracking-tight">Xiaomi</span>
        </span>
      );
    case 'sony':
      return (
        <span className="font-serif text-[19px] font-bold tracking-[0.22em]">
          SONY
        </span>
      );
    case 'anker':
      return (
        <span className="inline-flex items-center gap-1.5 text-[16px] font-black tracking-[0.16em]">
          <span className="h-2.5 w-2.5 rotate-45 bg-[#F5A623]" />
          ANKER
        </span>
      );
    default:
      return <span className="text-[16px] font-extrabold tracking-tight">{name}</span>;
  }
}

export function BrandsCarousel({ brands }: { brands: Brand[] }) {
  if (!brands || brands.length === 0) return null;
  // Duplicate enough times for a seamless continuous loop
  const track = [...brands, ...brands, ...brands];

  return (
    <div className="marquee-container relative overflow-hidden rounded-[28px] border border-[#111214]/10 bg-white py-5 shadow-card">
      {/* Side fade masks for polished luxury feel */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent sm:w-24" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent sm:w-24" />

      <div className="marquee-track flex items-center gap-4 pr-4">
        {track.map((br, idx) => (
          <Link
            key={`${br.id}-${idx}`}
            href={`/catalog?brand=${br.slug}`}
            className="group flex h-16 min-w-[168px] shrink-0 items-center justify-center rounded-2xl border border-[#EAEAEF] bg-[#FBFBFC] px-6 text-[#111214]/80 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#F5A623] hover:bg-[#FFF9EC] hover:text-[#111214] hover:shadow-[0_10px_24px_rgba(245,166,35,0.18)]"
          >
            <BrandMark slug={br.slug} name={br.name} />
          </Link>
        ))}
      </div>
    </div>
  );
}
