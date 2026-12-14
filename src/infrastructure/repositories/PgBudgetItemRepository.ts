import type { Sql } from 'postgres';
import {
  BudgetItem,
  Money,
  PurchaseSubItem,
  Quote,
  Url,
  isPurchaseStatus,
  type BudgetItemRepository,
} from '@/domain';

interface ItemRow {
  id: string;
  name: string;
  ambient: string;
  category: string;
  planned_quantity: number | null;
  unit: string;
  bought_quantity: number | null;
  status: string;
  quote_cents: number | null;
  paid_cents: number | null;
  vendor: string;
  purchase_date: string | null;
  note: string;
  source: string;
  amount_mode: string;
  position: number;
  updated_at: Date;
}

interface SubRow {
  id: string;
  budget_item_id: string;
  name: string;
  url: string;
  quantity: number;
  unit_price_cents: number | null;
  is_bought: boolean;
  position: number;
}

interface QuoteRow {
  id: string;
  budget_item_id: string;
  vendor: string;
  contact: string;
  url: string | null;
  amount_cents: number;
  shipping_included: boolean;
  installation_included: boolean;
  lead_time_days: number | null;
  payment_terms: string;
  valid_until: string | null;
  received_at: string | null;
  notes: string;
  is_selected: boolean;
  position: number;
}

const money = (c: number | null) => (c === null ? null : Money.fromCents(c));

function toDomain(row: ItemRow, subs: SubRow[], quotes: QuoteRow[]): BudgetItem {
  return BudgetItem.restore({
    id: row.id,
    name: row.name,
    ambient: row.ambient,
    category: row.category,
    plannedQuantity: row.planned_quantity,
    unit: row.unit,
    boughtQuantity: row.bought_quantity,
    status: isPurchaseStatus(row.status) ? row.status : 'A confirmar',
    quote: money(row.quote_cents),
    paid: money(row.paid_cents),
    vendor: row.vendor,
    purchaseDate: row.purchase_date ?? '',
    note: row.note,
    source: row.source,
    amountMode: row.amount_mode === 'auto' ? 'auto' : row.amount_mode === 'manual' ? 'manual' : 'quotes',
    quotes: quotes.map((q) =>
      Quote.restore({
        id: q.id,
        vendor: q.vendor,
        contact: q.contact,
        url: q.url ? Url.create(q.url) : null,
        amount: Money.fromCents(q.amount_cents),
        shippingIncluded: q.shipping_included,
        installationIncluded: q.installation_included,
        leadTimeDays: q.lead_time_days,
        paymentTerms: q.payment_terms,
        validUntil: q.valid_until ?? '',
        receivedAt: q.received_at ?? '',
        notes: q.notes,
        isSelected: q.is_selected,
        position: q.position,
      }),
    ),
    position: row.position,
    updatedAt: row.updated_at,
    subItems: subs.map((s) =>
      PurchaseSubItem.restore({
        id: s.id,
        name: s.name,
        url: Url.create(s.url),
        quantity: s.quantity,
        unitPrice: money(s.unit_price_cents),
        isBought: s.is_bought,
        position: s.position,
      }),
    ),
  });
}

function toItemRow(i: BudgetItem, userId: string | null) {
  return {
    id: i.id,
    name: i.name,
    ambient: i.ambient,
    category: i.category,
    planned_quantity: i.plannedQuantity,
    unit: i.unit,
    bought_quantity: i.boughtQuantity,
    status: i.status,
    quote_cents: i.quote?.cents ?? null,
    paid_cents: i.paid?.cents ?? null,
    vendor: i.vendor,
    purchase_date: i.purchaseDate || null,
    note: i.note,
    source: i.source,
    amount_mode: i.amountMode,
    position: i.position,
    updated_by: userId,
  };
}

function toSubRows(i: BudgetItem) {
  return i.subItems.map((s, idx) => ({
    id: s.id,
    budget_item_id: i.id,
    name: s.name,
    url: s.url.value,
    quantity: s.quantity,
    unit_price_cents: s.unitPrice?.cents ?? null,
    is_bought: s.isBought,
    position: idx,
  }));
}

function toQuoteRows(i: BudgetItem) {
  return i.quotes.map((q, idx) => ({
    id: q.id,
    budget_item_id: i.id,
    vendor: q.vendor,
    contact: q.contact,
    url: q.url?.value ?? null,
    amount_cents: q.amount.cents,
    shipping_included: q.shippingIncluded,
    installation_included: q.installationIncluded,
    lead_time_days: q.leadTimeDays,
    payment_terms: q.paymentTerms,
    valid_until: q.validUntil || null,
    received_at: q.receivedAt || null,
    notes: q.notes,
    is_selected: q.isSelected,
    position: idx,
  }));
}

function groupBy<T extends { budget_item_id: string }>(rows: T[]): Map<string, T[]> {
  const m = new Map<string, T[]>();
  for (const r of rows) {
    const list = m.get(r.budget_item_id) ?? [];
    list.push(r);
    m.set(r.budget_item_id, list);
  }
  return m;
}

const ITEM_COLUMNS = [
  'id', 'name', 'ambient', 'category', 'planned_quantity', 'unit', 'bought_quantity', 'status',
  'quote_cents', 'paid_cents', 'vendor', 'purchase_date', 'note', 'source', 'amount_mode', 'position', 'updated_by',
] as const;

export class PgBudgetItemRepository implements BudgetItemRepository {
  constructor(private readonly sql: Sql) {}

  async findAll(): Promise<BudgetItem[]> {
    const [items, subs] = await Promise.all([
      this.sql<ItemRow[]>`
        select id, name, ambient, category, planned_quantity, unit, bought_quantity, status,
               quote_cents, paid_cents, vendor, purchase_date::text as purchase_date, note, source,
               amount_mode, position, updated_at
        from budget_items order by position, created_at`,
      this.sql<SubRow[]>`
        select id::text as id, budget_item_id, name, url, quantity, unit_price_cents, is_bought, position
        from purchase_sub_items order by budget_item_id, position`,
    ]);
    // Consulta sequencial: segura também com o pooler em modo transação.
    const quotes = await this.sql<QuoteRow[]>`
      select id::text as id, budget_item_id, vendor, contact, url, amount_cents, shipping_included,
               installation_included, lead_time_days, payment_terms, valid_until::text as valid_until,
               received_at::text as received_at, notes, is_selected, position
        from quotes order by budget_item_id, position`;
    const subsBy = groupBy(subs);
    const quotesBy = groupBy(quotes);
    return items.map((r) => toDomain(r, subsBy.get(r.id) ?? [], quotesBy.get(r.id) ?? []));
  }

  async findById(id: string): Promise<BudgetItem | null> {
    const [rows, subs] = await Promise.all([
      this.sql<ItemRow[]>`
        select id, name, ambient, category, planned_quantity, unit, bought_quantity, status,
               quote_cents, paid_cents, vendor, purchase_date::text as purchase_date, note, source,
               amount_mode, position, updated_at
        from budget_items where id = ${id}`,
      this.sql<SubRow[]>`
        select id::text as id, budget_item_id, name, url, quantity, unit_price_cents, is_bought, position
        from purchase_sub_items where budget_item_id = ${id} order by position`,
    ]);
    const row = rows[0];
    if (!row) return null;
    const quotes = await this.sql<QuoteRow[]>`
      select id::text as id, budget_item_id, vendor, contact, url, amount_cents, shipping_included,
               installation_included, lead_time_days, payment_terms, valid_until::text as valid_until,
               received_at::text as received_at, notes, is_selected, position
        from quotes where budget_item_id = ${id} order by position`;
    return toDomain(row, subs, quotes);
  }

  async save(item: BudgetItem, userId: string): Promise<void> {
    const row = toItemRow(item, userId);
    const subRows = toSubRows(item);
    const quoteRows = toQuoteRows(item);
    await this.sql.begin(async (tx) => {
      await tx`
        insert into budget_items ${tx(row, ...ITEM_COLUMNS)}
        on conflict (id) do update set
          name = excluded.name, ambient = excluded.ambient, category = excluded.category,
          planned_quantity = excluded.planned_quantity, unit = excluded.unit,
          bought_quantity = excluded.bought_quantity, status = excluded.status,
          quote_cents = excluded.quote_cents, paid_cents = excluded.paid_cents,
          vendor = excluded.vendor, purchase_date = excluded.purchase_date, note = excluded.note,
          source = excluded.source, amount_mode = excluded.amount_mode,
          updated_by = excluded.updated_by, updated_at = now()`;
      await tx`delete from purchase_sub_items where budget_item_id = ${item.id}`;
      if (subRows.length) await tx`insert into purchase_sub_items ${tx(subRows)}`;
      await tx`delete from quotes where budget_item_id = ${item.id}`;
      if (quoteRows.length) await tx`insert into quotes ${tx(quoteRows)}`;
    });
  }

  async delete(id: string): Promise<boolean> {
    const res = await this.sql`delete from budget_items where id = ${id}`;
    return res.count > 0;
  }

  async replaceAll(items: readonly BudgetItem[], userId: string): Promise<void> {
    const rows = items.map((i) => toItemRow(i, userId));
    const subRows = items.flatMap(toSubRows);
    const quoteRows = items.flatMap(toQuoteRows);
    await this.sql.begin(async (tx) => {
      await tx`delete from budget_items`;
      // Inserção em lotes para respeitar o limite de parâmetros do PostgreSQL.
      for (let i = 0; i < rows.length; i += 500) {
        await tx`insert into budget_items ${tx(rows.slice(i, i + 500), ...ITEM_COLUMNS)}`;
      }
      for (let i = 0; i < subRows.length; i += 1000) {
        await tx`insert into purchase_sub_items ${tx(subRows.slice(i, i + 1000))}`;
      }
      for (let i = 0; i < quoteRows.length; i += 500) {
        await tx`insert into quotes ${tx(quoteRows.slice(i, i + 500))}`;
      }
    });
  }

  async nextPosition(): Promise<number> {
    const [row] = await this.sql<{ next: number }[]>`select coalesce(max(position), -1)::int + 1 as next from budget_items`;
    return row?.next ?? 0;
  }
}
