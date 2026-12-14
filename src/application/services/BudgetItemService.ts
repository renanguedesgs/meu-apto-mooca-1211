import {
  BudgetItem,
  DomainError,
  Money,
  PurchaseSubItem,
  Quote,
  Url,
  todayInSaoPaulo,
  type BudgetItemRepository,
} from '@/domain';
import type { BudgetItemDTO, PurchasesOverviewDTO } from '../dto/BudgetItemDTO';
import type { BudgetItemInput, PurchaseSubItemInput, QuoteInput } from '../dto/BudgetItemInput';
import { ApplicationError } from '../errors/ApplicationError';
import { budgetItemToDTO, overviewToDTO } from '../mappers/budgetItemMapper';
import type { IdGenerator } from '../ports/IdGenerator';
import {
  budgetItemInputSchema,
  parseOptionalInt,
  parseOptionalQuantity,
  quoteInputSchema,
  subItemInputSchema,
} from '../validation/budgetItemSchema';

type Schema<T> = { safeParse(v: unknown): { success: true; data: T } | { success: false; error: { issues: Array<{ message: string; path: PropertyKey[] }> } } };

function validate<T>(schema: Schema<T>, raw: unknown): T {
  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    throw new ApplicationError(issue?.message ?? 'Dados inválidos.', 'VALIDATION', issue?.path[0]?.toString());
  }
  return parsed.data;
}

/** Converte DomainError em ApplicationError (mensagem já pronta para a tela). */
async function domain<T>(fn: () => T | Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof DomainError) throw new ApplicationError(e.message, 'VALIDATION', e.field);
    throw e;
  }
}

export class BudgetItemService {
  constructor(
    private readonly repo: BudgetItemRepository,
    private readonly ids: IdGenerator,
  ) {}

  private today() {
    return todayInSaoPaulo();
  }

  private async load(id: string): Promise<BudgetItem> {
    const item = await this.repo.findById(String(id));
    if (!item) throw new ApplicationError('Item não encontrado. Ele pode ter sido excluído.', 'NOT_FOUND');
    return item;
  }

  private async persist(item: BudgetItem, userId: string): Promise<BudgetItemDTO> {
    await this.repo.save(item, userId);
    return budgetItemToDTO(item, this.today());
  }

  async overview(): Promise<PurchasesOverviewDTO> {
    return overviewToDTO(await this.repo.findAll(), this.today());
  }

  async getById(id: string): Promise<BudgetItemDTO | null> {
    const item = await this.repo.findById(String(id));
    return item ? budgetItemToDTO(item, this.today()) : null;
  }

  /* ── Item ──────────────────────────────────────────────────────────────── */

  private detailsFrom(input: BudgetItemInput) {
    const i = validate(budgetItemInputSchema, input);
    return {
      name: i.name,
      ambient: i.ambient,
      category: i.category,
      plannedQuantity: parseOptionalQuantity(i.plannedQuantity),
      unit: i.unit,
      boughtQuantity: parseOptionalQuantity(i.boughtQuantity),
      status: i.status,
      amountMode: i.amountMode,
      quote: i.amountMode === 'manual' ? Money.parse(i.quote, 'quote') : null,
      paid: Money.parse(i.paid, 'paid'),
      vendor: i.vendor,
      purchaseDate: i.purchaseDate,
      note: i.note,
      source: i.source,
    };
  }

  async create(input: BudgetItemInput, userId: string): Promise<BudgetItemDTO> {
    const position = await this.repo.nextPosition();
    const item = await domain(() =>
      BudgetItem.create({
        ...this.detailsFrom(input),
        id: this.ids.next(),
        subItems: [],
        quotes: [],
        position,
        updatedAt: new Date(),
      }),
    );
    return this.persist(item, userId);
  }

  async update(id: string, input: BudgetItemInput, userId: string): Promise<BudgetItemDTO> {
    const item = await this.load(id);
    const next = await domain(() => {
      const details = this.detailsFrom(input);
      // Fora do modo manual, o orçado vem dos orçamentos/links — mantém o valor atual até recalcular.
      return item.updateDetails({ ...details, quote: details.quote ?? item.quote });
    });
    return this.persist(next, userId);
  }

  async delete(id: string): Promise<void> {
    const removed = await this.repo.delete(String(id));
    if (!removed) throw new ApplicationError('Item não encontrado.', 'NOT_FOUND');
  }

  /* ── Orçamentos ────────────────────────────────────────────────────────── */

  private quoteFrom(input: QuoteInput, id: string): Quote {
    const q = validate(quoteInputSchema, input);
    const amount = Money.parse(q.amount, 'amount');
    if (!amount) throw new DomainError('Informe o valor total do orçamento.', 'amount');
    return Quote.create({
      id,
      vendor: q.vendor,
      contact: q.contact,
      url: q.url ? Url.create(q.url, 'url') : null,
      amount,
      shippingIncluded: q.shippingIncluded,
      installationIncluded: q.installationIncluded,
      leadTimeDays: parseOptionalInt(q.leadTimeDays),
      paymentTerms: q.paymentTerms,
      validUntil: q.validUntil,
      receivedAt: q.receivedAt,
      notes: q.notes,
      isSelected: q.isSelected,
      position: 0,
    });
  }

  async addQuote(itemId: string, input: QuoteInput, userId: string): Promise<BudgetItemDTO> {
    const item = await this.load(itemId);
    const next = await domain(() => item.addQuote(this.quoteFrom(input, this.ids.next())));
    return this.persist(next, userId);
  }

  async updateQuote(itemId: string, quoteId: string, input: QuoteInput, userId: string): Promise<BudgetItemDTO> {
    const item = await this.load(itemId);
    const current = item.quotes.find((q) => q.id === quoteId);
    if (!current) throw new ApplicationError('Orçamento não encontrado.', 'NOT_FOUND');
    const next = await domain(() =>
      item.replaceQuote(this.quoteFrom(input, current.id).withPosition(current.position)),
    );
    return this.persist(next, userId);
  }

  async deleteQuote(itemId: string, quoteId: string, userId: string): Promise<BudgetItemDTO> {
    const item = await this.load(itemId);
    return this.persist(await domain(() => item.removeQuote(String(quoteId))), userId);
  }

  async selectQuote(itemId: string, quoteId: string | null, userId: string): Promise<BudgetItemDTO> {
    const item = await this.load(itemId);
    return this.persist(await domain(() => item.selectQuote(quoteId)), userId);
  }

  /* ── Links (sub-itens) ─────────────────────────────────────────────────── */

  private subItemFrom(input: PurchaseSubItemInput, id: string, position: number): PurchaseSubItem {
    const s = validate(subItemInputSchema, input);
    return PurchaseSubItem.create({
      id,
      name: s.name,
      url: Url.create(s.url, 'url'),
      quantity: parseOptionalQuantity(s.quantity) ?? 1,
      unitPrice: Money.parse(s.unitPrice, 'unitPrice'),
      isBought: s.isBought,
      position,
    });
  }

  async addSubItem(itemId: string, input: PurchaseSubItemInput, userId: string): Promise<BudgetItemDTO> {
    const item = await this.load(itemId);
    const next = await domain(() => item.addSubItem(this.subItemFrom(input, this.ids.next(), item.subItems.length)));
    return this.persist(next, userId);
  }

  async updateSubItem(itemId: string, subItemId: string, input: PurchaseSubItemInput, userId: string): Promise<BudgetItemDTO> {
    const item = await this.load(itemId);
    const current = item.subItems.find((s) => s.id === subItemId);
    if (!current) throw new ApplicationError('Link não encontrado.', 'NOT_FOUND');
    const next = await domain(() => item.replaceSubItem(this.subItemFrom(input, current.id, current.position)));
    return this.persist(next, userId);
  }

  async deleteSubItem(itemId: string, subItemId: string, userId: string): Promise<BudgetItemDTO> {
    const item = await this.load(itemId);
    return this.persist(await domain(() => item.removeSubItem(String(subItemId))), userId);
  }

  async setSubItemBought(itemId: string, subItemId: string, isBought: boolean, userId: string): Promise<BudgetItemDTO> {
    const item = await this.load(itemId);
    return this.persist(await domain(() => item.toggleSubItemBought(String(subItemId), Boolean(isBought))), userId);
  }
}
