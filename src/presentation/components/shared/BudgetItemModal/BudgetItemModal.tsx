'use client';

import { cn } from '@/presentation/lib/cn';
import { LoadingSpinner } from '../LoadingSpinner';
import { ModalShell, ModalTabs } from '../ModalShell';
import { useBudgetItemModal, type BudgetItemModalProps } from './useBudgetItemModal';

/** Modal curto de criar/editar item. Orçamentos e links ficam na página do item. */
export function BudgetItemModal(props: BudgetItemModalProps) {
  const m = useBudgetItemModal(props);
  const f = m.form;
  const bad = (field: string) => (m.error?.field === field ? 'border-terra ring-2 ring-terra/20' : '');

  return (
    <ModalShell
      open={props.open}
      onClose={props.onClose}
      busy={m.saving}
      eyebrow={m.eyebrow}
      title={m.title}
      size="md"
      onSubmit={m.submit}
      tabs={m.isEditing ? <ModalTabs tabs={m.tabs} active={m.tab} onChange={m.setTab} /> : undefined}
      footer={
        <>
          {m.error && <p role="alert" className="mb-3 rounded-lg bg-terra-light px-3 py-2 text-sm text-terra-ink">{m.error.message}</p>}
          <div className="flex gap-2">
            <button type="button" className="btn-secondary flex-1 sm:flex-none" onClick={props.onClose} disabled={m.saving}>Cancelar</button>
            <button type="submit" className="btn-primary flex-1 sm:ml-auto sm:min-w-[140px] sm:flex-none" disabled={m.saving}>
              {m.saving ? <LoadingSpinner size="sm" tone="light" /> : m.isEditing ? 'Salvar' : 'Criar item'}
            </button>
          </div>
        </>
      }
    >
      {m.tab === 'essential' ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="field-label sm:col-span-2">
            O que vai ser comprado?
            <input className={cn('field', bad('name'))} value={f.name} onChange={(e) => m.set('name', e.target.value)} placeholder="Ex.: Box do banheiro" maxLength={200} autoFocus />
          </label>
          <label className="field-label">
            Ambiente
            <input className={cn('field', bad('ambient'))} list="item-amb" value={f.ambient} onChange={(e) => m.set('ambient', e.target.value)} placeholder="Ex.: Banheiro" maxLength={80} />
            <datalist id="item-amb">{props.ambients.map((a) => <option key={a} value={a} />)}</datalist>
          </label>
          <label className="field-label">
            Categoria
            <input className={cn('field', bad('category'))} list="item-cat" value={f.category} onChange={(e) => m.set('category', e.target.value)} placeholder="Ex.: Esquadrias" maxLength={80} />
            <datalist id="item-cat">{props.categories.map((c) => <option key={c} value={c} />)}</datalist>
          </label>
          <div className="grid grid-cols-[1fr_1fr] gap-3">
            <label className="field-label">
              Quantidade
              <input className={cn('field', bad('plannedQuantity'))} inputMode="decimal" value={f.plannedQuantity} onChange={(e) => m.set('plannedQuantity', e.target.value)} />
            </label>
            <label className="field-label">
              Unidade
              <input className="field" value={f.unit} onChange={(e) => m.set('unit', e.target.value)} placeholder="un., m², lote" maxLength={30} />
            </label>
          </div>
          <label className="field-label">
            Situação
            <select className="field" value={f.status} onChange={(e) => m.set('status', e.target.value)}>
              {m.statuses.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          {!m.isEditing && (
            <p className="rounded-xl bg-sage-light/50 px-4 py-3 text-sm text-sage-ink sm:col-span-2">
              Depois de criar, você vai para a página do item para cadastrar os <strong>orçamentos</strong> e os <strong>links</strong> dos produtos.
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          <fieldset>
            <legend className="field-label mb-2">De onde vem o valor orçado?</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {m.amountModes.map((o) => (
                <label
                  key={o.id}
                  className={cn(
                    'cursor-pointer rounded-xl border p-3 text-sm transition-colors',
                    f.amountMode === o.id ? 'border-ink bg-white shadow-soft' : 'border-line bg-paper hover:border-line-strong',
                    bad('amountMode') && f.amountMode === o.id && 'border-terra',
                  )}
                >
                  <input type="radio" name="amountMode" className="sr-only" checked={f.amountMode === o.id} onChange={() => m.set('amountMode', o.id)} />
                  <span className="block font-semibold">{o.label}</span>
                  <span className="text-xs text-ink-muted">{o.hint}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid gap-4 sm:grid-cols-2">
            {m.showManualQuote && (
              <label className="field-label">
                Orçamento total (R$)
                <input className={cn('field', bad('quote'))} inputMode="decimal" placeholder="Não informado" value={f.quote} onChange={(e) => m.set('quote', e.target.value)} />
              </label>
            )}
            {m.showPaid && (
              <label className="field-label">
                Total já pago (R$)
                <input className={cn('field', bad('paid'))} inputMode="decimal" placeholder="Não informado" value={f.paid} onChange={(e) => m.set('paid', e.target.value)} />
              </label>
            )}
            <label className="field-label">
              Quantidade já comprada
              <input className={cn('field', bad('boughtQuantity'))} inputMode="decimal" value={f.boughtQuantity} onChange={(e) => m.set('boughtQuantity', e.target.value)} />
            </label>
            <label className="field-label">
              Data da compra
              <input className={cn('field', bad('purchaseDate'))} type="date" value={f.purchaseDate} onChange={(e) => m.set('purchaseDate', e.target.value)} />
            </label>
            {m.showVendor && (
              <label className="field-label sm:col-span-2">
                Fornecedor
                <input className="field" value={f.vendor} onChange={(e) => m.set('vendor', e.target.value)} maxLength={120} placeholder="Preenchido automaticamente ao escolher um orçamento" />
              </label>
            )}
            <label className="field-label sm:col-span-2">
              Observações
              <textarea className="field min-h-[84px]" value={f.note} onChange={(e) => m.set('note', e.target.value)} maxLength={4000} />
            </label>
            <label className="field-label sm:col-span-2">
              Fonte / comprovante
              <input className="field" value={f.source} onChange={(e) => m.set('source', e.target.value)} maxLength={500} />
            </label>
          </div>
        </div>
      )}
    </ModalShell>
  );
}
