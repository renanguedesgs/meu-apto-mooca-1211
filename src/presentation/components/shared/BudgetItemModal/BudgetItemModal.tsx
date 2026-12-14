'use client';

import { cn } from '@/presentation/lib/cn';
import { brl } from '@/presentation/lib/format';
import { ConfirmModal } from '../ConfirmModal';
import { LoadingSpinner } from '../LoadingSpinner';
import { isUrlValid, subItemTotal, useBudgetItemModal, type BudgetItemModalProps } from './useBudgetItemModal';

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line-soft pt-5 first:border-0 first:pt-0">
      <legend className="sr-only">{title}</legend>
      <div className="mb-3">
        <p className="font-display text-[17px] font-semibold">{title}</p>
        {hint && <p className="text-xs text-ink-muted">{hint}</p>}
      </div>
      {children}
    </fieldset>
  );
}

/** Modal de criar/editar item de orçamento e gerenciar seus sub-itens com links. */
export function BudgetItemModal(props: BudgetItemModalProps) {
  const m = useBudgetItemModal(props);
  const f = m.form;
  const invalid = (field: string) => m.error?.field === field;
  const fieldCls = (field: string) => cn('field', invalid(field) && 'border-terra ring-2 ring-terra/20');

  return (
    <>
      <dialog
        ref={m.dialogRef}
        onClick={m.onBackdropClick}
        aria-labelledby="item-modal-title"
        className="m-auto h-[100dvh] max-h-[100dvh] w-full max-w-full rounded-none border-0 bg-paper-card p-0 text-ink shadow-lift sm:h-auto sm:max-h-[92vh] sm:w-[min(820px,95vw)] sm:rounded-2xl sm:border sm:border-line"
      >
        {props.open && (
          <form onSubmit={m.submit} className="flex h-full max-h-[inherit] flex-col" noValidate>
            <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4 sm:px-7">
              <div>
                <p className="eyebrow">{m.isEditing ? f.ambient : 'Cadastro'}</p>
                <h2 id="item-modal-title" className="text-2xl font-semibold tracking-tight">{m.title}</h2>
              </div>
              <button type="button" onClick={m.close} className="btn-ghost px-2.5" aria-label="Fechar">✕</button>
            </header>

            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-7">
              <Section title="Identificação">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="field-label sm:col-span-2">
                    Item
                    <input className={fieldCls('name')} value={f.name} onChange={(e) => m.setField('name', e.target.value)} required maxLength={200} autoFocus />
                  </label>
                  <label className="field-label">
                    Ambiente
                    <input className={fieldCls('ambient')} list="amb-options" value={f.ambient} onChange={(e) => m.setField('ambient', e.target.value)} required maxLength={80} />
                    <datalist id="amb-options">{props.ambients.map((a) => <option key={a} value={a} />)}</datalist>
                  </label>
                  <label className="field-label">
                    Categoria
                    <input className={fieldCls('category')} list="cat-options" value={f.category} onChange={(e) => m.setField('category', e.target.value)} required maxLength={80} />
                    <datalist id="cat-options">{props.categories.map((c) => <option key={c} value={c} />)}</datalist>
                  </label>
                </div>
              </Section>

              <Section title="Quantidades e situação">
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <label className="field-label">
                    Qtd. prevista
                    <input className={fieldCls('plannedQuantity')} inputMode="decimal" value={f.plannedQuantity} onChange={(e) => m.setField('plannedQuantity', e.target.value)} />
                  </label>
                  <label className="field-label">
                    Unidade
                    <input className="field" placeholder="un., m², lote" value={f.unit} onChange={(e) => m.setField('unit', e.target.value)} maxLength={30} />
                  </label>
                  <label className="field-label">
                    Qtd. comprada
                    <input className={fieldCls('boughtQuantity')} inputMode="decimal" value={f.boughtQuantity} onChange={(e) => m.setField('boughtQuantity', e.target.value)} />
                  </label>
                  <label className="field-label">
                    Situação
                    <select className="field" value={f.status} onChange={(e) => m.setField('status', e.target.value as typeof f.status)}>
                      {m.statuses.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </label>
                </div>
              </Section>

              <Section title="Valores" hint="Registre o valor TOTAL do orçamento e o total já pago — não o preço unitário.">
                <div role="radiogroup" aria-label="Modo de valores" className="mb-3 inline-flex rounded-lg border border-line-strong bg-paper p-1 text-sm">
                  {(['manual', 'auto'] as const).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      role="radio"
                      aria-checked={f.amountMode === mode}
                      onClick={() => m.setField('amountMode', mode)}
                      className={cn('rounded-md px-3 py-1.5 font-semibold transition', f.amountMode === mode ? 'bg-ink text-white shadow-sm' : 'text-ink-muted hover:text-ink')}
                    >
                      {mode === 'manual' ? 'Manual' : 'Somar sub-itens'}
                    </button>
                  ))}
                </div>
                {invalid('amountMode') && <p className="mb-2 text-xs text-terra-ink">{m.error?.message}</p>}
                {f.amountMode === 'manual' ? (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="field-label">
                      Orçamento TOTAL (R$)
                      <input className={fieldCls('quote')} inputMode="decimal" placeholder="Não informado" value={f.quote} onChange={(e) => m.setField('quote', e.target.value)} />
                    </label>
                    <label className="field-label">
                      Total já pago (R$)
                      <input className={fieldCls('paid')} inputMode="decimal" placeholder="Não informado" value={f.paid} onChange={(e) => m.setField('paid', e.target.value)} />
                    </label>
                  </div>
                ) : (
                  <div className="grid gap-3 rounded-xl border border-sage/25 bg-sage-light/40 p-4 sm:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold text-sage-ink">Orçado (Σ sub-itens com preço)</p>
                      <p className="num font-display text-2xl font-semibold">{m.autoTotals.quote}</p>
                      <p className="text-xs text-ink-muted">{m.autoTotals.pricedCount} sub-item(ns) com preço</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-sage-ink">Já pago (Σ sub-itens comprados)</p>
                      <p className="num font-display text-2xl font-semibold">{m.autoTotals.paid}</p>
                      <p className="text-xs text-ink-muted">{m.autoTotals.boughtCount} marcado(s) como comprado</p>
                    </div>
                  </div>
                )}
              </Section>

              <Section title="Compra">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="field-label">
                    Fornecedor
                    <input className="field" value={f.vendor} onChange={(e) => m.setField('vendor', e.target.value)} maxLength={120} />
                  </label>
                  <label className="field-label">
                    Data da compra
                    <input className={fieldCls('purchaseDate')} type="date" value={f.purchaseDate} onChange={(e) => m.setField('purchaseDate', e.target.value)} />
                  </label>
                </div>
              </Section>

              <Section title="Itens a comprar e links" hint="Produtos vinculados a este agrupamento, com o link da loja.">
                {m.subItems.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-line-strong px-4 py-5 text-center text-sm text-ink-muted">
                    Nenhum sub-item. Ex.: “Dobradiça 35mm slow” com o link do produto.
                  </p>
                ) : (
                  <ol className="space-y-3">
                    {m.subItems.map((s, idx) => {
                      const total = subItemTotal(s);
                      const urlBad = s.url.trim() !== '' && !isUrlValid(s.url);
                      return (
                        <li key={s.key} className={cn('rounded-xl border bg-white p-3', s.isBought ? 'border-sage/40' : 'border-line')}>
                          <div className="grid gap-2 sm:grid-cols-[1fr_1.3fr]">
                            <label className="field-label">
                              <span className="text-xs">Nome do item</span>
                              <input className="field" value={s.name} placeholder="Puxador perfil cava" onChange={(e) => m.subItemsOps.update(s.key, { name: e.target.value })} maxLength={200} />
                            </label>
                            <label className="field-label">
                              <span className="text-xs">Link</span>
                              <input
                                className={cn('field', urlBad && 'border-terra')}
                                type="url"
                                inputMode="url"
                                value={s.url}
                                placeholder="https://loja.com/produto"
                                onChange={(e) => m.subItemsOps.update(s.key, { url: e.target.value })}
                                aria-invalid={urlBad}
                              />
                            </label>
                          </div>
                          <div className="mt-2 flex flex-wrap items-end gap-2">
                            <label className="field-label w-24">
                              <span className="text-xs">Qtd.</span>
                              <input className="field" inputMode="decimal" value={s.quantity} onChange={(e) => m.subItemsOps.update(s.key, { quantity: e.target.value })} />
                            </label>
                            <label className="field-label w-36">
                              <span className="text-xs">Valor unit. (R$)</span>
                              <input className="field" inputMode="decimal" placeholder="Opcional" value={s.unitPrice} onChange={(e) => m.subItemsOps.update(s.key, { unitPrice: e.target.value })} />
                            </label>
                            <div className="num min-w-[90px] pb-2.5 text-sm">
                              <span className="block text-xs text-ink-muted">Total</span>
                              <span className="font-semibold">{brl(total?.reais ?? null)}</span>
                            </div>
                            <label className="mb-2 inline-flex cursor-pointer items-center gap-2 text-sm font-semibold">
                              <input type="checkbox" className="h-4 w-4 accent-sage" checked={s.isBought} onChange={(e) => m.subItemsOps.update(s.key, { isBought: e.target.checked })} />
                              Comprado
                            </label>
                            <div className="ml-auto flex gap-1 pb-1">
                              <button type="button" className="btn-ghost btn-sm" aria-label="Mover para cima" disabled={idx === 0} onClick={() => m.subItemsOps.move(s.key, -1)}>↑</button>
                              <button type="button" className="btn-ghost btn-sm" aria-label="Mover para baixo" disabled={idx === m.subItems.length - 1} onClick={() => m.subItemsOps.move(s.key, 1)}>↓</button>
                              <button type="button" className="btn-ghost btn-sm text-terra-ink" onClick={() => m.subItemsOps.remove(s.key)}>Remover</button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
                <button type="button" onClick={m.subItemsOps.add} className="btn-secondary btn-sm mt-3">+ Adicionar sub-item</button>
              </Section>

              <Section title="Observações e fonte">
                <div className="grid gap-3">
                  <label className="field-label">
                    Observações
                    <textarea className="field min-h-[90px]" value={f.note} onChange={(e) => m.setField('note', e.target.value)} maxLength={4000} />
                  </label>
                  <label className="field-label">
                    Fonte / comprovante
                    <input className="field" value={f.source} onChange={(e) => m.setField('source', e.target.value)} maxLength={500} />
                  </label>
                </div>
              </Section>
            </div>

            <footer className="border-t border-line bg-paper/70 px-5 py-3 sm:px-7">
              {m.error && (
                <p role="alert" className="mb-3 rounded-lg bg-terra-light px-3 py-2 text-sm text-terra-ink">{m.error.message}</p>
              )}
              <div className="flex flex-wrap items-center gap-2">
                {m.isEditing && (
                  <button type="button" className="btn-ghost text-terra-ink" onClick={m.askDelete} disabled={m.busy}>Excluir item</button>
                )}
                <button type="button" className="btn-secondary ml-auto" onClick={m.close} disabled={m.busy}>Cancelar</button>
                <button type="submit" className="btn-primary min-w-[110px]" disabled={m.busy}>
                  {m.saving ? <LoadingSpinner size="sm" tone="light" /> : 'Salvar'}
                </button>
              </div>
            </footer>
          </form>
        )}
      </dialog>

      <ConfirmModal
        open={m.confirmDelete}
        tone="danger"
        title="Excluir este item?"
        description={<>O item <strong>{f.name}</strong>, seus valores e {m.subItems.length} sub-item(ns) serão removidos para todos os usuários. Essa ação não pode ser desfeita.</>}
        confirmLabel="Excluir"
        pending={m.deleting}
        error={m.deleteError}
        onConfirm={m.confirmRemove}
        onCancel={m.cancelDelete}
      />
    </>
  );
}
