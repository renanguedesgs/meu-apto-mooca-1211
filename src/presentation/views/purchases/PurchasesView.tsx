'use client';

import { Fragment } from 'react';
import type { BudgetItemDTO, PurchasesOverviewDTO } from '@/application';
import { BudgetItemModal } from '@/presentation/components/shared/BudgetItemModal';
import { PageHeader } from '@/presentation/components/shared/PageHeader';
import { StatusBadge } from '@/presentation/components/shared/StatusBadge';
import { cn } from '@/presentation/lib/cn';
import { brl, formatDate, num } from '@/presentation/lib/format';
import { SummaryKpis, SummaryNotice } from '../summary/SummaryKpis';
import type { PurchaseFilters } from './purchasesFilters';
import { usePurchasesView } from './usePurchasesView';

type View = ReturnType<typeof usePurchasesView>;

function LinksChip({ item, open, onClick }: { item: BudgetItemDTO; open: boolean; onClick: () => void }) {
  if (!item.subItems.length) return <span className="text-xs text-ink-faint">—</span>;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold transition',
        open ? 'border-sage bg-sage text-white' : 'border-sage/30 bg-sage-light/60 text-sage-ink hover:border-sage',
      )}
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden>
        <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
      </svg>
      {item.subItems.length} {item.subItems.length === 1 ? 'link' : 'links'}
      <span className="opacity-75">• {item.subItemsBought}/{item.subItems.length}</span>
    </button>
  );
}

function SubItemsPanel({ item, v }: { item: BudgetItemDTO; v: View }) {
  return (
    <ul className="divide-y divide-line-soft rounded-xl border border-line bg-paper/60">
      {item.subItems.map((s) => (
        <li key={s.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-2.5 text-sm">
          <label className="inline-flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              className="h-4 w-4 accent-sage"
              checked={s.isBought}
              disabled={v.togglePending === s.id}
              onChange={(e) => v.toggleSubItem(item, s.id, e.target.checked)}
              aria-label={`Marcar ${s.name} como comprado`}
            />
            <span className={cn('font-semibold', s.isBought && 'text-ink-muted line-through decoration-sage/60')}>{s.name}</span>
          </label>
          <a href={s.url} target="_blank" rel="noopener noreferrer" className="link inline-flex items-center gap-1 text-xs">
            {s.host}
            <span aria-hidden>↗</span>
            <span className="sr-only">(abre em nova aba)</span>
          </a>
          <span className="num ml-auto text-xs text-ink-muted">
            {num(s.quantity)} × {brl(s.unitPrice)} = <strong className="text-ink">{brl(s.total)}</strong>
          </span>
        </li>
      ))}
    </ul>
  );
}

function Toolbar({ v }: { v: View }) {
  const ambOptions = v.filters.amb && !v.ambients.includes(v.filters.amb) ? [...v.ambients, v.filters.amb] : v.ambients;
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
      <div className="relative min-w-[200px] flex-1">
        <svg className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
        </svg>
        <input
          type="search"
          className="field pl-9"
          placeholder="Buscar item, ambiente, fornecedor…"
          aria-label="Buscar compras"
          value={v.filters.q}
          onChange={(e) => v.setQuery(e.target.value)}
        />
      </div>
      <div className="grid grid-cols-2 gap-2 sm:flex">
        <select className="field sm:w-52" aria-label="Filtrar ambiente" value={v.filters.amb} onChange={(e) => v.setAmbient(e.target.value)}>
          <option value="">Todos os ambientes</option>
          {ambOptions.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select
          className="field sm:w-48"
          aria-label="Filtrar situação"
          value={v.filters.status}
          onChange={(e) => v.setStatus(e.target.value as PurchaseFilters['status'])}
        >
          <option value="">Todas as situações</option>
          {v.statuses.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>
      {v.hasFilters && (
        <button type="button" className="btn-ghost btn-sm self-start sm:self-auto" onClick={v.clearFilters}>Limpar filtros</button>
      )}
    </div>
  );
}

function DesktopTable({ v }: { v: View }) {
  return (
    <div className="hidden overflow-x-auto md:block">
      <table className="w-full min-w-[960px] border-collapse text-sm">
        <thead>
          <tr className="bg-paper-deep/70 text-left text-[11px] uppercase tracking-[0.08em] text-ink-muted">
            <th className="rounded-l-lg px-3 py-3 font-semibold">Item / ambiente</th>
            <th className="px-3 py-3 font-semibold">Quantidade</th>
            <th className="px-3 py-3 font-semibold">Situação</th>
            <th className="px-3 py-3 text-right font-semibold">Orçado</th>
            <th className="px-3 py-3 text-right font-semibold">Já pago</th>
            <th className="px-3 py-3 font-semibold">Fornecedor</th>
            <th className="px-3 py-3 font-semibold">Links</th>
            <th className="rounded-r-lg px-3 py-3"><span className="sr-only">Ações</span></th>
          </tr>
        </thead>
        <tbody>
          {v.shown.map((i) => {
            const open = v.expanded.has(i.id);
            return (
              <Fragment key={i.id}>
                <tr className={cn('align-top transition hover:bg-paper/70', !open && 'border-b border-line-soft')}>
                  <td className="max-w-[380px] px-3 py-3.5">
                    <p className="font-semibold leading-snug">{i.name}</p>
                    <p className="text-xs text-ink-muted">{i.ambient} • {i.category}</p>
                    {i.note && <p className="mt-1 line-clamp-2 text-xs text-ink-muted" title={i.note}>{i.note}</p>}
                  </td>
                  <td className="num whitespace-nowrap px-3 py-3.5">
                    {num(i.plannedQuantity)} {i.unit}
                    {i.boughtQuantity !== null && <span className="block text-xs text-ink-muted">Comprado: {num(i.boughtQuantity)}</span>}
                  </td>
                  <td className="px-3 py-3.5">
                    <StatusBadge status={i.status} />
                    {i.amountMode === 'auto' && <span className="mt-1 block text-[11px] text-sage-ink">Σ sub-itens</span>}
                  </td>
                  <td className="num whitespace-nowrap px-3 py-3.5 text-right font-semibold">{brl(i.quote)}</td>
                  <td className="num whitespace-nowrap px-3 py-3.5 text-right">{brl(i.paid)}</td>
                  <td className="px-3 py-3.5">
                    {i.vendor || '—'}
                    {i.purchaseDate && <span className="block text-xs text-ink-muted">{formatDate(i.purchaseDate)}</span>}
                  </td>
                  <td className="px-3 py-3.5"><LinksChip item={i} open={open} onClick={() => v.toggleExpanded(i.id)} /></td>
                  <td className="px-3 py-3.5 text-right">
                    <button type="button" className="btn-secondary btn-sm" onClick={() => v.openEditor(i)}>Editar</button>
                  </td>
                </tr>
                {open && (
                  <tr className="border-b border-line-soft">
                    <td colSpan={8} className="px-3 pb-4"><SubItemsPanel item={i} v={v} /></td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function MobileList({ v }: { v: View }) {
  return (
    <ul className="space-y-3 md:hidden">
      {v.shown.map((i) => {
        const open = v.expanded.has(i.id);
        return (
          <li key={i.id} className="rounded-xl border border-line bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold leading-snug">{i.name}</p>
                <p className="text-xs text-ink-muted">{i.ambient} • {i.category}</p>
              </div>
              <StatusBadge status={i.status} />
            </div>
            <dl className="num mt-3 grid grid-cols-3 gap-2 text-xs">
              <div><dt className="text-ink-muted">Qtd.</dt><dd className="font-semibold">{num(i.plannedQuantity)} {i.unit}</dd></div>
              <div><dt className="text-ink-muted">Orçado</dt><dd className="font-semibold">{brl(i.quote)}</dd></div>
              <div><dt className="text-ink-muted">Pago</dt><dd className="font-semibold">{brl(i.paid)}</dd></div>
            </dl>
            {i.note && <p className="mt-2 line-clamp-2 text-xs text-ink-muted">{i.note}</p>}
            <div className="mt-3 flex items-center justify-between gap-2">
              <LinksChip item={i} open={open} onClick={() => v.toggleExpanded(i.id)} />
              <button type="button" className="btn-secondary btn-sm" onClick={() => v.openEditor(i)}>Editar</button>
            </div>
            {open && <div className="mt-3"><SubItemsPanel item={i} v={v} /></div>}
          </li>
        );
      })}
    </ul>
  );
}

export function PurchasesView({ overview, initialFilters }: { overview: PurchasesOverviewDTO; initialFilters: PurchaseFilters }) {
  const v = usePurchasesView(overview, initialFilters);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lista de compras"
        description="Cada linha representa um item ou lote de compra. Registre o valor total do orçamento e o total já pago, não o preço unitário."
        actions={<button type="button" className="btn-primary" onClick={() => v.openEditor(null)}>+ Novo item</button>}
      />
      <SummaryKpis summary={v.summary} />
      <SummaryNotice summary={v.summary} />

      <section className="surface space-y-4 p-4 sm:p-5" aria-labelledby="list-title">
        <h2 id="list-title" className="sr-only">Itens</h2>
        <Toolbar v={v} />
        <p className="text-sm text-ink-muted" aria-live="polite">{v.shown.length} de {v.items.length} itens</p>
        {v.shown.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line-strong px-4 py-10 text-center">
            <p className="font-display text-lg font-semibold">Nenhum item encontrado.</p>
            {v.hasFilters && <button type="button" className="btn-secondary btn-sm mt-3" onClick={v.clearFilters}>Limpar filtros</button>}
          </div>
        ) : (
          <>
            <DesktopTable v={v} />
            <MobileList v={v} />
          </>
        )}
      </section>

      <BudgetItemModal
        open={v.modal.open}
        item={v.modal.item}
        ambients={v.ambients}
        categories={v.categories}
        defaultAmbient={v.filters.amb}
        onClose={v.modal.close}
        onSaved={v.modal.onSaved}
        onDeleted={v.modal.onDeleted}
      />

      {v.toast && (
        <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 animate-fade-up rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white shadow-lift">
          {v.toast}
        </div>
      )}
    </div>
  );
}
