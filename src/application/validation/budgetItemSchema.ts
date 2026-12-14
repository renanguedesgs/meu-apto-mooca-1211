import { z } from 'zod';
import { PURCHASE_STATUSES } from '@/domain';

const text = (max: number) => z.string().trim().max(max, `Máximo de ${max} caracteres.`);
const date = z.union([z.literal(''), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data inválida.')]);

export const budgetItemInputSchema = z.object({
  name: text(200).min(1, 'Informe o nome do item.'),
  ambient: text(80).min(1, 'Informe o ambiente.'),
  category: text(80).min(1, 'Informe a categoria.'),
  plannedQuantity: text(20),
  unit: text(30),
  boughtQuantity: text(20),
  status: z.enum(PURCHASE_STATUSES, { message: 'Situação inválida.' }),
  amountMode: z.enum(['quotes', 'auto', 'manual']),
  quote: text(30),
  paid: text(30),
  vendor: text(120),
  purchaseDate: date,
  note: text(4000),
  source: text(500),
});

export const quoteInputSchema = z.object({
  vendor: text(120).min(1, 'Informe o fornecedor.'),
  contact: text(120),
  url: text(2048),
  amount: text(30).min(1, 'Informe o valor total do orçamento.'),
  shippingIncluded: z.boolean(),
  installationIncluded: z.boolean(),
  leadTimeDays: text(6),
  paymentTerms: text(200),
  validUntil: date,
  receivedAt: date,
  notes: text(2000),
  isSelected: z.boolean(),
});

export const subItemInputSchema = z.object({
  name: text(200).min(1, 'Informe o nome do item.'),
  url: text(2048).min(1, 'Informe o link.'),
  quantity: text(20),
  unitPrice: text(30),
  isBought: z.boolean(),
});

/** Quantidade opcional: '' → null; aceita vírgula decimal. NaN quando inválida (o domínio recusa). */
export function parseOptionalQuantity(raw: string): number | null {
  const v = raw.trim();
  if (!v) return null;
  const n = Number(v.replace(',', '.'));
  return Number.isFinite(n) ? n : Number.NaN;
}

export function parseOptionalInt(raw: string): number | null {
  const v = raw.trim();
  if (!v) return null;
  const n = Number(v);
  return Number.isInteger(n) ? n : Number.NaN;
}
