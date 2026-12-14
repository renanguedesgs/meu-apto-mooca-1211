import { z } from 'zod';
import { PURCHASE_STATUSES } from '@/domain';

const nonNegativeOrNull = z.number().finite().min(0).nullable();
const optText = (max: number) => z.string().max(max).optional().default('');

const backupSubItemSchema = z.object({
  id: z.string().max(64).optional(),
  name: z.string().min(1).max(200),
  url: z.string().min(1).max(2048),
  qty: z.number().finite().positive(),
  unitPrice: nonNegativeOrNull,
  isBought: z.boolean(),
});

const backupQuoteSchema = z.object({
  id: z.string().max(64).optional(),
  vendor: z.string().min(1).max(120),
  contact: optText(120),
  url: z.string().max(2048).nullable().optional().default(null),
  amount: z.number().finite().min(0),
  shippingIncluded: z.boolean().optional().default(false),
  installationIncluded: z.boolean().optional().default(false),
  leadTimeDays: z.number().int().min(0).max(3650).nullable().optional().default(null),
  paymentTerms: optText(200),
  validUntil: optText(10),
  receivedAt: optText(10),
  notes: optText(2000),
  isSelected: z.boolean().optional().default(false),
});

/**
 * Mesmas regras do importador do protótipo (id/name/amb string, status válido,
 * paid/quote/qty/bought nulos ou números finitos ≥ 0, ids únicos), mais os campos novos.
 */
const backupItemSchema = z.object({
  id: z.string().min(1).max(64),
  name: z.string().max(200),
  amb: z.string().max(80),
  cat: optText(80),
  qty: nonNegativeOrNull.optional().default(null),
  unit: optText(30),
  bought: nonNegativeOrNull.optional().default(null),
  status: z.enum(PURCHASE_STATUSES),
  quote: nonNegativeOrNull.optional().default(null),
  paid: nonNegativeOrNull.optional().default(null),
  vendor: optText(120),
  date: optText(10),
  note: optText(4000),
  source: optText(500),
  amountMode: z.enum(['manual', 'auto', 'quotes']).optional().default('manual'),
  subItems: z.array(backupSubItemSchema).max(100).optional().default([]),
  quotes: z.array(backupQuoteSchema).max(100).optional().default([]),
});

export const backupFileSchema = z
  .object({
    version: z.union([z.literal(1), z.literal(2), z.literal(3)]),
    items: z.array(backupItemSchema).max(5000),
  })
  .refine((d) => new Set(d.items.map((i) => i.id)).size === d.items.length, {
    message: 'IDs duplicados no backup.',
  });

export type ParsedBackup = z.infer<typeof backupFileSchema>;
export type ParsedBackupItem = ParsedBackup['items'][number];
