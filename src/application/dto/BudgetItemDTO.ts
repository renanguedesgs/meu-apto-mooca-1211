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

export type QuoteBadge = 'selected' | 'cheapest' | 'fastest' | 'expiring' | 'expired';

export interface QuoteDTO {
  id: string;
  vendor: string;
  contact: string;
  url: string | null;
  host: string | null;
  /** Reais */
  amount: number;
  shippingIncluded: boolean;
  installationIncluded: boolean;
  leadTimeDays: number | null;
  paymentTerms: string;
  validUntil: string;
  receivedAt: string;
  notes: string;
  isSelected: boolean;
  daysUntilExpiry: number | null;
  /** Quanto este orçamento custa a mais que o menor (reais). */
  aboveCheapest: number | null;
  badges: QuoteBadge[];
}

export interface QuoteAnalysisDTO {
  count: number;
  min: number | null;
  max: number | null;
  average: number | null;
  spread: number | null;
  spreadPercent: number | null;
  selectedAboveCheapest: number | null;
  selectedId: string | null;
  cheapestId: string | null;
  expiringSoon: number;
  expired: number;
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
  quotes: QuoteDTO[];
  quoteAnalysis: QuoteAnalysisDTO;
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

export interface QuotePortfolioDTO {
  itemsWithoutQuotes: number;
  itemsWithSingleQuote: number;
  itemsWithSelectedQuote: number;
  totalQuotes: number;
  comparedSpread: number | null;
  expiringSoon: number;
  expired: number;
}

export interface PurchasesOverviewDTO {
  items: BudgetItemDTO[];
  summary: BudgetSummaryDTO;
  ambients: string[];
  categories: string[];
  quotePortfolio: QuotePortfolioDTO;
}
