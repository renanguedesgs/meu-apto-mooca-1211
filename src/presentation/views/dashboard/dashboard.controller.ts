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

/** Próximas ações: itens cotados/faltando comprar/parciais. */
export function buildNextActions(o: PurchasesOverviewDTO, limit = 5) {
  const order: Record<string, number> = { 'Falta comprar': 0, Parcial: 1, Cotado: 2 };
  return o.items
    .filter((i) => i.status in order)
    .sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9))
    .slice(0, limit);
}

export function greeting(now = new Date()): string {
  const h = Number(now.toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/Sao_Paulo' }));
  if (h < 12) return 'Bom dia';
  if (h < 18) return 'Boa tarde';
  return 'Boa noite';
}
