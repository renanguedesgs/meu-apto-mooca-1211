import { z } from 'zod';
import { PURCHASE_STATUSES } from '@/domain';

const text = (max: number) => z.string().trim().max(max, `Máximo de ${max} caracteres.`);

export const purchaseSubItemInputSchema = z.object({
  id: z.string().max(64).optional(),
  name: text(200),
  url: text(2048),
  quantity: text(20),
  unitPrice: text(30),
  isBought: z.boolean(),
});

export const budgetItemInputSchema = z.object({
  id: z.string().max(64).optional(),
  name: text(200).min(1, 'Informe o nome do item.'),
  ambient: text(80).min(1, 'Informe o ambiente.'),
  category: text(80).min(1, 'Informe a categoria.'),
  plannedQuantity: text(20),
  unit: text(30),
  boughtQuantity: text(20),
  status: z.enum(PURCHASE_STATUSES, { message: 'Situação inválida.' }),
  quote: text(30),
  paid: text(30),
  vendor: text(120),
  purchaseDate: z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida.')]),
  note: text(4000),
  source: text(500),
  amountMode: z.enum(['manual', 'auto']),
  subItems: z.array(purchaseSubItemInputSchema).max(100),
});

export type ValidBudgetItemInput = z.infer<typeof budgetItemInputSchema>;

/** Quantidade opcional: '' → null; aceita vírgula decimal. */
export function parseOptionalQuantity(raw: string): number | null {
  const v = raw.trim();
  if (!v) return null;
  const n = Number(v.replace(',', '.'));
  return Number.isFinite(n) ? n : Number.NaN;
}
