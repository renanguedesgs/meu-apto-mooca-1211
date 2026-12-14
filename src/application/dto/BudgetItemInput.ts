/** Dados brutos vindos do formulário (strings, como digitado). Validados por zod + domínio. */
export interface PurchaseSubItemInput {
  id?: string;
  name: string;
  url: string;
  quantity: string;
  unitPrice: string;
  isBought: boolean;
}

export interface BudgetItemInput {
  id?: string;
  name: string;
  ambient: string;
  category: string;
  plannedQuantity: string;
  unit: string;
  boughtQuantity: string;
  status: string;
  quote: string;
  paid: string;
  vendor: string;
  purchaseDate: string;
  note: string;
  source: string;
  amountMode: 'manual' | 'auto';
  subItems: PurchaseSubItemInput[];
}
