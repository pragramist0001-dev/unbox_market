import type { Metadata } from 'next';
import { IBM_Plex_Mono, Manrope } from 'next/font/google';
import * as React from 'react';
import { Providers } from '@/components/providers';
import './globals.css';

const manrope = Manrope({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-manrope',
});

const ibmMono = IBM_Plex_Mono({
  subsets: ['latin', 'cyrillic'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Unbox Techno Shop — Termizning zamonaviy texnika do‘koni',
  description:
    'Termiz shahrida original Apple, Samsung, Lenovo texnikalari. Rasmiy kafolat, UzIMEI ro‘yxatdan o‘tgan va 24 oygacha qulay nasiya.',
  icons: {
    icon: '/images/logo.png',
    apple: '/images/logo.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={`${manrope.variable} ${ibmMono.variable}`}>
      <body className="min-h-screen text-[#111214] antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
