const brlFmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const numFmt = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 });

/** R$ formatado ou "—" (mesma convenção do protótipo). */
export const brl = (n: number | null | undefined): string => (n == null ? '—' : brlFmt.format(n));

export const num = (n: number | null | undefined): string => (n == null ? '—' : numFmt.format(n));

/** Número para preencher inputs de dinheiro no padrão BR ("1234,56"). */
export const moneyInput = (n: number | null | undefined): string =>
  n == null ? '' : n.toFixed(2).replace('.', ',');

export const qtyInput = (n: number | null | undefined): string => (n == null ? '' : String(n).replace('.', ','));

export function formatDate(iso: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return y && m && d ? `${d}/${m}/${y}` : iso;
}

const rtf = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' });

export function relativeTime(iso: string, now: Date = new Date()): string {
  const diffSec = Math.round((new Date(iso).getTime() - now.getTime()) / 1000);
  const abs = Math.abs(diffSec);
  if (abs < 45) return 'agora há pouco';
  if (abs < 3600) return rtf.format(Math.round(diffSec / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), 'hour');
  if (abs < 86400 * 30) return rtf.format(Math.round(diffSec / 86400), 'day');
  return new Date(iso).toLocaleDateString('pt-BR');
}

export function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`;
}
