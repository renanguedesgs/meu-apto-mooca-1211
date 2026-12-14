import type { PurchasesOverviewDTO } from '@/application';
import { PurchaseStatus } from '@/domain/enums/PurchaseStatus';

export interface AmbientOverviewRow {
  ambient: string;
  href: string;
  items: number;
  quoted: number | null;
  paid: number | null;
  done: number;
  active: number;
  toConfirm: number;
  progress: number;
}

/** Panorama por cômodo (todos os ambientes), ordenado por número de itens. */
export function buildAmbientOverview(o: PurchasesOverviewDTO): AmbientOverviewRow[] {
  return o.ambients
    .map((ambient) => {
      const list = o.items.filter((i) => i.ambient === ambient);
      const active = list.filter((i) => i.status !== PurchaseStatus.NotApplicable);
      const quoted = active.filter((i) => i.quote !== null);
      const paid = list.filter((i) => i.paid !== null);
      return {
        ambient,
        href: `/compras?amb=${encodeURIComponent(ambient)}`,
        progress: active.length ? (100 * active.filter((i) => i.status === PurchaseStatus.Bought).length) / active.length : 0,
        items: list.length,
        quoted: quoted.length ? quoted.reduce((a, i) => a + (i.quote ?? 0), 0) : null,
        paid: paid.length ? paid.reduce((a, i) => a + (i.paid ?? 0), 0) : null,
        done: active.filter((i) => i.status === PurchaseStatus.Bought).length,
        active: active.length,
        toConfirm: active.filter((i) => i.status === PurchaseStatus.ToConfirm).length,
      };
    })
    .sort((a, b) => b.items - a.items || a.ambient.localeCompare(b.ambient, 'pt-BR'));
}

export interface QuoteTile {
  label: string;
  value: number;
  hint: string;
  href: string;
  tone: 'steel' | 'amber' | 'sage' | 'terra';
}

/** Atalhos de orçamento que pedem ação, cada um abrindo a lista filtrada. */
export function buildQuoteTiles(o: PurchasesOverviewDTO): QuoteTile[] {
  const p = o.quotePortfolio;
  const toChoose = o.items.filter(
    (i) => i.status !== 'Comprado' && i.status !== 'Não se aplica' && i.quotes.length > 1 && !i.quoteAnalysis.selectedId,
  ).length;
  return [
    { label: 'Sem orçamento', value: p.itemsWithoutQuotes, hint: 'Peça pelo menos 3', href: '/compras?foco=sem-orcamento', tone: 'steel' },
    { label: 'Só 1 orçamento', value: p.itemsWithSingleQuote, hint: 'Cote mais para comparar', href: '/compras?foco=um-orcamento', tone: 'sage' },
    { label: 'Falta escolher', value: toChoose, hint: 'Já tem 2+ orçamentos', href: '/compras?foco=escolher', tone: 'amber' },
    { label: 'Vencendo / vencidos', value: p.expiringSoon + p.expired, hint: 'Validade em até 7 dias', href: '/compras?foco=vencendo', tone: 'terra' },
  ];
}

/** Próximas ações: itens cotados/faltando comprar/parciais. */
export function buildNextActions(o: PurchasesOverviewDTO, limit = 5) {
  const order: Record<string, number> = { 'Falta comprar': 0, Parcial: 1, Cotado: 2 };
  return o.items
    .filter((i) => i.status in order)
    .sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9))
    .slice(0, limit);
}

/** Mês atual por extenso, ex.: "dezembro de 2026". */
export function currentMonthLabel(now = new Date()): string {
  return now.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'America/Sao_Paulo' });
}
