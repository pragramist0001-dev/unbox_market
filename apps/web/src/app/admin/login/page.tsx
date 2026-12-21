'use client';

import { Button } from '@unbox/ui';
import { Lock, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import * as React from 'react';
import { User } from '@unbox/types';
import { UnboxLogo } from '@/components/header';
import { apiFetch } from '@/lib/api';
import { useAppStore } from '@/lib/store';

export default function AdminLoginPage() {
  const router = useRouter();
  const setAuth = useAppStore((s) => s.setAuth);
  const [phone, setPhone] = React.useState('+998901234567');
  const [passcode, setPasscode] = React.useState('unbox2026');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch<{ user: User; accessToken: string }>('/auth/admin/login', {
        method: 'POST',
        body: JSON.stringify({ phone, passcode }),
      });
      setAuth(res.user, res.accessToken);
      router.replace('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Kirishda xatolik');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#121316] px-4">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white p-8 shadow-2xl">
        <div className="flex items-center justify-between">
          <UnboxLogo />
          <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF7E6] px-2.5 py-1 text-[11px] font-bold text-[#F5A623]">
            <ShieldCheck className="h-3.5 w-3.5" /> Admin
          </span>
        </div>

        <h1 className="mt-6 text-2xl font-extrabold tracking-tight text-[#121316]">
          Boshqaruv paneliga kirish
        </h1>
        <p className="mt-1 text-sm text-[#6B7280]">
          Mahsulotlar, buyurtmalar, IMEI, bannerlar va sayt sozlamalarini boshqaring.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Telefon raqam</label>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#E4E4E7] px-3.5 font-mono text-sm focus:border-[#121316] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-[#52525B]">Parol</label>
            <input
              required
              type="password"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="mt-1.5 h-11 w-full rounded-xl border border-[#E4E4E7] px-3.5 text-sm focus:border-[#121316] focus:outline-none"
            />
          </div>
          {error && <p className="rounded-xl bg-[#FEF3F2] px-3 py-2 text-xs font-medium text-[#B42318]">{error}</p>}
          <Button type="submit" variant="accent" size="lg" disabled={loading} className="w-full">
            <Lock className="h-4 w-4" />
            {loading ? 'Kirilmoqda...' : 'Kirish'}
          </Button>
        </form>

        <div className="mt-6 rounded-xl bg-[#F4F4F5] p-3 text-xs text-[#52525B]">
          <p className="font-semibold text-[#121316]">Demo kirish ma‘lumotlari:</p>
          <p className="mt-0.5 font-mono">+998901234567 / unbox2026</p>
        </div>

        <Link href="/" className="mt-4 block text-center text-xs font-semibold text-[#6B7280] hover:text-[#121316]">
          ← Do‘konga qaytish
        </Link>
      </div>
    </div>
  );
}
