import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { sfxHover, sfxClick } from '../game/audio';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'ghost' | 'gold';
  playSounds?: boolean;
}

export function GameButton({ children, variant = 'primary', playSounds = true, className = '', onMouseEnter, onClick, ...rest }: ButtonProps) {
  const base =
    variant === 'primary'
      ? 'btn-primary'
      : variant === 'gold'
        ? 'btn-primary !bg-gradient-to-b !from-gold-500/70 !to-gold-700/80 !text-navy-950 !border-gold-300/70'
        : 'btn-ghost';
  return (
    <button
      {...rest}
      className={`${base} ${className}`}
      onMouseEnter={(e) => {
        if (playSounds) sfxHover();
        onMouseEnter?.(e);
      }}
      onClick={(e) => {
        if (playSounds) sfxClick();
        onClick?.(e);
      }}
    >
      <span className="relative z-10 flex items-center justify-center gap-2.5">{children}</span>
    </button>
  );
}

export function GlassPanel({ children, className = '', gold = false }: { children: ReactNode; className?: string; gold?: boolean }) {
  return <div className={`${gold ? 'glass-gold' : 'glass'} rounded-2xl ${className}`}>{children}</div>;
}

export function SectionTitle({ children, sub }: { children: ReactNode; sub?: string }) {
  return (
    <div className="mb-6 text-center">
      <h2 className="font-display text-3xl font-bold tracking-wide text-ivory-50 text-shadow-deep sm:text-4xl">{children}</h2>
      {sub && <p className="mt-2 font-ui text-xs uppercase tracking-[0.3em] text-gold-300/90">{sub}</p>}
    </div>
  );
}

export function KeyHint({ keys }: { keys: string[] }) {
  return (
    <span className="inline-flex items-center gap-1">
      {keys.map((k, i) => (
        <kbd
          key={i}
          className="rounded border border-white/20 bg-white/10 px-1.5 py-0.5 font-ui text-[10px] font-semibold text-ivory-100"
        >
          {k}
        </kbd>
      ))}
    </span>
  );
}
