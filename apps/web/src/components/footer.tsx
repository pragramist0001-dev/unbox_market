'use client';

import { Clock, ExternalLink, Mail, MapPin, Phone, PhoneCall, Send } from 'lucide-react';
import Link from 'next/link';
import * as React from 'react';
import { pickLocale } from '@unbox/types';
import { useAppStore } from '@/lib/store';
import { BootstrapData, UnboxLogo } from './header';

export function Footer({ bootstrap }: { bootstrap?: BootstrapData }) {
  const locale = useAppStore((s) => s.locale);
  const setContactModalOpen = useAppStore((s) => s.setContactModalOpen);
  const s = bootstrap?.settings;
  const lat = s?.contact.lat ?? 37.236661;
  const lng = s?.contact.lng ?? 67.278353;

  return (
    <footer className="relative mt-20 overflow-hidden bg-[#0E0F12] text-white no-print">
      {/* Crisp amber top edge */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#0E0F12] via-[#F5A623] to-[#0E0F12]" />
      {/* Restrained subtle dot texture + single soft corner glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage: 'radial-gradient(rgba(245, 166, 35, 0.14) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full blur-[90px]"
        style={{ background: 'rgba(245, 166, 35, 0.14)' }}
      />
      <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <UnboxLogo dark size="lg" />
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              {s ? pickLocale(s.tagline, locale) : 'Termizning zamonaviy texnika do‘koni'}
            </p>
            <div className="mt-5 grid max-w-[276px] grid-cols-3 gap-2">
              {/* Payme — official vector SVG from cdn.payme.uz */}
              <div className="flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white px-2.5 shadow-sm" title="Payme">
                <img src="/images/payments/payme.svg" alt="Payme" className="h-5 w-auto object-contain" />
              </div>
              {/* Click — official white vector SVG from s3-api.click.uz */}
              <div className="flex h-11 items-center justify-center rounded-xl border border-white/15 bg-[#1B1E26] px-2.5 shadow-sm" title="Click">
                <img src="/images/payments/click.svg" alt="Click" className="h-5 w-auto object-contain" />
              </div>
              {/* Alif — official WebP logo from alifshop.uz */}
              <div className="flex h-11 items-center justify-center rounded-xl border border-white/10 bg-white px-2 shadow-sm" title="Alif Nasiya">
                <img src="/images/payments/alif.webp" alt="Alif" className="h-5 w-auto object-contain" />
              </div>
              {/* HUMO — official PNG logo from humocard.uz */}
              <div className="flex h-11 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#32404E] shadow-sm" title="HUMO">
                <img src="/images/payments/humo.png" alt="HUMO" className="h-full w-full object-cover" />
              </div>
              {/* UZCARD — official favicon icon from uzcard.uz */}
              <div className="flex h-11 items-center justify-center gap-1 rounded-xl border border-white/10 bg-white px-2 shadow-sm" title="UZCARD">
                <img src="/images/payments/uzcard-icon.ico" alt="UZCARD" className="h-5 w-5 object-contain" />
                <span className="text-[10px] font-black tracking-wide text-[#0A3D91]">UZCARD</span>
              </div>
              {/* Uzum Nasiya */}
              <div className="flex h-11 items-center justify-center gap-1 rounded-xl border border-white/10 bg-[#7000FF] px-2 shadow-sm" title="Uzum Nasiya">
                <span className="text-[13px] font-extrabold tracking-tight text-white">uzum</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5A623]">Katalog</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              {(bootstrap?.categories || []).slice(0, 6).map((c) => (
                <li key={c.id}>
                  <Link href={`/catalog?category=${c.slug}`} className="transition hover:text-[#F5A623]">
                    {pickLocale(c.name, locale)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5A623]">Xizmatlar</h4>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li><Link href="/orders" className="hover:text-[#F5A623]">Buyurtma kuzatuvi</Link></li>
              <li><Link href="/catalog?condition=OPEN_BOX" className="hover:text-[#F5A623]">Open-box qurilmalar</Link></li>
              <li><Link href="/catalog?condition=USED" className="hover:text-[#F5A623]">Tekshirilgan B/U</Link></li>
              <li><Link href="/checkout" className="hover:text-[#F5A623]">Savat va buyurtma</Link></li>
              <li>
                <button
                  onClick={() => setContactModalOpen(true)}
                  className="inline-flex items-center gap-1.5 text-[#F5A623] font-semibold hover:underline"
                >
                  <PhoneCall className="h-3.5 w-3.5" /> Biz bilan bog‘lanish
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-[#F5A623]">Aloqa · Termiz</h4>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F5A623]" />
                <div>
                  <p>{s ? pickLocale(s.contact.address, locale) : 'Termiz sh., Alisher Navoiy 12A'}</p>
                  <a
                    href="https://yandex.uz/maps/-/CXdpmCNs"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#F5A623] hover:underline"
                  >
                    Yandex Xaritada ko‘rish <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#F5A623]" />
                <a href={`tel:${(s?.contact.phone || '+998901234567').replace(/\s+/g, '')}`} className="font-bold text-white hover:text-[#F5A623] tabular">
                  {s?.contact.phone || '+998 90 123 45 67'}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#F5A623]" />
                <span>{s ? pickLocale(s.contact.workHours, locale) : 'Har kuni 09:00 – 21:00'}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Send className="h-4 w-4 shrink-0 text-[#F5A623]" />
                <a href={s?.contact.telegram || 'https://t.me/unbox_termiz'} target="_blank" rel="noreferrer" className="hover:text-[#F5A623]">
                  Telegram kanalimiz
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#F5A623]" />
                <span>{s?.contact.email || 'info@unbox.uz'}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} {s?.brandName || 'Unbox Techno Shop'} · Termiz. Barcha huquqlar himoyalangan.</p>
          <p className="text-[#F5A623]/80 font-medium">Rasmiy kafolat · UzIMEI · 24 oygacha nasiya</p>
        </div>
      </div>
    </footer>
  );
}
