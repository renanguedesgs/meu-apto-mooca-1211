import type { QuoteBadge, QuoteDTO } from '@/application';
import { brl, formatDate, plural } from '@/presentation/lib/format';

/** A seleção usa o acento; os demais destaques são texto discreto com ponto de status. */
export const BADGE_META: Record<QuoteBadge, { label: string; dot: string }> = {
  selected: { label: 'Escolhido', dot: 'bg-white' },
  cheapest: { label: 'Menor preço', dot: 'bg-sage' },
  fastest: { label: 'Mais rápido', dot: 'bg-steel-ink' },
  expiring: { label: 'Vence logo', dot: 'bg-amber' },
  expired: { label: 'Vencido', dot: 'bg-terra' },
};

/** Link clicável para o contato: WhatsApp (telefone BR), e-mail ou nada. */
export function contactHref(contact: string): { href: string; label: string } | null {
  const c = contact.trim();
  if (!c) return null;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c)) return { href: `mailto:${c}`, label: 'Enviar e-mail' };
  const digits = c.replace(/\D/g, '');
  if (digits.length >= 10 && digits.length <= 13) {
    const full = digits.length <= 11 ? `55${digits}` : digits;
    return { href: `https://wa.me/${full}`, label: 'WhatsApp' };
  }
  return null;
}

export interface QuoteFact {
  label: string;
  value: string;
  tone?: 'good' | 'bad' | 'warn';
}

export function quoteFacts(q: QuoteDTO): QuoteFact[] {
  const facts: QuoteFact[] = [
    { label: 'Prazo', value: q.leadTimeDays === null ? 'Não informado' : plural(q.leadTimeDays, 'dia', 'dias') },
    { label: 'Frete', value: q.shippingIncluded ? 'Incluso' : 'Não incluso', tone: q.shippingIncluded ? 'good' : undefined },
    { label: 'Instalação', value: q.installationIncluded ? 'Inclusa' : 'Não inclusa', tone: q.installationIncluded ? 'good' : undefined },
    { label: 'Pagamento', value: q.paymentTerms || 'Não informado' },
  ];
  if (q.validUntil) {
    const d = q.daysUntilExpiry;
    const suffix = d === null ? '' : d < 0 ? ' (vencido)' : d === 0 ? ' (vence hoje)' : d <= 7 ? ` (faltam ${plural(d, 'dia', 'dias')})` : '';
    facts.push({ label: 'Validade', value: formatDate(q.validUntil) + suffix, tone: d !== null && d < 0 ? 'bad' : d !== null && d <= 7 ? 'warn' : undefined });
  }
  return facts;
}

export function aboveCheapestText(q: QuoteDTO): string | null {
  if (q.aboveCheapest === null) return null;
  return q.aboveCheapest === 0 ? 'Menor valor' : `+ ${brl(q.aboveCheapest)} que o menor`;
}
