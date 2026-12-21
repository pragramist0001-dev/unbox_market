'use client';

import { Button } from '@unbox/ui';
import {
  Barcode,
  CreditCard,
  ExternalLink,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Settings,
  ShoppingCart,
  ShieldCheck,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import * as React from 'react';
import { UnboxLogo } from '@/components/header';
import { apiFetch } from '@/lib/api';
import { useAppStore } from '@/lib/store';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/orders', label: 'Buyurtmalar', icon: ShoppingCart },
  { href: '/admin/inquiries', label: 'Murojaatlar', icon: MessageSquare },
  { href: '/admin/products', label: 'Mahsulotlar', icon: Package },
  { href: '/admin/inventory', label: 'Sklad & IMEI', icon: Barcode },
  { href: '/admin/catalog', label: 'Kategoriyalar & Brend', icon: Layers },
  { href: '/admin/banners', label: 'Bannerlar', icon: ImageIcon },
  { href: '/admin/finance', label: 'Nasiya & Promo', icon: CreditCard },
  { href: '/admin/settings', label: 'Sayt sozlamalari', icon: Settings },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const setAuth = useAppStore((s) => s.setAuth);
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [ready, setReady] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    const check = async () => {
      try {
        const res = await apiFetch<{ user: NonNullable<typeof user> }>('/auth/me');
        if (!['ADMIN', 'MANAGER', 'WAREHOUSE', 'COURIER'].includes(res.user.role)) {
          throw new Error('Not admin');
        }
        if (active) {
          setAuth(res.user, useAppStore.getState().token);
          setReady(true);
        }
      } catch {
        if (active) {
          setAuth(null, null);
          router.replace('/admin/login');
        }
      }
    };
    check();
    return () => {
      active = false;
    };
  }, [router, setAuth]);

  const logout = async () => {
    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setAuth(null, null);
    router.replace('/admin/login');
  };

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F4F4F5]">
        <div className="text-center">
          <ShieldCheck className="mx-auto h-8 w-8 animate-pulse text-[#F5A623]" />
          <p className="mt-2 text-sm font-medium text-[#52525B]">Admin panel tekshirilmoqda...</p>
        </div>
      </div>
    );
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#121316] text-white">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
        <Link href="/admin">
          <UnboxLogo dark />
        </Link>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/70">
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active
                  ? 'bg-[#F5A623] text-[#111214] font-bold'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2">
        <div className="rounded-xl bg-white/5 px-3 py-2.5">
          <p className="truncate text-xs font-bold text-white">{user?.fullName}</p>
          <p className="text-[11px] text-white/60">{user?.role} · {user?.phone}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/" target="_blank" className="flex-1">
            <Button variant="secondary" size="sm" className="w-full bg-white/10 text-white hover:bg-white/20">
              <ExternalLink className="h-3.5 w-3.5" /> Sayt
            </Button>
          </Link>
          <Button
            variant="secondary"
            size="sm"
            onClick={logout}
            className="bg-white/10 text-white hover:bg-[#DC2626]"
          >
            <LogOut className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#F4F4F5]">
      <aside className="hidden w-64 shrink-0 lg:block sticky top-0 h-screen">{sidebarContent}</aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative z-10 w-64">{sidebarContent}</div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E4E4E7] bg-white px-4 py-3 sm:px-6 no-print">
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(true)} className="rounded-lg p-1.5 hover:bg-[#F4F4F5] lg:hidden">
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-sm font-bold text-[#121316]">Unbox Admin · Boshqaruv markazi</h1>
          </div>
          <Link href="/" className="text-xs font-semibold text-[#F5A623] hover:underline">
            Do‘konni ochish →
          </Link>
        </header>
        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
