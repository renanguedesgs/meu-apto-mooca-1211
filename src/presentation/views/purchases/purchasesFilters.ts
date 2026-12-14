import type { BudgetItemDTO } from '@/application';
import { isPurchaseStatus, type PurchaseStatus } from '@/domain/enums/PurchaseStatus';

export interface PurchaseFilters {
  q: string;
  amb: string;
  status: PurchaseStatus | '';
}

export function parseFilters(params: Record<string, string | string[] | undefined>): PurchaseFilters {
  const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? '';
  const status = first(params.status);
  return { q: first(params.q).slice(0, 100), amb: first(params.amb).slice(0, 80), status: isPurchaseStatus(status) ? status : '' };
}

/** Mesma busca do protótipo (nome, ambiente, categoria, fornecedor, observações) + nomes dos sub-itens. */
export function filterItems(items: readonly BudgetItemDTO[], f: PurchaseFilters): BudgetItemDTO[] {
  const q = f.q.toLowerCase().trim();
  return items.filter(
    (i) =>
      (!f.amb || i.ambient === f.amb) &&
      (!f.status || i.status === f.status) &&
      (!q ||
        [i.name, i.ambient, i.category, i.vendor, i.note, ...i.subItems.map((s) => s.name)]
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
  const s = p.toString();
  return s ? `?${s}` : '';
}
