'use client';

import { Button } from '@unbox/ui';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { formatUZS } from '@unbox/types';
import { t } from '@/lib/api';
import { useAppStore, useCartStore } from '@/lib/store';

export function CartDrawer() {
  const open = useAppStore((s) => s.cartDrawerOpen);
  const setOpen = useAppStore((s) => s.setCartDrawerOpen);
  const locale = useAppStore((s) => s.locale);
  const items = useCartStore((s) => s.items);
  const updateQty = useCartStore((s) => s.updateQty);
  const removeItem = useCartStore((s) => s.removeItem);

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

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
      <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setOpen(false)} />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E4E4E7] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#121316]" />
            <h2 className="text-base font-bold text-[#121316]">{t(locale, 'cart')}</h2>
            <span className="rounded-full bg-[#F4F4F5] px-2 py-0.5 text-xs font-semibold text-[#52525B] tabular">
              {items.reduce((s, i) => s + i.quantity, 0)}
            </span>
          </div>
          <button
            onClick={() => setOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#52525B] hover:bg-[#F4F4F5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F4F4F5] text-[#71717A]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="mt-4 text-sm font-semibold text-[#121316]">{t(locale, 'emptyCart')}</p>
              <Link href="/catalog" onClick={() => setOpen(false)} className="mt-4">
                <Button variant="primary" size="sm">
                  {t(locale, 'catalog')}
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <div key={item.variantId} className="flex gap-3.5 rounded-xl border border-[#ECECEE] p-3">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-20 w-20 shrink-0 rounded-lg bg-[#F4F4F5] object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/product/${item.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setOpen(false)}
                        className="truncate text-sm font-semibold text-[#121316] hover:text-[#F5A623]"
                      >
                        {item.name}
                      </Link>
                      <button
                        onClick={() => removeItem(item.variantId)}
                        className="text-[#9CA3AF] hover:text-[#DC2626]"
                        aria-label="Remove"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[#6B7280]">{item.variantLabel}</p>
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="inline-flex items-center rounded-lg border border-[#E4E4E7]">
                        <button
                          onClick={() => updateQty(item.variantId, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center hover:bg-[#F4F4F5]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-xs font-semibold tabular">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.variantId, item.quantity + 1)}
                          className="flex h-7 w-7 items-center justify-center hover:bg-[#F4F4F5]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="text-sm font-bold text-[#121316] tabular">
                        {formatUZS(item.unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-[#E4E4E7] bg-[#FAFAFA] px-5 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6B7280]">{t(locale, 'subtotal')}</span>
              <span className="text-lg font-bold text-[#121316] tabular">{formatUZS(subtotal)}</span>
            </div>
            <Link href="/checkout" onClick={() => setOpen(false)} className="mt-3 block">
              <Button variant="accent" size="lg" className="w-full">
                {t(locale, 'checkout')}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
