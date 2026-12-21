'use client';

import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import * as React from 'react';
import { io } from 'socket.io-client';
import { WS_URL } from '@/lib/api';
import { useAppStore } from '@/lib/store';
import { BrandLoader } from './brand-loader';

function RealtimeBridge() {
  const qc = useQueryClient();
  const showToast = useAppStore((s) => s.showToast);

  React.useEffect(() => {
    const socket = io(WS_URL, { transports: ['websocket', 'polling'], reconnectionAttempts: 5 });
    socket.on('catalog.updated', () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['product'] });
      qc.invalidateQueries({ queryKey: ['bootstrap'] });
    });
    socket.on('settings.updated', () => {
      qc.invalidateQueries({ queryKey: ['bootstrap'] });
    });
    socket.on('order.created', (payload: { orderNumber?: string }) => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      if (payload?.orderNumber && typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
        showToast(`Yangi buyurtma: ${payload.orderNumber}`, 'info');
      }
    });
    socket.on('order.updated', () => {
      qc.invalidateQueries({ queryKey: ['admin-orders'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
    });
    socket.on('inquiry.created', (payload: { name?: string }) => {
      qc.invalidateQueries({ queryKey: ['admin-inquiries'] });
      if (typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')) {
        showToast(`Yangi murojaat: ${payload?.name || 'Mijoz'}`, 'info');
      }
    });
    return () => {
      socket.disconnect();
    };
  }, [qc, showToast]);

  return null;
}

function ToastBar() {
  const toast = useAppStore((s) => s.toast);
  const clearToast = useAppStore((s) => s.clearToast);
  if (!toast) return null;

  const Icon = toast.tone === 'error' ? AlertCircle : toast.tone === 'info' ? Info : CheckCircle2;
  const toneClass =
    toast.tone === 'error'
      ? 'bg-[#B42318] text-white'
      : toast.tone === 'info'
        ? 'bg-[#121316] text-white'
        : 'bg-[#121316] text-white';

  return (
    <div className="fixed bottom-5 right-5 z-[100] no-print">
      <div className={`flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-pop ${toneClass}`}>
        <Icon className="h-4 w-4 shrink-0 text-[#F5A623]" />
        <span>{toast.message}</span>
        <button onClick={clearToast} className="ml-1 opacity-70 hover:opacity-100" aria-label="Close">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: { staleTime: 15_000, retry: 1, refetchOnWindowFocus: false },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <BrandLoader />
      <RealtimeBridge />
      {children}
      <ToastBar />
    </QueryClientProvider>
  );
}
