/**
 * Peça da referência técnica de marcenaria (lista R13).
 * Medidas nominais — não somam no financeiro e não equivalem à área de compra de chapas.
 */
export interface CarpentrySpec {
  id: number;
  position: number;
  ambient: string;
  assembly: string;
  code: string;
  quantity: number;
  dimA: number;
  dimB: number;
  /** Espessura em metros ("0.03") ou null quando a definir. */
  thicknessM: number | null;
  color: string;
  area: number;
  notes: string;
  validation: string;
}

export interface CarpentryTotals {
  rows: number;
  pieces: number;
  area: number;
}

export function computeCarpentryTotals(specs: readonly CarpentrySpec[]): CarpentryTotals {
  return {
    rows: specs.length,
    pieces: specs.reduce((a, s) => a + s.quantity, 0),
    area: Math.round(specs.reduce((a, s) => a + s.area, 0) * 10000) / 10000,
  };
}
