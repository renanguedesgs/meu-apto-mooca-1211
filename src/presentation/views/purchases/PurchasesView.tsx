'use client';

import type { PurchasesOverviewDTO } from '@/application';
import { AmbientIllustration } from '@/presentation/components/shared/AmbientIllustration';
import { BudgetItemModal } from '@/presentation/components/shared/BudgetItemModal';
import { PageHeader } from '@/presentation/components/shared/PageHeader';
import { cn } from '@/presentation/lib/cn';
import { brl, plural } from '@/presentation/lib/format';
import { SummaryStrip } from '../summary/SummaryKpis';
import { ItemCard } from './ItemCard';
import type { PurchaseFilters } from './purchasesFilters';
import { usePurchasesView } from './usePurchasesView';

type View = ReturnType<typeof usePurchasesView>;

function AmbientChips({ v }: { v: View }) {
  return (
    <div className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="group" aria-label="Filtrar por ambiente">
      {v.ambientCounts.map(({ ambient, count }) => {
        const active = v.filters.amb === ambient;
        return (
          <button
            key={ambient}
            type="button"
            onClick={() => v.setAmbient(ambient)}
            aria-pressed={active}
            disabled={count === 0 && !active}
            className={cn(
              'flex shrink-0 snap-start items-center gap-2 rounded-xl border p-1.5 pr-3 text-left transition-colors disabled:opacity-40',
              active ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-line-strong',
            )}
          >
            <span className="h-9 w-12 overflow-hidden rounded-lg"><AmbientIllustration ambient={ambient} /></span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold">{ambient}</span>
              <span className={cn('text-[11px]', active ? 'text-white/70' : 'text-ink-muted')}>{plural(count, 'item', 'itens')}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

function Toolbar({ v }: { v: View }) {
  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="search"
          className="field flex-1"
          placeholder="Buscar item, fornecedor, produto…"
          aria-label="Buscar compras"
          value={v.filters.q}
          onChange={(e) => v.setQuery(e.target.value)}
        />
        <select
          className="field sm:w-52"
          aria-label="Filtrar situação"
          value={v.filters.status}
          onChange={(e) => v.setStatus(e.target.value as PurchaseFilters['status'])}
        >
          <option value="">Todas as situações</option>
          {v.statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      <div className="-mx-4 flex gap-1.5 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Atalhos">
        {v.focusOptions.map((o) => {
          const active = v.filters.focus === o.id;
          return (
            <button
              key={o.id || 'all'}
              type="button"
              onClick={() => v.setFocus(o.id)}
              aria-pressed={active}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
                active ? 'border-sage bg-sage text-white' : 'border-line bg-white text-ink-soft hover:border-line-strong',
              )}
            >
              {o.label} <span className={active ? 'text-white/75' : 'text-ink-faint'}>{v.focusCounts[o.id] ?? 0}</span>
            </button>
          );
        })}
        {v.hasFilters && (
          <button type="button" className="shrink-0 px-2 text-xs font-semibold text-terra-ink hover:underline" onClick={v.clearFilters}>
            Limpar
          </button>
        )}
      </div>
    </div>
  );
}

export function PurchasesView({ overview, initialFilters }: { overview: PurchasesOverviewDTO; initialFilters: PurchaseFilters }) {
  const v = usePurchasesView(overview, initialFilters);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Compras"
        actions={<button type="button" className="btn-primary" onClick={v.modal.show}>+ Novo item</button>}
      />
      <SummaryStrip summary={overview.summary} />

      <section className="space-y-4" aria-label="Filtros">
        <AmbientChips v={v} />
        <Toolbar v={v} />
        <p className="text-sm text-ink-muted" aria-live="polite">{v.shown.length} de {overview.items.length} itens</p>
      </section>

      {v.groups.length === 0 ? (
        <div className="surface px-4 py-12 text-center">
          <p className="text-lg font-semibold">Nenhum item encontrado</p>
          {v.hasFilters && <button type="button" className="btn-secondary btn-sm mt-3" onClick={v.clearFilters}>Limpar filtros</button>}
        </div>
      ) : (
        v.groups.map((g) => (
          <section key={g.ambient} className="surface overflow-hidden" aria-labelledby={`amb-${g.ambient}`}>
            <header className="flex items-center gap-4 border-b border-line-soft p-3 sm:p-4">
              <div className="h-[72px] w-28 shrink-0 overflow-hidden rounded-xl sm:h-24 sm:w-40"><AmbientIllustration ambient={g.ambient} /></div>
              <div className="min-w-0 flex-1">
                <h2 id={`amb-${g.ambient}`} className="truncate text-[22px] leading-tight">{g.ambient}</h2>
                <p className="text-xs text-ink-muted">{plural(g.items.length, 'item', 'itens')} • {g.done}/{g.active} comprados</p>
                <dl className="num mt-1.5 flex gap-4 text-xs sm:hidden">
                  <div><dt className="inline text-ink-muted">Orçado </dt><dd className="inline font-medium">{brl(g.quoted)}</dd></div>
                  <div><dt className="inline text-ink-muted">Pago </dt><dd className="inline font-medium">{brl(g.paid)}</dd></div>
                </dl>
              </div>
              <dl className="num hidden gap-6 text-right sm:flex">
                <div><dt className="text-xs text-ink-muted">Orçado</dt><dd className="text-lg font-medium">{brl(g.quoted)}</dd></div>
                <div><dt className="text-xs text-ink-muted">Pago</dt><dd className="text-lg font-medium">{brl(g.paid)}</dd></div>
              </dl>
            </header>
            <div className="grid gap-3 p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-3">
              {g.items.map((i) => <ItemCard key={i.id} item={i} />)}
            </div>
          </section>
        ))
      )}

      <BudgetItemModal
        open={v.modal.open}
        item={null}
        ambients={overview.ambients}
        categories={overview.categories}
        defaultAmbient={v.filters.amb}
        onClose={v.modal.close}
        onSaved={v.modal.onSaved}
      />
    </div>
  );
}
