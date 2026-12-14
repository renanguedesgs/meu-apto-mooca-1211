import type { BudgetItemDTO, QuoteDTO } from '@/application';
import { brl, plural } from './format';

/** Explica de onde vem o valor "Orçado" do item, em linguagem simples. */
export function amountSourceLabel(i: BudgetItemDTO): string {
  if (i.amountMode === 'auto') return `Soma de ${plural(i.subItems.length, 'link', 'links')}`;
  if (i.amountMode === 'manual') return 'Valor digitado';
  const sel = i.quotes.find((q) => q.isSelected);
  if (sel) return `Escolhido: ${sel.vendor}`;
  if (i.quotes.length === 1) return '1 orçamento recebido';
  if (i.quotes.length > 1) return `Menor de ${i.quotes.length} orçamentos`;
  return 'Sem orçamento ainda';
}

export type ItemAlertTone = 'terra' | 'amber' | 'steel' | 'sage';

export interface ItemAlert {
  tone: ItemAlertTone;
  text: string;
}

/** Alertas curtos que ajudam a decidir o próximo passo do item. */
export function itemAlerts(i: BudgetItemDTO): ItemAlert[] {
  const out: ItemAlert[] = [];
  const open = i.status !== 'Comprado' && i.status !== 'Não se aplica';
  if (!open) return out;
  const a = i.quoteAnalysis;
  if (a.expired) out.push({ tone: 'terra', text: plural(a.expired, 'orçamento vencido', 'orçamentos vencidos') });
  if (a.expiringSoon) out.push({ tone: 'amber', text: plural(a.expiringSoon, 'orçamento vence logo', 'orçamentos vencem logo') });
  if (i.amountMode === 'quotes' && a.count === 0) out.push({ tone: 'steel', text: 'Peça orçamentos' });
  else if (i.amountMode === 'quotes' && a.count === 1) out.push({ tone: 'steel', text: 'Cote mais para comparar' });
  if (a.count > 1 && !a.selectedId) out.push({ tone: 'sage', text: 'Escolha um orçamento' });
  return out;
}

/** Cor do ponto de status de cada alerta (o texto fica neutro). */
export const ALERT_DOTS: Record<ItemAlertTone, string> = {
  terra: 'bg-terra',
  amber: 'bg-amber',
  steel: 'bg-steel-ink',
  sage: 'bg-sage',
};

export function sortQuotesByPrice(quotes: readonly QuoteDTO[]): QuoteDTO[] {
  return [...quotes].sort((a, b) => a.amount - b.amount || (a.leadTimeDays ?? 9999) - (b.leadTimeDays ?? 9999));
}

export function spreadSentence(i: BudgetItemDTO): string | null {
  const a = i.quoteAnalysis;
  if (a.count < 2 || a.spread === null) return null;
  return `Entre o mais barato e o mais caro há ${brl(a.spread)} de diferença${a.spreadPercent !== null ? ` (${Math.round(a.spreadPercent)}%)` : ''}`;
}
