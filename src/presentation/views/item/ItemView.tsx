'use client';

import Link from 'next/link';
import type { BudgetItemDTO } from '@/application';
import { AmbientIllustration } from '@/presentation/components/shared/AmbientIllustration';
import { BudgetItemModal } from '@/presentation/components/shared/BudgetItemModal';
import { ConfirmModal } from '@/presentation/components/shared/ConfirmModal';
import { QuoteModal } from '@/presentation/components/shared/QuoteModal';
import { StatusBadge } from '@/presentation/components/shared/StatusBadge';
import { SubItemModal } from '@/presentation/components/shared/SubItemModal';
import { cn } from '@/presentation/lib/cn';
import { brl, formatDate, num } from '@/presentation/lib/format';
import { ALERT_DOTS } from '@/presentation/lib/itemLabels';
import { PriceRuler } from './PriceRuler';
import { QuoteCard } from './QuoteCard';
import { useItemView } from './useItemView';

function Stat({ label, value, hint, strong }: { label: string; value: string; hint?: string; strong?: boolean }) {
  return (
    <div className="rounded-xl border border-line bg-white px-4 py-3">
      <p className="text-xs text-ink-muted">{label}</p>
      <p className={cn('num font-medium', strong ? 'text-2xl' : 'text-xl')}>{value}</p>
      {hint && <p className="truncate text-[11px] text-ink-muted" title={hint}>{hint}</p>}
    </div>
  );
}

function Section({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="surface p-4 sm:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-medium tracking-tight">{title}</h2>
          {subtitle && <p className="text-sm text-ink-muted">{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function ItemView({ initial, ambients, categories }: { initial: BudgetItemDTO; ambients: string[]; categories: string[] }) {
  const v = useItemView(initial);
  const i = v.item;
  const a = i.quoteAnalysis;

  return (
    <div className="space-y-5">
      <nav aria-label="Caminho" className="text-sm">
        <Link href="/compras" className="text-ink-muted hover:text-ink">Compras</Link>
        <span className="mx-1.5 text-ink-faint">/</span>
        <Link href={v.backHref} className="text-ink-muted hover:text-ink">{i.ambient}</Link>
      </nav>

      {/* Cabeçalho do item */}
      <header className="surface overflow-hidden sm:flex">
        <div className="h-36 shrink-0 sm:h-auto sm:w-64">
          <AmbientIllustration ambient={i.ambient} />
        </div>
        <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={i.status} />
            <span className="text-xs text-ink-muted">{i.ambient} • {i.category}</span>
          </div>
          <h1 className="text-[clamp(26px,3.6vw,40px)] font-medium leading-tight tracking-tight">{i.name}</h1>
          {v.alerts.length > 0 && (
            <ul className="flex flex-wrap gap-x-4 gap-y-1">
              {v.alerts.map((al) => (
                <li key={al.text} className="flex items-center gap-1.5 text-sm text-ink-soft">
                  <span aria-hidden className={cn('h-2 w-2 rounded-full', ALERT_DOTS[al.tone])} />
                  {al.text}
                </li>
              ))}
            </ul>
          )}
          <div className="mt-auto flex flex-wrap gap-2 pt-1">
            <button type="button" className="btn-primary" onClick={v.quoteModal.add}>+ Orçamento</button>
            <button type="button" className="btn-secondary" onClick={v.edit.show}>Editar item</button>
            <button type="button" className="btn-ghost text-terra-ink" onClick={v.confirm.askItem}>Excluir</button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Orçado" value={brl(i.quote)} hint={v.amountSource} strong />
        <Stat label="Já pago" value={brl(i.paid)} />
        <Stat label="Falta pagar" value={brl(i.remaining)} />
        <Stat label="Orçamentos" value={String(a.count)} hint={a.count > 1 && a.average !== null ? `Média ${brl(a.average)}` : undefined} />
      </div>

      {/* Orçamentos */}
      <Section
        title="Orçamentos"
        subtitle="Do mais barato para o mais caro. Peça pelo menos 3 para comparar"
        action={<button type="button" className="btn-secondary btn-sm" onClick={v.quoteModal.add}>+ Adicionar orçamento</button>}
      >
        {v.quotes.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line-strong px-5 py-10 text-center">
            <p className="text-[17px] font-semibold">Nenhum orçamento ainda</p>
            <p className="mx-auto mt-1 max-w-md text-sm text-ink-muted">
              Cadastre cada proposta que receber, com valor, prazo, frete e forma de pagamento. O sistema mostra o mais barato e o mais rápido
            </p>
            <button type="button" className="btn-primary mt-4" onClick={v.quoteModal.add}>Adicionar o primeiro orçamento</button>
          </div>
        ) : (
          <>
            {v.quotes.length > 1 && <PriceRuler quotes={v.quotes} />}
            {(v.spread || (a.selectedAboveCheapest ?? 0) > 0) && (
              <div className="mb-4 space-y-1.5 text-sm text-ink-soft">
                {v.spread && <p className="num">{v.spread}</p>}
                {(a.selectedAboveCheapest ?? 0) > 0 && (
                  <p className="num flex items-start gap-2">
                    <span aria-hidden className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-amber" />
                    <span>O escolhido custa <strong className="font-semibold text-ink">{brl(a.selectedAboveCheapest)}</strong> a mais que o menor. Confira se o prazo ou o que está incluso compensam.</span>
                  </p>
                )}
              </div>
            )}
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {v.quotes.map((q, idx) => (
                <QuoteCard
                  key={q.id}
                  quote={q}
                  rank={idx + 1}
                  pending={v.pendingId === q.id}
                  onSelect={() => v.selectQuote(q)}
                  onEdit={() => v.quoteModal.edit(q)}
                  onDelete={() => v.confirm.askQuote(q)}
                />
              ))}
            </div>
          </>
        )}
      </Section>

      {/* Links */}
      <Section
        title="Produtos e links"
        subtitle={i.amountMode === 'auto' ? 'O valor orçado deste item é a soma destes produtos' : 'Peças e produtos para comprar, com o link da loja'}
        action={<button type="button" className="btn-secondary btn-sm" onClick={v.subModal.add}>+ Adicionar link</button>}
      >
        {i.subItems.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line-strong px-4 py-6 text-center text-sm text-ink-muted">
            Nenhum link ainda. Ex.: “Dobradiça 35mm slow” com o link do produto
          </p>
        ) : (
          <ul className="divide-y divide-line-soft rounded-xl border border-line">
            {i.subItems.map((s) => (
              <li key={s.id} className="flex items-start gap-3 px-4 py-3">
                <input
                  type="checkbox"
                  className="mt-0.5 h-5 w-5 shrink-0 accent-sage"
                  checked={s.isBought}
                  disabled={v.pendingId === s.id}
                  onChange={(e) => v.toggleSub(s, e.target.checked)}
                  aria-label={`Marcar ${s.name} como comprado`}
                />
                <div className="min-w-0 flex-1 sm:flex sm:items-center sm:gap-4">
                  <div className="min-w-0 sm:flex-1">
                    <p className={cn('font-semibold', s.isBought && 'text-ink-muted line-through decoration-sage/60')}>{s.name}</p>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="link text-xs">{s.host} ↗</a>
                  </div>
                  <p className="num mt-1 text-sm text-ink-soft sm:mt-0">{num(s.quantity)} × {brl(s.unitPrice)} = <strong className="text-ink">{brl(s.total)}</strong></p>
                </div>
                <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                  <button type="button" className="btn-ghost btn-sm" onClick={() => v.subModal.edit(s)}>Editar</button>
                  <button type="button" className="btn-ghost btn-sm text-terra-ink" onClick={() => v.confirm.askSub(s)}>Excluir</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Section>

      {/* Detalhes */}
      <Section title="Detalhes" action={<button type="button" className="btn-secondary btn-sm" onClick={v.edit.show}>Editar</button>}>
        <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">
          <div><dt className="text-xs text-ink-muted">Quantidade prevista</dt><dd className="font-medium">{num(i.plannedQuantity)} {i.unit}</dd></div>
          <div><dt className="text-xs text-ink-muted">Quantidade comprada</dt><dd className="font-medium">{num(i.boughtQuantity)}</dd></div>
          <div><dt className="text-xs text-ink-muted">Fornecedor</dt><dd className="font-medium">{i.vendor || '—'}</dd></div>
          <div><dt className="text-xs text-ink-muted">Data da compra</dt><dd className="font-medium">{formatDate(i.purchaseDate) || '—'}</dd></div>
          <div><dt className="text-xs text-ink-muted">Valor orçado vem de</dt><dd className="font-medium">{v.amountSource}</dd></div>
          <div><dt className="text-xs text-ink-muted">Fonte</dt><dd className="font-medium">{i.source || '—'}</dd></div>
          {i.note && (
            <div className="sm:col-span-2 lg:col-span-3">
              <dt className="text-xs text-ink-muted">Observações</dt>
              <dd className="whitespace-pre-line">{i.note}</dd>
            </div>
          )}
        </dl>
      </Section>

      <BudgetItemModal open={v.edit.open} item={i} ambients={ambients} categories={categories} onClose={v.edit.close} onSaved={v.onItemSaved} />
      <QuoteModal open={v.quoteModal.open} itemId={i.id} itemName={i.name} quote={v.quoteModal.quote} onClose={v.quoteModal.close} onSaved={v.quoteModal.saved} />
      <SubItemModal open={v.subModal.open} itemId={i.id} itemName={i.name} subItem={v.subModal.sub} onClose={v.subModal.close} onSaved={v.subModal.saved} />
      <ConfirmModal
        open={v.confirm.open}
        tone="danger"
        title={v.confirm.copy?.title ?? ''}
        description={v.confirm.copy?.text}
        confirmLabel={v.confirm.copy?.label}
        pending={v.confirm.pending}
        error={v.confirm.error}
        onConfirm={v.confirm.run}
        onCancel={v.confirm.cancel}
      />

      {v.toast && (
        <div role="status" className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 animate-fade-up rounded-lg bg-ink px-4 py-2.5 text-sm font-medium text-white shadow-lift md:bottom-6">
          {v.toast}
        </div>
      )}
    </div>
  );
}
