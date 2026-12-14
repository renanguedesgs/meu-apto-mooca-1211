import {
  AmbientSummarizer,
  BudgetItem,
  BudgetSummaryCalculator,
  Money,
  PurchaseSubItem,
  Quote,
  QuoteAnalyzer,
  Url,
  type BudgetSummary,
  type QuotePortfolio,
} from '@/domain';
import type { BackupItem } from '../dto/BackupDTO';
import type {
  BudgetItemDTO,
  BudgetSummaryDTO,
  PurchasesOverviewDTO,
  PurchaseSubItemDTO,
  QuoteBadge,
  QuoteDTO,
  QuotePortfolioDTO,
} from '../dto/BudgetItemDTO';
import type { IdGenerator } from '../ports/IdGenerator';
import type { ParsedBackupItem } from '../validation/backupSchema';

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

export function budgetItemToDTO(i: BudgetItem, today: string): BudgetItemDTO {
  const a = QuoteAnalyzer.analyze(i, today);
  const quotes: QuoteDTO[] = i.quotes.map((q) => {
    const badges: QuoteBadge[] = [];
    if (q.isSelected) badges.push('selected');
    if (a.cheapestId === q.id) badges.push('cheapest');
    if (a.fastestId === q.id) badges.push('fastest');
    if (a.expiredIds.includes(q.id)) badges.push('expired');
    else if (a.expiringSoonIds.includes(q.id)) badges.push('expiring');
    return {
      id: q.id,
      vendor: q.vendor,
      contact: q.contact,
      url: q.url?.value ?? null,
      host: q.url?.host ?? null,
      amount: q.amount.reais,
      shippingIncluded: q.shippingIncluded,
      installationIncluded: q.installationIncluded,
      leadTimeDays: q.leadTimeDays,
      paymentTerms: q.paymentTerms,
      validUntil: q.validUntil,
      receivedAt: q.receivedAt,
      notes: q.notes,
      isSelected: q.isSelected,
      daysUntilExpiry: q.daysUntilExpiry(today),
      aboveCheapest: a.min && i.quotes.length > 1 ? q.amount.minusFloorZero(a.min).reais : null,
      badges,
    };
  });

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
    quotes,
    quoteAnalysis: {
      count: a.count,
      min: reais(a.min),
      max: reais(a.max),
      average: reais(a.average),
      spread: reais(a.spread),
      spreadPercent: a.spreadPercent,
      selectedAboveCheapest: reais(a.selectedAboveCheapest),
      selectedId: a.selectedId,
      cheapestId: a.cheapestId,
      expiringSoon: a.expiringSoonIds.length,
      expired: a.expiredIds.length,
    },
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

export function portfolioToDTO(p: QuotePortfolio): QuotePortfolioDTO {
  return { ...p, comparedSpread: reais(p.comparedSpread) };
}

export function overviewToDTO(items: readonly BudgetItem[], today: string): PurchasesOverviewDTO {
  return {
    items: items.map((i) => budgetItemToDTO(i, today)),
    summary: summaryToDTO(BudgetSummaryCalculator.compute(items)),
    ambients: AmbientSummarizer.distinctAmbients(items),
    categories: [...new Set(items.map((i) => i.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    quotePortfolio: portfolioToDTO(QuoteAnalyzer.portfolio(items, today)),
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
    quotes: i.quotes.map((q) => ({
      id: q.id,
      vendor: q.vendor,
      contact: q.contact,
      url: q.url?.value ?? null,
      amount: q.amount.reais,
      shippingIncluded: q.shippingIncluded,
      installationIncluded: q.installationIncluded,
      leadTimeDays: q.leadTimeDays,
      paymentTerms: q.paymentTerms,
      validUntil: q.validUntil,
      receivedAt: q.receivedAt,
      notes: q.notes,
      isSelected: q.isSelected,
    })),
  };
}

const UUID_RE = /^[0-9a-f-]{36}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Backup validado → agregado de domínio (reidratação, sem invariantes de edição — igual ao protótipo).
 * Backups antigos (v1/v2) com "Orçado" manual viram um orçamento escolhido, como na migration 0002.
 */
export function backupItemToDomain(b: ParsedBackupItem, position: number, ids: IdGenerator): BudgetItem {
  const subItems = b.subItems.map((s, idx) =>
    PurchaseSubItem.restore({
      id: s.id && UUID_RE.test(s.id) ? s.id : ids.next(),
      name: s.name.trim(),
      url: Url.create(s.url, 'subItems'),
      quantity: s.qty,
      unitPrice: s.unitPrice === null ? null : Money.fromReais(s.unitPrice),
      isBought: s.isBought,
      position: idx,
    }),
  );

  let selectedSeen = false;
  let quotes = b.quotes.map((q, idx) => {
    const isSelected = q.isSelected && !selectedSeen;
    if (isSelected) selectedSeen = true;
    return Quote.restore({
      id: q.id && UUID_RE.test(q.id) ? q.id : ids.next(),
      vendor: q.vendor.trim(),
      contact: q.contact,
      url: q.url ? Url.create(q.url, 'quotes') : null,
      amount: Money.fromReais(q.amount),
      shippingIncluded: q.shippingIncluded,
      installationIncluded: q.installationIncluded,
      leadTimeDays: q.leadTimeDays,
      paymentTerms: q.paymentTerms,
      validUntil: DATE_RE.test(q.validUntil) ? q.validUntil : '',
      receivedAt: DATE_RE.test(q.receivedAt) ? q.receivedAt : '',
      notes: q.notes,
      isSelected,
      position: idx,
    });
  });

  let amountMode = b.amountMode;
  if (amountMode === 'auto' && subItems.length === 0) amountMode = 'quotes';
  if (amountMode === 'manual') {
    if (b.quote !== null && quotes.length === 0) {
      quotes = [
        Quote.restore({
          id: ids.next(),
          vendor: b.vendor || 'Fornecedor não informado',
          contact: '',
          url: null,
          amount: Money.fromReais(b.quote),
          shippingIncluded: false,
          installationIncluded: false,
          leadTimeDays: null,
          paymentTerms: '',
          validUntil: '',
          receivedAt: '',
          notes: 'Valor migrado do campo "Orçado" do backup.',
          isSelected: true,
          position: 0,
        }),
      ];
    }
    amountMode = 'quotes';
  }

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
    purchaseDate: DATE_RE.test(b.date) ? b.date : '',
    note: b.note,
    source: b.source,
    amountMode,
    subItems,
    quotes,
    position,
    updatedAt: null,
  });
}
