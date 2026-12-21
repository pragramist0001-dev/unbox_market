import * as React from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg' | 'icon';
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', ...props }, ref) => {
    const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
      primary:
        'bg-[#111214] text-white hover:bg-[#23252A] active:scale-[0.98] shadow-[0_1px_2px_rgba(0,0,0,0.08)]',
      accent:
        'bg-[#F5A623] text-[#111214] font-semibold hover:bg-[#E09112] active:scale-[0.98] shadow-[0_4px_14px_rgba(245,166,35,0.28)]',
      secondary: 'bg-[#F4F4F6] text-[#111214] hover:bg-[#E9E9ED] active:scale-[0.98]',
      outline:
        'border border-[#E4E4E9] bg-white text-[#111214] hover:border-[#111214]/40 hover:bg-[#FAFAFB] active:scale-[0.98]',
      ghost: 'text-[#111214] hover:bg-[#F4F4F6]',
      danger: 'bg-[#DC2626] text-white hover:bg-[#B91C1C] active:scale-[0.98]',
    };
    const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
      sm: 'h-8 px-3.5 text-xs rounded-full gap-1.5',
      md: 'h-10 px-5 text-sm rounded-full gap-2',
      lg: 'h-12 px-6 text-[15px] rounded-full gap-2',
      icon: 'h-10 w-10 rounded-full',
    };
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center font-semibold transition-all duration-200 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5A623]/50 disabled:pointer-events-none disabled:opacity-50 cursor-pointer whitespace-nowrap',
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  tone?: 'neutral' | 'dark' | 'accent' | 'success' | 'warning' | 'danger' | 'info';
}

export function Badge({ className, tone = 'neutral', ...props }: BadgeProps) {
  const tones: Record<NonNullable<BadgeProps['tone']>, string> = {
    neutral: 'bg-[#F4F4F6] text-[#52525B]',
    dark: 'bg-[#111214] text-white',
    accent: 'bg-[#FFF5DF] text-[#9A5B00] border border-[#F5A623]/40',
    success: 'bg-[#ECFDF3] text-[#027A48] border border-[#ABEFC6]',
    warning: 'bg-[#FFFAEB] text-[#B54708] border border-[#FEDF89]',
    danger: 'bg-[#FEF3F2] text-[#B42318] border border-[#FECDCA]',
    info: 'bg-[#EFF8FF] text-[#175CD3] border border-[#B2DDFF]',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-tight whitespace-nowrap',
        tones[tone],
        className,
      )}
      {...props}
    />
  );
}
