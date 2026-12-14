import type { BudgetSummaryDTO } from '@/application';
import { KpiCard } from '@/presentation/components/shared/KpiCard';
import { buildSummaryKpis } from './summaryKpis.controller';

export function SummaryKpis({ summary }: { summary: BudgetSummaryDTO }) {
  return (
    <section aria-label="Resumo financeiro" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {buildSummaryKpis(summary).map((k) => (
        <KpiCard key={k.label} {...k} />
      ))}
    </section>
  );
}

export function SummaryNotice({ summary }: { summary: BudgetSummaryDTO }) {
  return (
    <div role="note" className="flex gap-3 rounded-xl border border-amber-edge bg-amber-wash px-4 py-3.5 text-sm text-amber-ink">
      <span aria-hidden className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-amber text-[11px] font-bold text-white">!</span>
      <p>{summary.notice}</p>
    </div>
  );
}
