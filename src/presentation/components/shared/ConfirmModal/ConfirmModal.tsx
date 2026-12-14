'use client';

import { LoadingSpinner } from '../LoadingSpinner';
import { useConfirmModal, type ConfirmModalProps } from './useConfirmModal';

/** Modal de confirmação reutilizável para exclusões e ações críticas. */
export function ConfirmModal(props: ConfirmModalProps) {
  const c = useConfirmModal(props);
  return (
    <dialog
      ref={c.dialogRef}
      onClick={c.onBackdropClick}
      aria-labelledby="confirm-title"
      className="w-[min(460px,94vw)] rounded-2xl border border-line bg-paper-card p-0 text-ink shadow-lift"
    >
      {props.open && (
        <div className="p-6">
          <h2 id="confirm-title" className="text-xl font-semibold">
            {props.title}
          </h2>
          {props.description && <div className="mt-2 text-sm leading-relaxed text-ink-muted">{props.description}</div>}
          {props.error && (
            <p role="alert" className="mt-3 rounded-lg bg-terra-light px-3 py-2 text-sm text-terra-ink">
              {props.error}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <button type="button" className="btn-secondary" onClick={c.onCancel} disabled={props.pending}>
              {c.cancelLabel}
            </button>
            <button type="button" className={c.confirmClass} onClick={c.onConfirm} disabled={props.pending} autoFocus>
              {props.pending && <LoadingSpinner size="sm" tone="light" />}
              {c.confirmLabel}
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
