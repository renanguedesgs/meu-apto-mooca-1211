'use client';

import { cn } from '@/presentation/lib/cn';
import { LoadingSpinner } from '../LoadingSpinner';
import { ModalShell } from '../ModalShell';
import { useQuoteModal, type QuoteModalProps } from './useQuoteModal';

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className={cn('flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors', checked ? 'border-sage bg-sage-light/60 text-sage-ink' : 'border-line bg-white')}>
      <input type="checkbox" className="h-4 w-4 accent-sage" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/** Modal curto para cadastrar/editar um orçamento de um item. */
export function QuoteModal(props: QuoteModalProps) {
  const m = useQuoteModal(props);
  const f = m.form;
  const bad = (field: string) => (m.error?.field === field ? 'border-terra ring-2 ring-terra/20' : '');

  return (
    <ModalShell
      open={props.open}
      onClose={props.onClose}
      busy={m.saving}
      eyebrow={props.itemName}
      title={m.title}
      size="md"
      onSubmit={m.submit}
      footer={
        <>
          {m.error && <p role="alert" className="mb-3 rounded-lg bg-terra-light px-3 py-2 text-sm text-terra-ink">{m.error.message}</p>}
          <div className="flex gap-2">
            <button type="button" className="btn-secondary flex-1 sm:flex-none" onClick={props.onClose} disabled={m.saving}>Cancelar</button>
            <button type="submit" className="btn-primary flex-1 sm:ml-auto sm:min-w-[160px] sm:flex-none" disabled={m.saving}>
              {m.saving ? <LoadingSpinner size="sm" tone="light" /> : m.isEditing ? 'Salvar' : 'Adicionar orçamento'}
            </button>
          </div>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
          <label className="field-label">
            Fornecedor
            <input className={cn('field', bad('vendor'))} value={f.vendor} onChange={(e) => m.set('vendor', e.target.value)} placeholder="Loja, marceneiro, empresa…" maxLength={120} autoFocus />
          </label>
          <label className="field-label">
            Valor total (R$)
            <input className={cn('field num text-lg font-semibold', bad('amount'))} inputMode="decimal" value={f.amount} onChange={(e) => m.set('amount', e.target.value)} placeholder="0,00" />
            {m.amountPreview && <span className="text-xs font-normal text-ink-muted">{m.amountPreview}</span>}
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="field-label">
            Prazo (dias)
            <input className={cn('field', bad('leadTimeDays'))} inputMode="numeric" value={f.leadTimeDays} onChange={(e) => m.set('leadTimeDays', e.target.value)} placeholder="Ex.: 15" />
          </label>
          <label className="field-label">
            Válido até
            <input className={cn('field', bad('validUntil'))} type="date" value={f.validUntil} onChange={(e) => m.set('validUntil', e.target.value)} />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Toggle checked={f.shippingIncluded} onChange={(v) => m.set('shippingIncluded', v)} label="Frete incluso" />
          <Toggle checked={f.installationIncluded} onChange={(v) => m.set('installationIncluded', v)} label="Instalação inclusa" />
        </div>

        <label className="field-label">
          Forma de pagamento
          <input className="field" list="pay-terms" value={f.paymentTerms} onChange={(e) => m.set('paymentTerms', e.target.value)} placeholder="Ex.: 10x sem juros" maxLength={200} />
          <datalist id="pay-terms">{m.paymentSuggestions.map((p) => <option key={p} value={p} />)}</datalist>
        </label>

        <button type="button" onClick={m.toggleMore} aria-expanded={m.showMore} className="text-sm font-semibold text-sage hover:underline">
          {m.showMore ? '− Menos detalhes' : '+ Contato, link e observações'}
        </button>

        {m.showMore && (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="field-label">
              Contato (telefone/WhatsApp/e-mail)
              <input className="field" value={f.contact} onChange={(e) => m.set('contact', e.target.value)} maxLength={120} />
            </label>
            <label className="field-label">
              Recebido em
              <input className={cn('field', bad('receivedAt'))} type="date" value={f.receivedAt} onChange={(e) => m.set('receivedAt', e.target.value)} />
            </label>
            <label className="field-label sm:col-span-2">
              Link do orçamento ou produto
              <input className={cn('field', bad('url'))} type="url" inputMode="url" value={f.url} onChange={(e) => m.set('url', e.target.value)} placeholder="https://…" />
            </label>
            <label className="field-label sm:col-span-2">
              Observações (o que está incluso, material, garantia…)
              <textarea className="field min-h-[80px]" value={f.notes} onChange={(e) => m.set('notes', e.target.value)} maxLength={2000} />
            </label>
          </div>
        )}

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-paper px-4 py-3">
          <input type="checkbox" className="mt-0.5 h-4 w-4 accent-sage" checked={f.isSelected} onChange={(e) => m.set('isSelected', e.target.checked)} />
          <span className="text-sm">
            <span className="block font-semibold">Este é o orçamento escolhido</span>
            <span className="text-ink-muted">O valor orçado e o fornecedor do item passam a ser os deste orçamento.</span>
          </span>
        </label>
      </div>
    </ModalShell>
  );
}
