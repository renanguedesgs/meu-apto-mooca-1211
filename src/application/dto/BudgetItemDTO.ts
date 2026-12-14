import type { AmountMode, PurchaseStatus } from '@/domain';

export interface PurchaseSubItemDTO {
  id: string;
  name: string;
  url: string;
  host: string;
  quantity: number;
  /** Reais */
  unitPrice: number | null;
  /** Reais (quantidade × preço unitário) */
  total: number | null;
  isBought: boolean;
}

/** Visão serializável (Server → Client Components) de um item de orçamento. Valores em reais. */
export interface BudgetItemDTO {
  id: string;
  name: string;
  ambient: string;
  category: string;
  plannedQuantity: number | null;
  unit: string;
  boughtQuantity: number | null;
  status: PurchaseStatus;
  quote: number | null;
  paid: number | null;
  remaining: number | null;
  vendor: string;
  purchaseDate: string;
  note: string;
  source: string;
  amountMode: AmountMode;
  subItems: PurchaseSubItemDTO[];
  subItemsBought: number;
  updatedAt: string | null;
}

export interface BudgetSummaryDTO {
  spent: number | null;
  spentCount: number;
  quoted: number | null;
  quotedCount: number;
  activeWithoutPrice: number;
  remaining: number | null;
  done: number;
  active: number;
  pending: number;
  toConfirm: number;
  total: number;
  progressPercent: number;
  notice: string;
}

export interface PurchasesOverviewDTO {
  items: BudgetItemDTO[];
  summary: BudgetSummaryDTO;
  ambients: string[];
}
