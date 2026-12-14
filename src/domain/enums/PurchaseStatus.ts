export const PURCHASE_STATUSES = [
  'A confirmar',
  'Falta comprar',
  'Cotado',
  'Parcial',
  'Comprado',
  'Não se aplica',
] as const;

export type PurchaseStatus = (typeof PURCHASE_STATUSES)[number];

export const PurchaseStatus = {
  ToConfirm: 'A confirmar',
  ToBuy: 'Falta comprar',
  Quoted: 'Cotado',
  Partial: 'Parcial',
  Bought: 'Comprado',
  NotApplicable: 'Não se aplica',
} as const satisfies Record<string, PurchaseStatus>;

/** Situações que contam como "pendentes" no resumo (regra do protótipo). */
export const PENDING_STATUSES: readonly PurchaseStatus[] = [
  PurchaseStatus.ToBuy,
  PurchaseStatus.Quoted,
  PurchaseStatus.Partial,
];

export function isPurchaseStatus(value: unknown): value is PurchaseStatus {
  return typeof value === 'string' && (PURCHASE_STATUSES as readonly string[]).includes(value);
}

export function isActiveStatus(status: PurchaseStatus): boolean {
  return status !== PurchaseStatus.NotApplicable;
}
