'use client';

import { Button } from '@unbox/ui';
import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { formatUZS } from '@unbox/types';
import { useAppStore, useCartStore, useWishlistStore } from '@/lib/store';

export function WishlistDrawer() {
  const open = useAppStore((s) => s.wishlistDrawerOpen);
  const setOpen = useAppStore((s) => s.setWishlistDrawerOpen);
  const showToast = useAppStore((s) => s.showToast);
  const items = useWishlistStore((s) => s.items);
  const removeItem = useWishlistStore((s) => s.removeItem);
  const addToCart = useCartStore((s) => s.addItem);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end no-print">
      <div className="fixed inset-0 bg-black/45 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E4E4E9] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Heart className="h-5 w-5 fill-[#EF4444] text-[#EF4444]" />
            <h2 className="text-base font-extrabold text-[#111214]">Sevimlilar</h2>
            <span className="rounded-full bg-[#FFF7E6] px-2 py-0.5 text-xs font-bold text-[#9A5B00] tabular">
              {items.length}
            </span>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F5F5F7]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#FFF7E6] text-[#DD8E0E]">
                <Heart className="h-7 w-7" />
              </div>
              <p className="mt-4 text-sm font-bold text-[#111214]">
                Hozircha sevimlilar bo‘sh
              </p>
              <p className="mt-1 max-w-xs text-xs text-[#6B7280]">
                Yoqqan mahsulotlaringizdagi yurakcha belgisini bosing — ular shu yerda saqlanadi.
              </p>
              <Link href="/catalog" onClick={() => setOpen(false)} className="mt-5">
                <Button variant="accent" size="sm">Katalogga o‘tish</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="flex gap-3.5 rounded-2xl border border-[#EAEAEF] bg-[#FAFAFB] p-3"
                >
                  <Link href={`/product/${item.slug}`} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="shrink-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-20 w-20 rounded-xl bg-white object-cover"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setOpen(false)}
                        className="truncate text-sm font-bold text-[#111214] hover:text-[#B47200]"
                      >
                        {item.name}
                      </Link>
                      <button
                        onClick={() => removeItem(item.productId)}
                        className="text-[#9CA3AF] hover:text-[#DC2626]"
                        aria-label="O‘chirish"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#6B7280]">{item.variantLabel}</p>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                      <span className="text-sm font-extrabold text-[#111214] tabular">
                        {formatUZS(item.unitPrice)}
                      </span>
                      <button
                        onClick={() => {
                          addToCart({ ...item, quantity: 1 });
                          showToast(`${item.name} — savatga qo‘shildi`);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#111214] px-2.5 py-1.5 text-[11px] font-bold text-[#F5A623] transition hover:bg-[#F5A623] hover:text-[#111214]"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" /> Savatga
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
