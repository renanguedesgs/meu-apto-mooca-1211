import {
  AmbientSummarizer,
  BudgetItem,
  BudgetSummaryCalculator,
  DomainError,
  Money,
  PurchaseSubItem,
  Url,
  type BudgetItemRepository,
} from '@/domain';
import type { BudgetItemDTO, PurchasesOverviewDTO } from '../dto/BudgetItemDTO';
import type { BudgetItemInput } from '../dto/BudgetItemInput';
import { ApplicationError } from '../errors/ApplicationError';
import { budgetItemToDTO, summaryToDTO } from '../mappers/budgetItemMapper';
import type { IdGenerator } from '../ports/IdGenerator';
import { budgetItemInputSchema, parseOptionalQuantity } from '../validation/budgetItemSchema';

export class BudgetItemService {
  constructor(
    private readonly repo: BudgetItemRepository,
    private readonly ids: IdGenerator,
  ) {}

  async overview(): Promise<PurchasesOverviewDTO> {
    const items = await this.repo.findAll();
    return {
      items: items.map(budgetItemToDTO),
      summary: summaryToDTO(BudgetSummaryCalculator.compute(items)),
      ambients: AmbientSummarizer.distinctAmbients(items),
    };
  }

  async getById(id: string): Promise<BudgetItemDTO> {
    const item = await this.repo.findById(id);
    if (!item) throw new ApplicationError('Item não encontrado.', 'NOT_FOUND');
    return budgetItemToDTO(item);
  }

  /** Cria (sem id) ou atualiza (com id) um agrupamento e seus sub-itens. */
  async save(raw: BudgetItemInput, userId: string): Promise<BudgetItemDTO> {
    const parsed = budgetItemInputSchema.safeParse(raw);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      throw new ApplicationError(issue?.message ?? 'Dados inválidos.', 'VALIDATION', issue?.path[0]?.toString());
    }
    const input = parsed.data;

    let existing: BudgetItem | null = null;
    if (input.id) {
      existing = await this.repo.findById(input.id);
      if (!existing) throw new ApplicationError('Item não encontrado. Ele pode ter sido excluído.', 'NOT_FOUND');
    }

    try {
      const existingSubIds = new Set(existing?.subItems.map((s) => s.id) ?? []);
      const subItems = input.subItems.map((s, idx) => {
        const qty = parseOptionalQuantity(s.quantity) ?? 1;
        return PurchaseSubItem.create({
          id: s.id && existingSubIds.has(s.id) ? s.id : this.ids.next(),
          name: s.name,
          url: Url.create(s.url, 'subItems'),
          quantity: qty,
          unitPrice: Money.parse(s.unitPrice, 'subItems'),
          isBought: s.isBought,
          position: idx,
        });
      });

      const plannedQuantity = parseOptionalQuantity(input.plannedQuantity);
      const boughtQuantity = parseOptionalQuantity(input.boughtQuantity);

      const item = BudgetItem.create({
        id: existing?.id ?? this.ids.next(),
        name: input.name,
        ambient: input.ambient,
        category: input.category,
        plannedQuantity,
        unit: input.unit,
        boughtQuantity,
        status: input.status,
        quote: Money.parse(input.quote, 'quote'),
        paid: Money.parse(input.paid, 'paid'),
        vendor: input.vendor,
        purchaseDate: input.purchaseDate,
        note: input.note,
        source: input.source,
        amountMode: input.amountMode,
        subItems,
        position: existing?.position ?? (await this.repo.nextPosition()),
        updatedAt: new Date(),
      });

      await this.repo.save(item, userId);
      return budgetItemToDTO(item);
    } catch (e) {
      if (e instanceof DomainError) throw new ApplicationError(e.message, 'VALIDATION', e.field);
      throw e;
    }
  }

  async delete(id: string): Promise<void> {
    const removed = await this.repo.delete(id);
    if (!removed) throw new ApplicationError('Item não encontrado.', 'NOT_FOUND');
  }

  async setSubItemBought(itemId: string, subItemId: string, isBought: boolean, userId: string): Promise<BudgetItemDTO> {
    const item = await this.repo.findById(itemId);
    if (!item) throw new ApplicationError('Item não encontrado.', 'NOT_FOUND');
    try {
      const updated = item.toggleSubItemBought(subItemId, isBought);
      await this.repo.save(updated, userId);
      return budgetItemToDTO(updated);
    } catch (e) {
      if (e instanceof DomainError) throw new ApplicationError(e.message, 'VALIDATION');
      throw e;
    }
  }
}
