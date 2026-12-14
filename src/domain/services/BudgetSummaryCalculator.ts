import { PENDING_STATUSES, PurchaseStatus } from '../enums/PurchaseStatus';
import type { BudgetItem } from '../entities/BudgetItem';
import { Money } from '../value-objects/Money';

export interface BudgetSummary {
  /** Soma de "Já pago" de todos os itens com valor informado (inclusive "Não se aplica"). */
  spent: Money | null;
  spentCount: number;
  /** Soma de "Orçado" dos itens ativos com orçamento. */
  quoted: Money | null;
  quotedCount: number;
  activeWithoutPrice: number;
  /** Falta pagar dos itens cotados (estimativa parcial). */
  remaining: Money | null;
  done: number;
  active: number;
  pending: number;
  toConfirm: number;
  total: number;
  /** 0–100 */
  progressPercent: number;
}

/**
 * Serviço de domínio que reproduz exatamente as métricas do protótipo `index.html`.
 */
export const BudgetSummaryCalculator = {
  compute(items: readonly BudgetItem[]): BudgetSummary {
    const active = items.filter((i) => i.isActive);
    const paid = items.filter((i) => i.paid !== null);
    const quoted = active.filter((i) => i.quote !== null);
    const done = active.filter((i) => i.status === PurchaseStatus.Bought).length;
    const toConfirm = active.filter((i) => i.status === PurchaseStatus.ToConfirm).length;
    const pending = active.filter((i) => PENDING_STATUSES.includes(i.status)).length;

    // Regra original: entram no "falta pagar" os cotados que não estão "Comprado"
    // ou que, mesmo comprados, têm pagamento registrado (para refletir saldo real).
    const remainingBase = quoted.filter((i) => i.status !== PurchaseStatus.Bought || i.paid !== null);

    return {
      spent: paid.length ? Money.sum(paid.map((i) => i.paid)) : null,
      spentCount: paid.length,
      quoted: quoted.length ? Money.sum(quoted.map((i) => i.quote)) : null,
      quotedCount: quoted.length,
      activeWithoutPrice: active.length - quoted.length,
      remaining: remainingBase.length ? Money.sum(remainingBase.map((i) => i.remaining)) : null,
      done,
      active: active.length,
      pending,
      toConfirm,
      total: items.length,
      progressPercent: active.length ? (100 * done) / active.length : 0,
    };
  },

  noticeText(summary: BudgetSummary): string {
    return `${summary.toConfirm} item(ns) ainda sem situação de compra confirmada. Valores em orçamento não são pagamentos. Registre as compras reais e os valores já pagos para fechar o total.`;
  },
};
