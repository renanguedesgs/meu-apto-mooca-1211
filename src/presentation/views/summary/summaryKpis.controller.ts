import type { BudgetSummaryDTO } from '@/application';
import type { KpiCardProps } from '@/presentation/components/shared/KpiCard';
import { brl } from '@/presentation/lib/format';

/** Mesmos 4 cards e textos do protótipo. */
export function buildSummaryKpis(s: BudgetSummaryDTO): KpiCardProps[] {
  return [
    {
      label: 'Gasto registrado',
      value: brl(s.spent),
      hint: s.spentCount ? `${s.spentCount} registro(s) com valor informado` : 'Nenhum pagamento informado',
      tone: 'sage',
    },
    {
      label: 'Orçamentos cadastrados',
      value: brl(s.quoted),
      hint: `${s.activeWithoutPrice} itens ativos sem preço`,
      tone: 'default',
    },
    {
      label: 'Falta pagar (itens cotados)',
      value: brl(s.remaining),
      hint: 'Estimativa parcial, não total da obra',
      tone: 'terra',
    },
    {
      label: 'Compras concluídas',
      value: `${s.done} / ${s.active}`,
      hint: `${s.pending} pendentes • ${s.toConfirm} a confirmar`,
      tone: 'sage',
      progress: s.progressPercent,
      progressLabel: `${s.done} de ${s.active} itens ativos comprados`,
    },
  ];
}
