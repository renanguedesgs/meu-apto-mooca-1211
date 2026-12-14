import type { AmountMode, PurchaseStatus } from '@/domain';

/**
 * Formato de linha do backup. Os nomes de campo são idênticos ao protótipo `index.html`
 * (amb, cat, qty, bought, date…) para que backups antigos (v1) continuem importáveis.
 */
export interface BackupSubItem {
  id?: string;
  name: string;
  url: string;
  qty: number;
  unitPrice: number | null;
  isBought: boolean;
}

export interface BackupQuote {
  id?: string;
  vendor: string;
  contact: string;
  url: string | null;
  amount: number;
  shippingIncluded: boolean;
  installationIncluded: boolean;
  leadTimeDays: number | null;
  paymentTerms: string;
  validUntil: string;
  receivedAt: string;
  notes: string;
  isSelected: boolean;
}

export interface BackupItem {
  id: string;
  amb: string;
  cat: string;
  name: string;
  qty: number | null;
  unit: string;
  bought: number | null;
  status: PurchaseStatus;
  quote: number | null;
  paid: number | null;
  vendor: string;
  date: string;
  note: string;
  source: string;
  amountMode?: AmountMode;
  subItems?: BackupSubItem[];
  quotes?: BackupQuote[];
}

export interface BackupFileV3 {
  version: 3;
  app: 'mooca-1211-compras';
  exportedAt: string;
  items: BackupItem[];
}
