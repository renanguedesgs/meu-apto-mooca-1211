import type { BudgetSummaryDTO } from '@/application';
import { KpiCard } from '@/presentation/components/shared/KpiCard';
import { brl } from '@/presentation/lib/format';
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
    <div role="note" className="flex items-start gap-3 rounded-xl border border-line bg-white px-4 py-3 text-sm text-ink-soft">
      <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber" />
      <p>{summary.notice}</p>
    </div>
  );
}

/** Versão compacta do resumo, para telas de trabalho como a lista de compras. */
export function SummaryStrip({ summary: s }: { summary: BudgetSummaryDTO }) {
  const items = [
    { label: 'Orçado', value: brl(s.quoted) },
    { label: 'Pago', value: brl(s.spent) },
    { label: 'Falta pagar', value: brl(s.remaining) },
    { label: 'Comprados', value: `${s.done} de ${s.active}` },
  ];
  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-4" aria-label="Resumo">
      {items.map((i) => (
        <div key={i.label} className="bg-white px-4 py-3">
          <dt className="text-xs text-ink-muted">{i.label}</dt>
          <dd className="num text-lg font-medium">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}
