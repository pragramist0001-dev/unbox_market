import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/**/*.{js,ts,jsx,tsx,mdx}',
    '../../packages/ui/src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#111214',
        paper: '#FFFFFF',
        surface: '#F7F7F8',
        line: '#EAEAEF',
        muted: '#6B7280',
        brand: {
          DEFAULT: '#F5A623',
          dark: '#DD8E0E',
          soft: '#FFF7E6',
        },
      },
      fontFamily: {
        sans: ['var(--font-manrope)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(17,18,20,0.03), 0 8px 24px rgba(17,18,20,0.04)',
        pop: '0 22px 54px rgba(17,18,20,0.12)',
        amber: '0 10px 30px rgba(245,166,35,0.22)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
    },
  },
  plugins: [],
};

export default config;
