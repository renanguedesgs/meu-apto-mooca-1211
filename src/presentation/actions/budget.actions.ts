'use server';

import { revalidatePath } from 'next/cache';
import type { ActionResult, BudgetItemDTO, BudgetItemInput } from '@/application';
import { container } from '@/infrastructure/container';
import { runAuthed } from './runAction';

export async function saveBudgetItemAction(input: BudgetItemInput): Promise<ActionResult<BudgetItemDTO>> {
  const result = await runAuthed(async (user) => {
    const saved = await container.budgetItems().save(input, user.id);
    await container.recentAmbients().record(user.id, saved.ambient);
    return saved;
  });
  if (result.ok) revalidatePath('/', 'layout');
  return result;
}

export async function deleteBudgetItemAction(id: string): Promise<ActionResult> {
  const result = await runAuthed(async () => {
    if (typeof id !== 'string' || !id) throw new Error('id inválido');
    await container.budgetItems().delete(id);
  });
  if (result.ok) revalidatePath('/', 'layout');
  return result;
}

export async function toggleSubItemBoughtAction(
  itemId: string,
  subItemId: string,
  isBought: boolean,
): Promise<ActionResult<BudgetItemDTO>> {
  const result = await runAuthed((user) =>
    container.budgetItems().setSubItemBought(String(itemId), String(subItemId), Boolean(isBought), user.id),
  );
  if (result.ok) revalidatePath('/', 'layout');
  return result;
}
