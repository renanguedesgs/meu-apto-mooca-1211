import { cn } from '@/presentation/lib/cn';
import { SKELETON_ROW_WIDTHS, spinnerClasses, type SpinnerSize } from './LoadingSpinner.variants';

interface LoadingSpinnerProps {
  size?: SpinnerSize;
  tone?: 'dark' | 'light';
  label?: string;
  className?: string;
}

/** Indicador de carregamento para botões e mutações. */
export function LoadingSpinner({ size = 'md', tone = 'dark', label, className }: LoadingSpinnerProps) {
  return (
    <span role="status" aria-live="polite" className={cn('inline-flex items-center gap-2', className)}>
      <span aria-hidden className={spinnerClasses(size, tone)} />
      {label ? <span className={cn('text-sm', tone === 'light' ? 'text-white' : 'text-ink-muted')}>{label}</span> : <span className="sr-only">Carregando…</span>}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return (
    <div className={cn('relative overflow-hidden rounded-md bg-paper-deep', className)}>
      <div className="absolute inset-0 -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/60 to-transparent" />
    </div>
  );
}

/** Esqueleto de página inteira usado em loading.tsx. */
export function PageSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Carregando página">
      <div className="space-y-3 border-b-[3px] border-ink/80 pb-6">
        <Skeleton className="h-3 w-48" />
        <Skeleton className="h-10 w-80 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="surface space-y-3 p-5">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-7 w-32" />
            <Skeleton className="h-3 w-20" />
          </div>
        ))}
      </div>
      <div className="surface space-y-4 p-5">
        {SKELETON_ROW_WIDTHS.map((w, i) => (
          <Skeleton key={i} className={cn('h-4', w)} />
        ))}
      </div>
      <span className="sr-only">Carregando…</span>
    </div>
  );
}
