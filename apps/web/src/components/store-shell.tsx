'use client';

import { useQuery } from '@tanstack/react-query';
import * as React from 'react';
import { apiFetch } from '@/lib/api';
import { AmbientBackdrop } from './ambient-backdrop';
import { CartDrawer } from './cart-drawer';
import { ContactModal } from './contact-modal';
import { Footer } from './footer';
import { BootstrapData, Header } from './header';
import { MobileBottomNav } from './mobile-nav';
import { WishlistDrawer } from './wishlist-drawer';

export function useBootstrap() {
  return useQuery({
    queryKey: ['bootstrap'],
    queryFn: () => apiFetch<BootstrapData>('/catalog/bootstrap'),
    staleTime: 20_000,
  });
}

export function StoreShell({ children }: { children: React.ReactNode }) {
  const { data: bootstrap } = useBootstrap();
  return (
    <div className="relative flex min-h-screen flex-col">
      <AmbientBackdrop />
      <div className="relative z-10 flex min-h-screen flex-col pb-20 md:pb-0">
        <Header bootstrap={bootstrap} />
        <main className="flex-1">{children}</main>
        <Footer bootstrap={bootstrap} />
      </div>
      <CartDrawer />
      <WishlistDrawer />
      <ContactModal />
      <MobileBottomNav />
    </div>
  );
}
