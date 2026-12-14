import type { PurchaseStatus } from '@/domain/enums/PurchaseStatus';

/** Cores por situação — mesmas do protótipo, com um ponto indicador. */
export const STATUS_STYLES: Record<PurchaseStatus, { badge: string; dot: string }> = {
  'A confirmar': { badge: 'bg-[#EEECE8] text-ink-soft ring-ink/10', dot: 'bg-ink-faint' },
  'Falta comprar': { badge: 'bg-terra-light text-terra-ink ring-terra/15', dot: 'bg-terra' },
  Cotado: { badge: 'bg-steel-light text-steel-ink ring-steel-ink/15', dot: 'bg-steel-ink' },
  Parcial: { badge: 'bg-amber-light text-amber-ink ring-amber/20', dot: 'bg-amber' },
  Comprado: { badge: 'bg-sage-light text-sage-ink ring-sage/20', dot: 'bg-sage' },
  'Não se aplica': { badge: 'bg-[#EEEEEE] text-[#555] ring-black/5', dot: 'bg-[#999]' },
};

export function statusClasses(status: PurchaseStatus) {
  return STATUS_STYLES[status] ?? STATUS_STYLES['A confirmar'];
}
