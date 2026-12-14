import type { BudgetItem } from '../entities/BudgetItem';
import { Quote } from '../entities/Quote';
import { PurchaseStatus } from '../enums/PurchaseStatus';
import { Money } from '../value-objects/Money';

/** Validade que já merece alerta (dias). */
export const EXPIRY_WARNING_DAYS = 7;

export interface QuoteAnalysis {
  count: number;
  min: Money | null;
  max: Money | null;
  average: Money | null;
  /** Diferença entre o mais caro e o mais barato. */
  spread: Money | null;
  /** spread / max × 100 */
  spreadPercent: number | null;
  cheapestId: string | null;
  fastestId: string | null;
  selectedId: string | null;
  /** Quanto o escolhido custa a mais que o menor orçamento (0 quando o escolhido é o menor). */
  selectedAboveCheapest: Money | null;
  expiringSoonIds: string[];
  expiredIds: string[];
}

export interface QuotePortfolio {
  /** Itens ativos, ainda não comprados, sem nenhum orçamento. */
  itemsWithoutQuotes: number;
  /** Itens com apenas 1 orçamento (vale cotar mais). */
  itemsWithSingleQuote: number;
  itemsWithSelectedQuote: number;
  totalQuotes: number;
  /** Σ (mais caro − mais barato) dos itens com 2+ orçamentos: quanto a comparação já evitou. */
  comparedSpread: Money | null;
  /** Orçamentos vencendo em até 7 dias, em itens ainda não comprados. */
  expiringSoon: number;
  expired: number;
}

const isOpen = (i: BudgetItem) =>
  i.isActive && i.status !== PurchaseStatus.Bought;

export const QuoteAnalyzer = {
  analyze(item: BudgetItem, today: string): QuoteAnalysis {
    const qs = item.quotes;
    if (!qs.length) {
      return {
        count: 0, min: null, max: null, average: null, spread: null, spreadPercent: null,
        cheapestId: null, fastestId: null, selectedId: null, selectedAboveCheapest: null,
        expiringSoonIds: [], expiredIds: [],
      };
    }
    const cheapest = Quote.cheapest(qs);
    const expensive = qs.reduce((a, q) => (q.amount.cents > a.amount.cents ? q : a));
    const withLead = qs.filter((q) => q.leadTimeDays !== null);
    const fastest =
      qs.length > 1 && withLead.length
        ? withLead.reduce((a, q) => ((q.leadTimeDays ?? 0) < (a.leadTimeDays ?? 0) ? q : a))
        : null;
    const selected = qs.find((q) => q.isSelected) ?? null;
    const min = cheapest?.amount ?? null;
    const max = expensive.amount;
    const spread = min ? max.minusFloorZero(min) : null;
    const expiring: string[] = [];
    const expired: string[] = [];
    for (const q of qs) {
      const d = q.daysUntilExpiry(today);
      if (d === null) continue;
      if (d < 0) expired.push(q.id);
      else if (d <= EXPIRY_WARNING_DAYS) expiring.push(q.id);
    }
    return {
      count: qs.length,
      min,
      max,
      average: Money.fromCents(Math.round(Quote.total(qs).cents / qs.length)),
      spread: qs.length > 1 ? spread : null,
      spreadPercent: qs.length > 1 && max.cents > 0 && spread ? (100 * spread.cents) / max.cents : null,
      cheapestId: qs.length > 1 ? cheapest?.id ?? null : null,
      fastestId: fastest?.id ?? null,
      selectedId: selected?.id ?? null,
      selectedAboveCheapest: selected && min ? selected.amount.minusFloorZero(min) : null,
      expiringSoonIds: expiring,
      expiredIds: expired,
    };
  },

  portfolio(items: readonly BudgetItem[], today: string): QuotePortfolio {
    const open = items.filter(isOpen);
    const spreads = items
      .filter((i) => i.isActive && i.quotes.length > 1)
      .map((i) => QuoteAnalyzer.analyze(i, today).spread);
    let expiringSoon = 0;
    let expired = 0;
    for (const i of open) {
      const a = QuoteAnalyzer.analyze(i, today);
      expiringSoon += a.expiringSoonIds.length;
      expired += a.expiredIds.length;
    }
    return {
      itemsWithoutQuotes: open.filter((i) => i.quotes.length === 0 && i.amountMode === 'quotes').length,
      itemsWithSingleQuote: open.filter((i) => i.quotes.length === 1).length,
      itemsWithSelectedQuote: items.filter((i) => i.selectedQuote).length,
      totalQuotes: items.reduce((a, i) => a + i.quotes.length, 0),
      comparedSpread: spreads.length ? Money.sum(spreads) : null,
      expiringSoon,
      expired,
    };
  },
};

/** Data de hoje (yyyy-mm-dd) no fuso de São Paulo. */
export function todayInSaoPaulo(now: Date = new Date()): string {
  return now.toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
}
