import React from 'react';

export type PyrowLoaderSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface PyrowLoaderProps {
  size?: PyrowLoaderSize;
  label?: string;
  className?: string;
  fullScreen?: boolean;
  overlay?: boolean;
}

const SIZE_STYLES: Record<
  PyrowLoaderSize,
  { wrapper: string; ring: string; innerRing: string; icon: string; glow: string }
> = {
  xs: {
    wrapper: 'w-4 h-4',
    ring: 'border-[1.5px]',
    innerRing: 'hidden',
    icon: 'w-2.5 h-2.5',
    glow: 'hidden',
  },
  sm: {
    wrapper: 'w-5 h-5',
    ring: 'border-2',
    innerRing: 'hidden',
    icon: 'w-3 h-3',
    glow: 'hidden',
  },
  md: {
    wrapper: 'w-9 h-9',
    ring: 'border-2',
    innerRing: 'inset-1 border-[1.5px]',
    icon: 'w-4 h-4',
    glow: 'inset-0 bg-violet-500/20 blur-md',
  },
  lg: {
    wrapper: 'w-14 h-14',
    ring: 'border-[2.5px]',
    innerRing: 'inset-1.5 border-2',
    icon: 'w-7 h-7',
    glow: '-inset-1 bg-violet-500/25 blur-lg',
  },
  xl: {
    wrapper: 'w-20 h-20',
    ring: 'border-[3px]',
    innerRing: 'inset-2 border-2',
    icon: 'w-10 h-10',
    glow: '-inset-2 bg-violet-500/35 blur-xl',
  },
};

export const PyrowLoader: React.FC<PyrowLoaderProps> = ({
  size = 'md',
  label,
  className = '',
  fullScreen = false,
  overlay = false,
}) => {
  const s = SIZE_STYLES[size];

  const spinner = (
    <span
      role="status"
      aria-label={label || 'Loading'}
      className={`relative inline-flex items-center justify-center shrink-0 ${s.wrapper} ${className}`}
    >
      <span className={`absolute rounded-full pointer-events-none animate-pulse ${s.glow}`} />
      <span
        className={`absolute inset-0 rounded-full ${s.ring} border-violet-500/20 border-t-violet-500 border-r-purple-400 animate-spin`}
      />
      <span
        className={`absolute rounded-full ${s.innerRing} border-indigo-400/15 border-b-indigo-400 border-l-fuchsia-400 animate-pyrow-orbit-reverse`}
      />
      <img
        src="/assets/pyrow-icon-transparent.png"
        alt="Pyrow"
        draggable={false}
        className={`${s.icon} object-contain select-none animate-pyrow-breathe`}
      />
    </span>
  );

  if (overlay) {
    return (
      <div className="fixed inset-0 z-[120] bg-slate-950/65 dark:bg-black/75 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-150">
        <div className="flex flex-col items-center gap-4 px-7 py-6 rounded-3xl bg-white/95 dark:bg-[#0d091f]/95 border border-violet-500/25 shadow-2xl shadow-violet-950/40 max-w-xs w-full text-center">
          {spinner}
          {label && (
            <div className="space-y-1">
              <p className="text-xs font-mono font-bold tracking-wide text-slate-800 dark:text-zinc-100">
                {label}
              </p>
              <p className="text-[10px] font-mono text-slate-500 dark:text-zinc-400 animate-pulse">
                Please wait...
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#05030a] flex flex-col items-center justify-center gap-3.5 p-6">
        {spinner}
        {label && (
          <p className="text-xs font-mono tracking-wider text-slate-500 dark:text-zinc-400 animate-pulse">
            {label}
          </p>
        )}
      </div>
    );
  }

  if (label) {
    return (
      <span className="inline-flex items-center gap-2">
        {spinner}
        <span className="text-xs font-mono text-slate-500 dark:text-zinc-400">{label}</span>
      </span>
    );
  }

  return spinner;
};
