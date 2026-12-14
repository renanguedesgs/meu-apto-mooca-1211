import { cn } from '@/presentation/lib/cn';
import { getKpiCardView, type KpiCardProps } from './KpiCard.controller';

/** Card de resumo financeiro (com barra de progresso opcional). */
export function KpiCard(props: KpiCardProps) {
  const view = getKpiCardView(props);
  return (
    <article className="surface relative flex min-h-[132px] flex-col overflow-hidden p-4 sm:p-5">
      <span aria-hidden className={cn('absolute left-0 top-0 h-full w-1', view.accentClass)} />
      <p className="text-[12px] font-medium text-ink-muted">{props.label}</p>
      <strong
        className={cn(
          'num my-1.5 block font-display text-[22px] font-semibold tracking-tight sm:text-[27px]',
          view.isEmpty && 'text-ink-faint',
        )}
      >
        {props.value}
      </strong>
      {view.hasProgress && (
        <div
          className="mb-1.5 h-2 overflow-hidden rounded-full bg-paper-deep"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(view.progress)}
          aria-label={view.progressAria}
        >
          <span className={cn('block h-full rounded-full transition-[width] duration-700', view.barClass)} style={view.progressStyle} />
        </div>
      )}
      {props.hint && <p className="mt-auto text-[12px] leading-snug text-ink-muted">{props.hint}</p>}
    </article>
  );
}
