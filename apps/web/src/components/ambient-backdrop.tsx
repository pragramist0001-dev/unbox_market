'use client';

import * as React from 'react';

export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden no-print"
    >
      {/* Clean, refined architectural hairline grid — no cartoon icons */}
      <div
        className="absolute inset-0 opacity-[0.45]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(146, 94, 8, 0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(146, 94, 8, 0.045) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Soft natural warm light falloff in corners */}
      <div
        className="animate-bg-glow absolute -right-32 -top-32 h-[520px] w-[520px] rounded-full blur-[120px]"
        style={{ background: 'rgba(245, 166, 35, 0.19)' }}
      />
      <div
        className="animate-bg-glow absolute -left-32 bottom-[-120px] h-[480px] w-[480px] rounded-full blur-[120px]"
        style={{ background: 'rgba(250, 204, 21, 0.16)', animationDelay: '-10s' }}
      />
    </div>
  );
}
