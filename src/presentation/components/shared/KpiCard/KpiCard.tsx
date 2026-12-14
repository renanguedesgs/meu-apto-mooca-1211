import { cn } from '@/presentation/lib/cn';
import { getKpiCardView, type KpiCardProps } from './KpiCard.controller';

/** Card de resumo financeiro (com barra de progresso opcional). */
export function KpiCard(props: KpiCardProps) {
  const view = getKpiCardView(props);
  return (
    <article className="surface relative flex min-h-[132px] flex-col overflow-hidden p-4 sm:p-5">
      <p className="text-[12px] font-medium text-ink-muted">{props.label}</p>
      <strong
        className={cn(
          'num my-1.5 block text-[22px] font-medium sm:text-[27px]',
          view.isEmpty && 'text-ink-faint',
        )}
      >
        {props.value}
      </strong>
      {view.hasProgress && (
        <div
          className="tape mb-1.5"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(view.progress)}
          aria-label={view.progressAria}
        >
          <span style={view.progressStyle} />
        </div>
      )}
      {props.hint && <p className="mt-auto text-[12px] leading-snug text-ink-muted">{props.hint}</p>}
    </article>
  );
}
