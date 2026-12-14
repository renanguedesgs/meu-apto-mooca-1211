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
}

export interface BackupFileV2 {
  version: 2;
  app: 'mooca-1211-compras';
  exportedAt: string;
  items: BackupItem[];
}
