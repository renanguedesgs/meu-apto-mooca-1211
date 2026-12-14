'use client';

import type { QuoteDTO } from '@/application';
import { LoadingSpinner } from '@/presentation/components/shared/LoadingSpinner';
import { cn } from '@/presentation/lib/cn';
import { brl, formatDate } from '@/presentation/lib/format';
import { aboveCheapestText, BADGE_META, contactHref, quoteFacts } from './quoteCard.controller';

interface Props {
  quote: QuoteDTO;
  rank: number;
  pending: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

/** Um orçamento em formato de cartão comparável. */
export function QuoteCard({ quote: q, rank, pending, onSelect, onEdit, onDelete }: Props) {
  const contact = contactHref(q.contact);
  const diff = aboveCheapestText(q);
  return (
    <article
      className={cn(
        'flex h-full flex-col rounded-2xl border bg-white p-4 transition-colors sm:p-5',
        q.isSelected ? 'border-sage ring-1 ring-sage' : 'border-line',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="num text-xs text-ink-muted">{rank}º mais barato</p>
          <h3 className="truncate text-[17px] font-semibold leading-tight">{q.vendor}</h3>
        </div>
        <ul className="flex flex-col items-end gap-1">
          {q.badges.map((b) => (
            <li
              key={b}
              className={cn(
                'flex items-center gap-1.5 whitespace-nowrap text-xs',
                b === 'selected' ? 'rounded-md bg-sage px-2 py-0.5 font-medium text-white' : 'text-ink-soft',
              )}
            >
              <span aria-hidden className={cn('h-1.5 w-1.5 rounded-full', BADGE_META[b].dot)} />
              {BADGE_META[b].label}
            </li>
          ))}
        </ul>
      </div>

      <p className="num mt-2 text-[28px] font-medium leading-tight">{brl(q.amount)}</p>
      {diff && <p className={cn('num text-xs font-semibold', q.aboveCheapest === 0 ? 'text-sage-ink' : 'text-terra-ink')}>{diff}</p>}

      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
        {quoteFacts(q).map((f) => (
          <div key={f.label} className="min-w-0">
            <dt className="text-[11px] text-ink-muted">{f.label}</dt>
            <dd className={cn('break-words font-medium', f.tone === 'good' && 'text-sage-ink', f.tone === 'bad' && 'text-terra-ink', f.tone === 'warn' && 'text-amber-ink')} title={f.value}>
              {f.value}
            </dd>
          </div>
        ))}
      </dl>

      {q.notes && <p className="mt-3 line-clamp-3 rounded-lg bg-paper px-3 py-2 text-xs text-ink-soft" title={q.notes}>{q.notes}</p>}

      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
        {contact && <a href={contact.href} target="_blank" rel="noopener noreferrer" className="link">{contact.label}: {q.contact}</a>}
        {!contact && q.contact && <span className="text-ink-muted">Contato: {q.contact}</span>}
        {q.url && <a href={q.url} target="_blank" rel="noopener noreferrer" className="link">{q.host} ↗</a>}
        {q.receivedAt && <span className="text-ink-muted">Recebido em {formatDate(q.receivedAt)}</span>}
      </div>

      <div className="mt-auto flex flex-wrap gap-2 pt-4">
        <button
          type="button"
          onClick={onSelect}
          disabled={pending}
          className={cn('btn-sm flex-1', q.isSelected ? 'btn-secondary' : 'btn-primary')}
        >
          {pending ? <LoadingSpinner size="sm" tone={q.isSelected ? 'dark' : 'light'} /> : q.isSelected ? 'Desmarcar escolha' : 'Escolher este'}
        </button>
        <button type="button" onClick={onEdit} className="btn-secondary btn-sm">Editar</button>
        <button type="button" onClick={onDelete} className="btn-ghost btn-sm text-terra-ink" aria-label={`Excluir orçamento de ${q.vendor}`}>Excluir</button>
      </div>
    </article>
  );
}
