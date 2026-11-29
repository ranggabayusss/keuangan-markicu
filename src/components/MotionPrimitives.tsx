import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, animate } from 'framer-motion';

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 500,
  damping: 30,
  mass: 0.8,
};

export const SPRING_MODAL = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 25,
  mass: 0.85,
};

export const SPRING_CARD = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 28,
};

/**
 * Animated numerical counter using Framer Motion's animate()
 */
export function AnimatedNumber({
  value,
  formatter,
  className = '',
}: {
  value: number;
  formatter?: (n: number) => string;
  className?: string;
}) {
  const [displayValue, setDisplayValue] = useState<number>(value);
  const prevRef = useRef<number>(value);

  useEffect(() => {
    const startVal = prevRef.current;
    if (startVal === value) {
      setDisplayValue(value);
      return;
    }

    const controls = animate(startVal, value, {
      duration: 0.65,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplayValue(Math.round(latest));
      },
      onComplete: () => {
        setDisplayValue(value);
        prevRef.current = value;
      },
    });

    prevRef.current = value;
    return () => controls.stop();
  }, [value]);

  return (
    <span className={`tabular-nums-pro ${className}`}>
      {formatter ? formatter(displayValue) : String(displayValue)}
    </span>
  );
}

/**
 * Spring-physics switch toggle with background glow and elastic thumb
 */
export function SpringSwitch({
  checked,
  onChange,
  ariaLabel,
  id,
  activeColorClass = 'bg-blue-600 shadow-blue-500/30',
  inactiveColorClass = 'bg-slate-200 dark:bg-zinc-700',
  leftIcon,
  rightIcon,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  ariaLabel: string;
  id?: string;
  activeColorClass?: string;
  inactiveColorClass?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-200 shadow-inner ${
        checked ? `${activeColorClass} shadow-md` : inactiveColorClass
      }`}
    >
      <span className="sr-only">{ariaLabel}</span>
      {leftIcon && (
        <span className="absolute left-1.5 z-0 flex items-center justify-center text-[11px] pointer-events-none opacity-80">
          {leftIcon}
        </span>
      )}
      {rightIcon && (
        <span className="absolute right-1.5 z-0 flex items-center justify-center text-[11px] pointer-events-none opacity-80">
          {rightIcon}
        </span>
      )}
      <motion.span
        layout
        transition={SPRING_SNAPPY}
        className={`relative z-10 flex h-6 w-6 items-center justify-center rounded-full bg-white shadow-md ${
          checked ? 'ml-auto' : 'mr-auto'
        }`}
      />
    </button>
  );
}

/**
 * Sliding pill segmented control powered by Framer Motion layoutId
 */
export interface SegmentedOption<T extends string> {
  id: T;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
}

export function SegmentedPillControl<T extends string>({
  options,
  value,
  onChange,
  layoutId,
  size = 'md',
  className = '',
  activePillClass = 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm border border-slate-200/80 dark:border-zinc-700',
}: {
  options: SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  layoutId: string;
  size?: 'sm' | 'md';
  className?: string;
  activePillClass?: string;
}) {
  return (
    <div
      className={`inline-flex items-center p-1 rounded-full bg-slate-100/90 dark:bg-zinc-900/90 border border-slate-200/80 dark:border-zinc-800 ${className}`}
    >
      {options.map((opt) => {
        const isActive = opt.id === value;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`relative flex items-center gap-1.5 rounded-full font-medium transition-colors cursor-pointer whitespace-nowrap ${
              size === 'sm' ? 'px-2.5 py-1 text-[11px]' : 'px-3.5 py-1.5 text-xs'
            } ${
              isActive
                ? 'text-slate-900 dark:text-white font-semibold'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
            }`}
          >
            {isActive && (
              <motion.div
                layoutId={layoutId}
                transition={SPRING_SNAPPY}
                className={`absolute inset-0 rounded-full ${activePillClass}`}
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {opt.icon}
              <span>{opt.label}</span>
              {opt.badge !== undefined && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-semibold tabular-nums-pro ${
                    isActive
                      ? 'bg-blue-50 text-blue-600 dark:bg-blue-500/20 dark:text-blue-300'
                      : 'bg-slate-200/70 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
                  }`}
                >
                  {opt.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * Elastic spring modal dialog wrapper
 */
export function SpringModal({
  isOpen,
  onClose,
  children,
  maxWidthClass = 'max-w-lg',
  zIndexClass = 'z-50',
  dismissible = true,
  cardId,
}: {
  isOpen: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  maxWidthClass?: string;
  zIndexClass?: string;
  dismissible?: boolean;
  cardId?: string;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={(e) => {
            if (dismissible && onClose && e.target === e.currentTarget) {
              onClose();
            }
          }}
          className={`fixed inset-0 ${zIndexClass} flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 dark:bg-black/75 backdrop-blur-md`}
          role="dialog"
          aria-modal="true"
        >
          <motion.div
            id={cardId}
            key="modal-panel"
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={SPRING_MODAL}
            className={`w-full ${maxWidthClass} glass-card rounded-t-3xl sm:rounded-3xl overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[92vh] pb-safe sm:pb-0 text-slate-900 dark:text-zinc-100`}
          >
            {/* Mobile drag handle */}
            <div className="w-10 h-1 bg-slate-300 dark:bg-zinc-700 rounded-full mx-auto mt-2.5 sm:hidden shrink-0" />
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Moneed circular progress ring ("Swiss Holiday" gauge style)
 */
const ACCENT_STROKES: Record<'blue' | 'emerald' | 'amber' | 'violet', { stroke: string; track: string; text: string }> = {
  blue: {
    stroke: '#2563EB',
    track: 'rgba(37, 99, 235, 0.14)',
    text: 'text-blue-600 dark:text-blue-400',
  },
  emerald: {
    stroke: '#10B981',
    track: 'rgba(16, 185, 129, 0.14)',
    text: 'text-emerald-600 dark:text-emerald-400',
  },
  amber: {
    stroke: '#F59E0B',
    track: 'rgba(245, 158, 11, 0.16)',
    text: 'text-amber-600 dark:text-amber-400',
  },
  violet: {
    stroke: '#8B5CF6',
    track: 'rgba(139, 92, 246, 0.15)',
    text: 'text-violet-600 dark:text-violet-400',
  },
};

export function CircularGauge({
  percentage,
  size = 76,
  strokeWidth = 7,
  accent = 'blue',
}: {
  percentage: number;
  size?: number;
  strokeWidth?: number;
  accent?: 'blue' | 'emerald' | 'amber' | 'violet';
}) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;
  const palette = ACCENT_STROKES[accent];

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={palette.track}
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={palette.stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span className={`absolute text-xs font-display font-semibold tabular-nums-pro ${palette.text}`}>
        {Math.round(clamped)}%
      </span>
    </div>
  );
}
