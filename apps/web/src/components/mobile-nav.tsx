'use client';

import { Heart, Home, LayoutGrid, PhoneCall, ShoppingBag } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import * as React from 'react';
import { useAppStore, useCartStore, useWishlistStore } from '@/lib/store';

export function MobileBottomNav() {
  const pathname = usePathname();
  const setCartDrawerOpen = useAppStore((s) => s.setCartDrawerOpen);
  const setWishlistDrawerOpen = useAppStore((s) => s.setWishlistDrawerOpen);
  const setContactModalOpen = useAppStore((s) => s.setContactModalOpen);
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  const wishCount = useWishlistStore((s) => s.items.length);

  return (
    <nav className="fixed bottom-3 left-3 right-3 z-40 flex items-center justify-around rounded-2xl border border-white/10 bg-[#0E0F12]/95 px-2 py-2 text-white shadow-[0_14px_38px_rgba(14,15,18,0.32)] backdrop-blur-xl md:hidden no-print">
      <Link
        href="/"
        className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold ${
          pathname === '/' ? 'text-[#F5A623]' : 'text-white/70'
        }`}
      >
        <Home className="h-4 w-4" />
        <span>Asosiy</span>
      </Link>
      <Link
        href="/catalog"
        className={`flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold ${
          pathname.startsWith('/catalog') ? 'text-[#F5A623]' : 'text-white/70'
        }`}
      >
        <LayoutGrid className="h-4 w-4" />
        <span>Katalog</span>
      </Link>
      <button
        onClick={() => setWishlistDrawerOpen(true)}
        className="relative flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold text-white/75"
      >
        <span className="relative">
          <Heart className={`h-4 w-4 ${wishCount > 0 ? 'fill-[#EF4444] text-[#EF4444]' : ''}`} />
          {wishCount > 0 && (
            <span className="absolute -right-2 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#EF4444] px-0.5 text-[9px] font-bold text-white tabular">
              {wishCount}
            </span>
          )}
        </span>
        <span>Sevimli</span>
      </button>
      <button
        onClick={() => setContactModalOpen(true)}
        className="flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold text-white/75"
      >
        <PhoneCall className="animate-phone-ring h-4 w-4 text-[#F5A623]" />
        <span>Aloqa</span>
      </button>
      <button
        onClick={() => setCartDrawerOpen(true)}
        className="relative flex flex-1 flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-semibold text-white/75"
      >
        <span className="relative">
          <ShoppingBag className="h-4 w-4 text-[#F5A623]" />
          {cartCount > 0 && (
            <span className="absolute -right-2 -top-1 flex h-3.5 min-w-[14px] items-center justify-center rounded-full bg-[#F5A623] px-0.5 text-[9px] font-extrabold text-[#111214] tabular">
              {cartCount}
            </span>
          )}
        </span>
        <span>Savat</span>
      </button>
    </nav>
  );
}
