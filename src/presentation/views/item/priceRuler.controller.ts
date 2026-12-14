import type { QuoteDTO } from '@/application';
import { brl } from '@/presentation/lib/format';

export interface RulerMark {
  id: string;
  /** Posição na régua, 0–100 (%). */
  pct: number;
  vendor: string;
  price: string;
  selected: boolean;
  /** Linha da etiqueta, para não sobrepor marcas próximas (0 = mais perto da trena). */
  row: number;
}

const MIN_GAP = 22; // % de distância mínima entre etiquetas na mesma linha
const MAX_ROWS = 3;

/** Posiciona cada orçamento numa trena que vai do menor ao maior valor. */
export function buildRulerMarks(quotes: readonly QuoteDTO[]): { marks: RulerMark[]; rows: number; min: string; max: string } {
  const sorted = [...quotes].sort((a, b) => a.amount - b.amount);
  const min = sorted[0]?.amount ?? 0;
  const max = sorted[sorted.length - 1]?.amount ?? 0;
  const span = max - min;
  const lastInRow: number[] = [];
  const marks = sorted.map((q) => {
    const pct = span > 0 ? ((q.amount - min) / span) * 100 : 50;
    let row = lastInRow.findIndex((p) => pct - p >= MIN_GAP);
    if (row === -1) row = lastInRow.length < MAX_ROWS ? lastInRow.length : MAX_ROWS - 1;
    lastInRow[row] = pct;
    return { id: q.id, pct, vendor: q.vendor, price: brl(q.amount), selected: q.isSelected, row };
  });
  return { marks, rows: Math.max(1, lastInRow.length), min: brl(min), max: brl(max) };
}

/** Marcas da trena: 21 traços, com os de 25% em 25% mais longos. */
export const TICKS = Array.from({ length: 21 }, (_, i) => ({ pct: i * 5, major: i % 5 === 0 }));
