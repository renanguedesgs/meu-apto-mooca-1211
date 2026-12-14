'use client';

import { cn } from '@/presentation/lib/cn';
import { LoadingSpinner } from '../LoadingSpinner';
import { ModalShell } from '../ModalShell';
import { useSubItemModal, type SubItemModalProps } from './useSubItemModal';

/** Modal curto para um produto/link vinculado ao item (ex.: "Dobradiça 35mm slow" + link da loja). */
export function SubItemModal(props: SubItemModalProps) {
  const m = useSubItemModal(props);
  const f = m.form;
  const bad = (field: string) => (m.error?.field === field ? 'border-terra ring-2 ring-terra/20' : '');

  return (
    <ModalShell
      open={props.open}
      onClose={props.onClose}
      busy={m.saving}
      eyebrow={props.itemName}
      title={m.title}
      size="sm"
      onSubmit={m.submit}
      footer={
        <>
          {m.error && <p role="alert" className="mb-3 rounded-lg bg-terra-light px-3 py-2 text-sm text-terra-ink">{m.error.message}</p>}
          <div className="flex gap-2">
            <button type="button" className="btn-secondary flex-1 sm:flex-none" onClick={props.onClose} disabled={m.saving}>Cancelar</button>
            <button type="submit" className="btn-primary flex-1 sm:ml-auto sm:min-w-[130px] sm:flex-none" disabled={m.saving}>
              {m.saving ? <LoadingSpinner size="sm" tone="light" /> : m.isEditing ? 'Salvar' : 'Adicionar'}
            </button>
          </div>
        </>
      }
    >
      <div className="space-y-4">
        <label className="field-label">
          Produto
          <input className={cn('field', bad('name'))} value={f.name} onChange={(e) => m.set('name', e.target.value)} placeholder="Ex.: Dobradiça 35mm slow" maxLength={200} autoFocus />
        </label>
        <label className="field-label">
          Link
          <input className={cn('field', bad('url'))} type="url" inputMode="url" value={f.url} onChange={(e) => m.set('url', e.target.value)} placeholder="https://loja.com/produto" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="field-label">
            Quantidade
            <input className={cn('field', bad('quantity'))} inputMode="decimal" value={f.quantity} onChange={(e) => m.set('quantity', e.target.value)} />
          </label>
          <label className="field-label">
            Preço unitário (R$)
            <input className={cn('field', bad('unitPrice'))} inputMode="decimal" value={f.unitPrice} onChange={(e) => m.set('unitPrice', e.target.value)} placeholder="Opcional" />
          </label>
        </div>
        <div className="flex items-center justify-between rounded-xl bg-paper px-4 py-3 text-sm">
          <label className="inline-flex cursor-pointer items-center gap-2 font-semibold">
            <input type="checkbox" className="h-4 w-4 accent-sage" checked={f.isBought} onChange={(e) => m.set('isBought', e.target.checked)} />
            Já comprado
          </label>
          <span className="num">Total: <strong>{m.total}</strong></span>
        </div>
      </div>
    </ModalShell>
  );
}
