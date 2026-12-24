import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface SnowButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'gold' | 'crimson' | 'glass';
}

export function SnowButton({
  children,
  variant = 'gold',
  className = '',
  ...props
}: SnowButtonProps) {
  const variantClasses =
    variant === 'gold'
      ? 'bg-gradient-to-b from-[#FFD166] via-[#FFB703] to-[#D98A00] text-[#1A1203] font-bold shadow-[0_10px_28px_rgba(255,183,3,0.34)] hover:brightness-105'
      : variant === 'crimson'
        ? 'bg-gradient-to-b from-[#EF233C] via-[#D90429] to-[#9E001C] text-white font-bold shadow-[0_10px_28px_rgba(217,4,41,0.36)] hover:brightness-105'
        : 'glass-panel text-slate-100 font-semibold hover:bg-white/10';

  return (
    <button
      className={`snow-btn inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm md:text-[15px] transition-all duration-200 whitespace-nowrap shrink-0 disabled:opacity-55 disabled:cursor-not-allowed ${variantClasses} ${className}`}
      {...props}
    >
      {/* Decorative snow cap resting on top edge — subtly melts/drips on hover */}
      <svg
        viewBox="0 0 180 18"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="snow-cap"
      >
        <path
          d="M 4 10 C 12 2, 32 1, 52 5 C 72 8, 92 2, 118 4 C 142 6, 162 2, 176 9 C 178 12, 172 13, 162 11 C 146 8, 128 13, 108 11 C 84 9, 64 13, 44 10 C 26 8, 12 13, 4 10 Z"
          fill="#FFFFFF"
          opacity="0.94"
        />
        <ellipse className="snow-drip snow-drip-1" cx="46" cy="12" rx="3.2" ry="4.2" fill="#E0F2FE" />
        <ellipse className="snow-drip snow-drip-2" cx="128" cy="12.5" rx="2.6" ry="3.8" fill="#E0F2FE" />
      </svg>
      {children}
    </button>
  );
}
