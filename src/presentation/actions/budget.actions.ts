'use server';

import { revalidatePath } from 'next/cache';
import type {
  ActionResult,
  BudgetItemDTO,
  BudgetItemInput,
  PurchaseSubItemInput,
  QuoteInput,
} from '@/application';
import { container } from '@/infrastructure/container';
import { runAuthed } from './runAction';

const str = (v: unknown) => String(v ?? '');

/** Executa a mutação, registra o ambiente como "acessado" e revalida as páginas. */
async function mutate(fn: (userId: string) => Promise<BudgetItemDTO>): Promise<ActionResult<BudgetItemDTO>> {
  const result = await runAuthed(async (user) => {
    const item = await fn(user.id);
    await container.recentAmbients().record(user.id, item.ambient);
    return item;
  });
  if (result.ok) revalidatePath('/', 'layout');
  return result;
}

/* ── Item ─────────────────────────────────────────────────────────────── */

export async function createBudgetItemAction(input: BudgetItemInput): Promise<ActionResult<BudgetItemDTO>> {
  return mutate((userId) => container.budgetItems().create(input, userId));
}

export async function updateBudgetItemAction(id: string, input: BudgetItemInput): Promise<ActionResult<BudgetItemDTO>> {
  return mutate((userId) => container.budgetItems().update(str(id), input, userId));
}

export async function deleteBudgetItemAction(id: string): Promise<ActionResult> {
  const result = await runAuthed(() => container.budgetItems().delete(str(id)));
  if (result.ok) revalidatePath('/', 'layout');
  return result;
}

/* ── Orçamentos ───────────────────────────────────────────────────────── */

export async function addQuoteAction(itemId: string, input: QuoteInput): Promise<ActionResult<BudgetItemDTO>> {
  return mutate((userId) => container.budgetItems().addQuote(str(itemId), input, userId));
}

export async function updateQuoteAction(itemId: string, quoteId: string, input: QuoteInput): Promise<ActionResult<BudgetItemDTO>> {
  return mutate((userId) => container.budgetItems().updateQuote(str(itemId), str(quoteId), input, userId));
}

export async function deleteQuoteAction(itemId: string, quoteId: string): Promise<ActionResult<BudgetItemDTO>> {
  return mutate((userId) => container.budgetItems().deleteQuote(str(itemId), str(quoteId), userId));
}

/** quoteId = null desmarca o escolhido. */
export async function selectQuoteAction(itemId: string, quoteId: string | null): Promise<ActionResult<BudgetItemDTO>> {
  return mutate((userId) => container.budgetItems().selectQuote(str(itemId), quoteId === null ? null : str(quoteId), userId));
}

/* ── Links (sub-itens) ────────────────────────────────────────────────── */

export async function addSubItemAction(itemId: string, input: PurchaseSubItemInput): Promise<ActionResult<BudgetItemDTO>> {
  return mutate((userId) => container.budgetItems().addSubItem(str(itemId), input, userId));
}

export async function updateSubItemAction(itemId: string, subItemId: string, input: PurchaseSubItemInput): Promise<ActionResult<BudgetItemDTO>> {
  return mutate((userId) => container.budgetItems().updateSubItem(str(itemId), str(subItemId), input, userId));
}

export async function deleteSubItemAction(itemId: string, subItemId: string): Promise<ActionResult<BudgetItemDTO>> {
  return mutate((userId) => container.budgetItems().deleteSubItem(str(itemId), str(subItemId), userId));
}

export async function toggleSubItemBoughtAction(itemId: string, subItemId: string, isBought: boolean): Promise<ActionResult<BudgetItemDTO>> {
  return mutate((userId) => container.budgetItems().setSubItemBought(str(itemId), str(subItemId), Boolean(isBought), userId));
}
