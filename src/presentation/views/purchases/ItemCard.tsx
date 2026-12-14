import Link from 'next/link';
import type { BudgetItemDTO } from '@/application';
import { StatusBadge } from '@/presentation/components/shared/StatusBadge';
import { cn } from '@/presentation/lib/cn';
import { brl, num } from '@/presentation/lib/format';
import { ALERT_DOTS, amountSourceLabel, itemAlerts } from '@/presentation/lib/itemLabels';

/** Cartão de item na lista de compras: o essencial em 3 segundos de leitura. */
export function ItemCard({ item: i }: { item: BudgetItemDTO }) {
  const alerts = itemAlerts(i);
  return (
    <Link
      href={`/compras/${encodeURIComponent(i.id)}`}
      className="group flex h-full flex-col rounded-2xl border border-line bg-white p-4 transition-colors hover:border-sage/40 hover:border-line-strong"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold leading-snug group-hover:text-sage-ink">{i.name}</p>
          <p className="text-xs text-ink-muted">{i.category} • {num(i.plannedQuantity)} {i.unit}</p>
        </div>
        <StatusBadge status={i.status} />
      </div>

      <div className="mt-3">
        <p className="num text-2xl font-medium">{brl(i.quote)}</p>
        <p className="truncate text-xs text-ink-muted">{amountSourceLabel(i)}</p>
      </div>

      <dl className="num mt-3 grid grid-cols-3 gap-2 border-t border-line-soft pt-3 text-xs">
        <div><dt className="text-ink-muted">Pago</dt><dd className="font-semibold">{brl(i.paid)}</dd></div>
        <div><dt className="text-ink-muted">Orçamentos</dt><dd className="font-semibold">{i.quotes.length}</dd></div>
        <div><dt className="text-ink-muted">Links</dt><dd className="font-semibold">{i.subItems.length ? `${i.subItemsBought}/${i.subItems.length}` : '—'}</dd></div>
      </dl>

      {alerts.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1">
          {alerts.map((a) => (
            <li key={a.text} className="flex items-center gap-1.5 text-xs text-ink-soft">
              <span aria-hidden className={cn('h-1.5 w-1.5 rounded-full', ALERT_DOTS[a.tone])} />
              {a.text}
            </li>
          ))}
        </ul>
      )}
    </Link>
  );
}
