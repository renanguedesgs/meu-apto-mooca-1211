import type { BackupFileV3, BackupSerializer, BudgetItemDTO, ExportedFile } from '@/application';

const today = () => new Date().toISOString().slice(0, 10);

/** Aspas duplas + proteção contra injeção de fórmulas no Excel. */
function cell(value: unknown): string {
  let s = String(value ?? '');
  if (/^[=+@\t\r]/.test(s) || (/^-/.test(s) && !/^-?\d+([.,]\d+)?$/.test(s))) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

const brNumber = (n: number | null) => (n === null ? '' : n.toFixed(2).replace('.', ','));
const brQty = (n: number | null) => (n === null ? '' : String(n).replace('.', ','));

const HEADERS = [
  'Ambiente', 'Categoria', 'Item', 'Qtd prevista', 'Unidade', 'Qtd comprada', 'Situação',
  'Orçado R$', 'Pago R$', 'Fornecedor', 'Data', 'Observações', 'Fonte', 'Origem do orçado', 'Nº de orçamentos', 'Orçamentos', 'Links',
];

export class DefaultBackupSerializer implements BackupSerializer {
  toJson(backup: BackupFileV3): ExportedFile {
    return {
      filename: `mooca1211-backup-${today()}.json`,
      mimeType: 'application/json; charset=utf-8',
      content: JSON.stringify(backup, null, 2),
    };
  }

  toCsv(items: readonly BudgetItemDTO[]): ExportedFile {
    const rows = items.map((i) =>
      [
        i.ambient,
        i.category,
        i.name,
        brQty(i.plannedQuantity),
        i.unit,
        brQty(i.boughtQuantity),
        i.status,
        brNumber(i.quote),
        brNumber(i.paid),
        i.vendor,
        i.purchaseDate,
        i.note,
        i.source,
        i.amountMode === 'auto' ? 'Soma dos links' : i.amountMode === 'manual' ? 'Manual' : 'Orçamentos',
        String(i.quotes.length),
        [...i.quotes]
          .sort((a, b) => a.amount - b.amount)
          .map(
            (q) =>
              `${q.isSelected ? '★ ' : ''}${q.vendor}: R$ ${brNumber(q.amount)}` +
              (q.leadTimeDays !== null ? ` • ${q.leadTimeDays} dias` : '') +
              (q.paymentTerms ? ` • ${q.paymentTerms}` : '') +
              (q.validUntil ? ` • válido até ${q.validUntil}` : ''),
          )
          .join(' | '),
        i.subItems
          .map((s) => `${s.isBought ? '[x]' : '[ ]'} ${s.name} ×${brQty(s.quantity)}${s.total !== null ? ` = R$ ${brNumber(s.total)}` : ''} ${s.url}`)
          .join(' | '),
      ]
        .map(cell)
        .join(';'),
    );
    return {
      filename: `mooca1211-compras-${today()}.csv`,
      mimeType: 'text/csv; charset=utf-8',
      // BOM UTF-8 para o Excel PT-BR reconhecer acentos; separador ";"
      content: '﻿' + [HEADERS.map(cell).join(';'), ...rows].join('\r\n'),
    };
  }

  parse(text: string): unknown {
    return JSON.parse(text.replace(/^﻿/, ''));
  }
}
