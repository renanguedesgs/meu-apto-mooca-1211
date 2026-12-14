import {
  BudgetItem,
  BudgetSummaryCalculator,
  Money,
  PurchaseSubItem,
  Url,
  type BudgetSummary,
} from '@/domain';
import type { BackupItem } from '../dto/BackupDTO';
import type { BudgetItemDTO, BudgetSummaryDTO, PurchaseSubItemDTO } from '../dto/BudgetItemDTO';
import type { ParsedBackupItem } from '../validation/backupSchema';
import type { IdGenerator } from '../ports/IdGenerator';

const reais = (m: Money | null): number | null => (m ? m.reais : null);

export function subItemToDTO(s: PurchaseSubItem): PurchaseSubItemDTO {
  return {
    id: s.id,
    name: s.name,
    url: s.url.value,
    host: s.url.host,
    quantity: s.quantity,
    unitPrice: reais(s.unitPrice),
    total: reais(s.total),
    isBought: s.isBought,
  };
}

export function budgetItemToDTO(i: BudgetItem): BudgetItemDTO {
  return {
    id: i.id,
    name: i.name,
    ambient: i.ambient,
    category: i.category,
    plannedQuantity: i.plannedQuantity,
    unit: i.unit,
    boughtQuantity: i.boughtQuantity,
    status: i.status,
    quote: reais(i.quote),
    paid: reais(i.paid),
    remaining: reais(i.remaining),
    vendor: i.vendor,
    purchaseDate: i.purchaseDate,
    note: i.note,
    source: i.source,
    amountMode: i.amountMode,
    subItems: i.subItems.map(subItemToDTO),
    subItemsBought: i.subItemsBoughtCount,
    updatedAt: i.updatedAt ? i.updatedAt.toISOString() : null,
  };
}

export function summaryToDTO(s: BudgetSummary): BudgetSummaryDTO {
  return {
    spent: reais(s.spent),
    spentCount: s.spentCount,
    quoted: reais(s.quoted),
    quotedCount: s.quotedCount,
    activeWithoutPrice: s.activeWithoutPrice,
    remaining: reais(s.remaining),
    done: s.done,
    active: s.active,
    pending: s.pending,
    toConfirm: s.toConfirm,
    total: s.total,
    progressPercent: s.progressPercent,
    notice: BudgetSummaryCalculator.noticeText(s),
  };
}

export function budgetItemToBackup(i: BudgetItem): BackupItem {
  return {
    id: i.id,
    amb: i.ambient,
    cat: i.category,
    name: i.name,
    qty: i.plannedQuantity,
    unit: i.unit,
    bought: i.boughtQuantity,
    status: i.status,
    quote: reais(i.quote),
    paid: reais(i.paid),
    vendor: i.vendor,
    date: i.purchaseDate,
    note: i.note,
    source: i.source,
    amountMode: i.amountMode,
    subItems: i.subItems.map((s) => ({
      id: s.id,
      name: s.name,
      url: s.url.value,
      qty: s.quantity,
      unitPrice: reais(s.unitPrice),
      isBought: s.isBought,
    })),
  };
}

/** Backup validado → agregado de domínio (reidratação, sem invariantes de edição — igual ao protótipo). */
export function backupItemToDomain(b: ParsedBackupItem, position: number, ids: IdGenerator): BudgetItem {
  const subItems = b.subItems.map((s, idx) =>
    PurchaseSubItem.restore({
      id: s.id && /^[0-9a-f-]{36}$/i.test(s.id) ? s.id : ids.next(),
      name: s.name.trim(),
      url: Url.create(s.url, 'subItems'),
      quantity: s.qty,
      unitPrice: s.unitPrice === null ? null : Money.fromReais(s.unitPrice),
      isBought: s.isBought,
      position: idx,
    }),
  );
  return BudgetItem.restore({
    id: b.id,
    name: b.name,
    ambient: b.amb,
    category: b.cat || 'Sem categoria',
    plannedQuantity: b.qty,
    unit: b.unit,
    boughtQuantity: b.bought,
    status: b.status,
    quote: b.quote === null ? null : Money.fromReais(b.quote),
    paid: b.paid === null ? null : Money.fromReais(b.paid),
    vendor: b.vendor,
    purchaseDate: /^\d{4}-\d{2}-\d{2}$/.test(b.date) ? b.date : '',
    note: b.note,
    source: b.source,
    amountMode: b.amountMode === 'auto' && subItems.length > 0 ? 'auto' : 'manual',
    subItems,
    position,
    updatedAt: null,
  });
}
