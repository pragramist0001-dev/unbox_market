'use client';

import { Locale, User } from '@unbox/types';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  productId: string;
  slug: string;
  variantId: string;
  name: string;
  variantLabel: string;
  sku: string;
  image: string;
  unitPrice: number;
  quantity: number;
  warrantyMonths: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: CartItem) => void;
  updateQty: (variantId: string, quantity: number) => void;
  removeItem: (variantId: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find((i) => i.variantId === item.variantId);
          if (existing) {
            return {
              items: state.items.map((i) =>
                i.variantId === item.variantId
                  ? { ...i, quantity: Math.min(20, i.quantity + item.quantity) }
                  : i,
              ),
            };
          }
          return { items: [...state.items, item] };
        }),
      updateQty: (variantId, quantity) =>
        set((state) => ({
          items:
            quantity <= 0
              ? state.items.filter((i) => i.variantId !== variantId)
              : state.items.map((i) => (i.variantId === variantId ? { ...i, quantity: Math.min(20, quantity) } : i)),
        })),
      removeItem: (variantId) =>
        set((state) => ({ items: state.items.filter((i) => i.variantId !== variantId) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'unbox-cart-v1' },
  ),
);

export interface WishlistItem {
  productId: string;
  slug: string;
  variantId: string;
  name: string;
  variantLabel: string;
  sku: string;
  image: string;
  unitPrice: number;
  warrantyMonths: number;
}

interface WishlistState {
  items: WishlistItem[];
  toggleItem: (item: WishlistItem) => boolean;
  removeItem: (productId: string) => void;
  hasItem: (productId: string) => boolean;
  clear: () => void;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],
      toggleItem: (item) => {
        const exists = get().items.some((i) => i.productId === item.productId);
        if (exists) {
          set((state) => ({ items: state.items.filter((i) => i.productId !== item.productId) }));
          return false;
        }
        set((state) => ({ items: [item, ...state.items] }));
        return true;
      },
      removeItem: (productId) =>
        set((state) => ({ items: state.items.filter((i) => i.productId !== productId) })),
      hasItem: (productId) => get().items.some((i) => i.productId === productId),
      clear: () => set({ items: [] }),
    }),
    { name: 'unbox-wishlist-v1' },
  ),
);

interface AppUiState {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  user: User | null;
  token: string | null;
  setAuth: (user: User | null, token: string | null) => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  wishlistDrawerOpen: boolean;
  setWishlistDrawerOpen: (open: boolean) => void;
  contactModalOpen: boolean;
  setContactModalOpen: (open: boolean, topic?: string) => void;
  contactTopic: string;
  toast: { message: string; tone: 'success' | 'error' | 'info' } | null;
  showToast: (message: string, tone?: 'success' | 'error' | 'info') => void;
  clearToast: () => void;
}

export const useAppStore = create<AppUiState>()(
  persist(
    (set) => ({
      locale: 'uz',
      setLocale: (locale) => set({ locale }),
      user: null,
      token: null,
      setAuth: (user, token) => {
        if (typeof window !== 'undefined') {
          if (token) window.localStorage.setItem('unbox_token', token);
          else window.localStorage.removeItem('unbox_token');
        }
        set({ user, token });
      },
      cartDrawerOpen: false,
      setCartDrawerOpen: (open) => set({ cartDrawerOpen: open }),
      wishlistDrawerOpen: false,
      setWishlistDrawerOpen: (open) => set({ wishlistDrawerOpen: open }),
      contactModalOpen: false,
      contactTopic: '',
      setContactModalOpen: (open, topic = '') => set({ contactModalOpen: open, contactTopic: topic }),
      toast: null,
      showToast: (message, tone = 'success') => {
        set({ toast: { message, tone } });
        if (typeof window !== 'undefined') {
          window.setTimeout(() => {
            set((cur) => (cur.toast?.message === message ? { toast: null } : cur));
          }, 3200);
        }
      },
      clearToast: () => set({ toast: null }),
    }),
    {
      name: 'unbox-ui-v1',
      partialize: (state) => ({ locale: state.locale, user: state.user, token: state.token }),
    },
  ),
);
