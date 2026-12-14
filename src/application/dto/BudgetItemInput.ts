/** Dados brutos vindos dos formulários (strings, como digitado). Validados por zod + domínio. */

export interface BudgetItemInput {
  name: string;
  ambient: string;
  category: string;
  plannedQuantity: string;
  unit: string;
  boughtQuantity: string;
  status: string;
  amountMode: 'quotes' | 'auto' | 'manual';
  /** Usado só no modo manual. */
  quote: string;
  /** Ignorado no modo "somar links". */
  paid: string;
  /** Usado quando nenhum orçamento foi escolhido. */
  vendor: string;
  purchaseDate: string;
  note: string;
  source: string;
}

export interface QuoteInput {
  vendor: string;
  contact: string;
  url: string;
  amount: string;
  shippingIncluded: boolean;
  installationIncluded: boolean;
  leadTimeDays: string;
  paymentTerms: string;
  validUntil: string;
  receivedAt: string;
  notes: string;
  isSelected: boolean;
}

export interface PurchaseSubItemInput {
  name: string;
  url: string;
  quantity: string;
  unitPrice: string;
  isBought: boolean;
}
