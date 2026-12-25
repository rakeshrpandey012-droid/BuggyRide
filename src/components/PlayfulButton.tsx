import React from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import confetti from 'canvas-confetti';

export type PlayfulButtonVariant =
  | 'primary'
  | 'emerald'
  | 'amber'
  | 'indigo'
  | 'glass'
  | 'ghost'
  | 'danger';
export type PlayfulButtonSize = 'sm' | 'md' | 'lg';

interface PlayfulButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: React.ReactNode;
  variant?: PlayfulButtonVariant;
  size?: PlayfulButtonSize;
  confettiOnClick?: boolean;
  fullWidth?: boolean;
  loading?: boolean;
}

const VARIANT_CLASSES: Record<PlayfulButtonVariant, string> = {
  primary:
    'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-t border-white/45 border-b-4 border-b-emerald-700 shadow-[0_12px_28px_rgba(16,185,129,0.32)]',
  emerald:
    'bg-emerald-500 hover:bg-emerald-400 text-slate-950 border-t border-white/45 border-b-4 border-b-emerald-700 shadow-[0_12px_28px_rgba(16,185,129,0.32)]',
  amber:
    'bg-amber-400 hover:bg-amber-300 text-slate-950 border-t border-white/60 border-b-4 border-b-amber-600 shadow-[0_12px_28px_rgba(245,158,11,0.3)]',
  indigo:
    'bg-indigo-500 hover:bg-indigo-400 text-white border-t border-white/35 border-b-4 border-b-indigo-700 shadow-[0_12px_28px_rgba(99,102,241,0.32)]',
  glass:
    'bg-white/10 hover:bg-white/16 text-white border border-white/20 border-t-white/35 border-b-4 border-b-white/15 backdrop-blur-md shadow-[0_10px_24px_rgba(15,23,42,0.3)]',
  ghost:
    'border border-slate-200 dark:border-white/15 hover:bg-slate-100/80 dark:hover:bg-white/10 transition-colors',
  danger:
    'bg-rose-500 hover:bg-rose-400 text-white border-t border-white/35 border-b-4 border-b-rose-700 shadow-[0_12px_28px_rgba(244,63,94,0.35)]',
};

const SIZE_CLASSES: Record<PlayfulButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs rounded-xl gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-2xl gap-2',
  lg: 'px-7 py-3.5 text-sm sm:text-base rounded-full gap-2.5',
};

/**
 * Tactile, GPU-composited button with spring press physics and diagonal shimmer sweep.
 */
export const PlayfulButton: React.FC<PlayfulButtonProps> = ({
  children,
  variant = 'emerald',
  size = 'md',
  confettiOnClick = false,
  fullWidth = false,
  loading = false,
  disabled,
  className = '',
  onClick,
  type = 'button',
  ...rest
}) => {
  const prefersReduced = useReducedMotion();

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (confettiOnClick && !prefersReduced) {
      confetti({
        particleCount: 90,
        spread: 70,
        origin: { y: 0.68 },
        colors: ['#10B981', '#F59E0B', '#6366F1', '#FFFFFF'],
      });
    }
    onClick?.(event);
  };

  return (
    <motion.button
      type={type}
      disabled={disabled || loading}
      onClick={handleClick}
      whileHover={prefersReduced ? undefined : { y: -2 }}
      whileTap={prefersReduced ? undefined : { y: 2, scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 480, damping: 22 }}
      className={`btn-playful group relative inline-flex cursor-pointer select-none items-center justify-center overflow-hidden font-bold tracking-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-400 active:border-b-0 active:translate-y-[2px] disabled:pointer-events-none disabled:opacity-50 ${
        VARIANT_CLASSES[variant]
      } ${SIZE_CLASSES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      <span className="relative z-10 inline-flex items-center gap-2">
        {loading && (
          <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
        )}
        {children}
      </span>
    </motion.button>
  );
};
