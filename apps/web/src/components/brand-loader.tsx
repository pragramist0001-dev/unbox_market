'use client';

import * as React from 'react';

export function BrandLoader() {
  const [visible, setVisible] = React.useState(false);
  const [fading, setFading] = React.useState(false);

  React.useEffect(() => {
    // Show sleek brand splash once per browser session (never annoying on every refresh/tab)
    try {
      if (window.sessionStorage.getItem('unbox_splash_done') === '1') {
        return;
      }
      window.sessionStorage.setItem('unbox_splash_done', '1');
    } catch {
      return;
    }

    setVisible(true);
    const t1 = window.setTimeout(() => setFading(true), 520);
    const t2 = window.setTimeout(() => setVisible(false), 860);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-label="Yuklanmoqda"
      className={`fixed inset-0 z-[120] flex flex-col items-center justify-center bg-[#0E0F12] transition-opacity duration-300 ease-out no-print ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-6 px-6">
        <div className="rounded-2xl bg-white px-5 py-3 shadow-[0_20px_60px_rgba(245,166,35,0.22)]">
          <div className="relative h-12 w-[168px] overflow-hidden">
            <img
              src="/images/logo.png"
              alt="Unbox Techno Shop"
              className="h-full w-full scale-[1.08] object-cover object-center"
            />
          </div>
        </div>

        {/* Crisp amber progress track */}
        <div className="w-52 overflow-hidden rounded-full bg-white/15 p-[2px]">
          <div className="h-1.5 rounded-full bg-[#F5A623] animate-[progressFill_0.55s_cubic-bezier(0.22,1,0.36,1)_forwards]" />
        </div>

        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/55">
          Termiz · Techno Shop
        </p>
      </div>
    </div>
  );
}
