import type { BudgetItemDTO } from '@/application';
import { isPurchaseStatus, type PurchaseStatus } from '@/domain/enums/PurchaseStatus';

/** Atalhos de foco para achar o que precisa de ação. */
export const FOCUS_OPTIONS = [
  { id: '', label: 'Todos' },
  { id: 'sem-orcamento', label: 'Sem orçamento' },
  { id: 'um-orcamento', label: 'Só 1 orçamento' },
  { id: 'escolher', label: 'Falta escolher' },
  { id: 'vencendo', label: 'Orçamento vencendo' },
] as const;

export type Focus = (typeof FOCUS_OPTIONS)[number]['id'];

export interface PurchaseFilters {
  q: string;
  amb: string;
  status: PurchaseStatus | '';
  focus: Focus;
}

const isFocus = (v: string): v is Focus => FOCUS_OPTIONS.some((o) => o.id === v);

export function parseFilters(params: Record<string, string | string[] | undefined>): PurchaseFilters {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
  const status = first(params.status);
  const focus = first(params.foco);
  return {
    q: first(params.q).slice(0, 100),
    amb: first(params.amb).slice(0, 80),
    status: isPurchaseStatus(status) ? status : '',
    focus: isFocus(focus) ? focus : '',
  };
}

const isOpen = (i: BudgetItemDTO) => i.status !== 'Comprado' && i.status !== 'Não se aplica';

function matchesFocus(i: BudgetItemDTO, focus: Focus): boolean {
  switch (focus) {
    case 'sem-orcamento':
      return isOpen(i) && i.amountMode === 'quotes' && i.quotes.length === 0;
    case 'um-orcamento':
      return isOpen(i) && i.quotes.length === 1;
    case 'escolher':
      return isOpen(i) && i.quotes.length > 1 && !i.quoteAnalysis.selectedId;
    case 'vencendo':
      return isOpen(i) && i.quoteAnalysis.expiringSoon + i.quoteAnalysis.expired > 0;
    default:
      return true;
  }
}

/** Busca do protótipo (nome, ambiente, categoria, fornecedor, observações) + links e fornecedores dos orçamentos. */
export function filterItems(items: readonly BudgetItemDTO[], f: PurchaseFilters): BudgetItemDTO[] {
  const q = f.q.toLowerCase().trim();
  return items.filter(
    (i) =>
      (!f.amb || i.ambient === f.amb) &&
      (!f.status || i.status === f.status) &&
      matchesFocus(i, f.focus) &&
      (!q ||
        [i.name, i.ambient, i.category, i.vendor, i.note, ...i.subItems.map((s) => s.name), ...i.quotes.map((x) => x.vendor)]
          .join(' ')
          .toLowerCase()
          .includes(q)),
  );
}

export function filtersToSearch(f: PurchaseFilters): string {
  const p = new URLSearchParams();
  if (f.q) p.set('q', f.q);
  if (f.amb) p.set('amb', f.amb);
  if (f.status) p.set('status', f.status);
  if (f.focus) p.set('foco', f.focus);
  const s = p.toString();
  return s ? `?${s}` : '';
}

export interface AmbientGroup {
  ambient: string;
  items: BudgetItemDTO[];
  quoted: number | null;
  paid: number | null;
  done: number;
  active: number;
}

/** Agrupa os itens filtrados por ambiente, na ordem alfabética dos ambientes. */
export function groupByAmbient(items: readonly BudgetItemDTO[], order: readonly string[]): AmbientGroup[] {
  return order
    .map((ambient) => {
      const list = items.filter((i) => i.ambient === ambient);
      const active = list.filter((i) => i.status !== 'Não se aplica');
      const quoted = active.filter((i) => i.quote !== null);
      const paid = list.filter((i) => i.paid !== null);
      return {
        ambient,
        items: list,
        quoted: quoted.length ? quoted.reduce((s, i) => s + (i.quote ?? 0), 0) : null,
        paid: paid.length ? paid.reduce((s, i) => s + (i.paid ?? 0), 0) : null,
        done: active.filter((i) => i.status === 'Comprado').length,
        active: active.length,
      };
    })
    .filter((g) => g.items.length > 0);
}
