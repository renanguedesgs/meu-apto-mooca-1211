'use client';

import { useCallback } from 'react';
import { cn } from '@/presentation/lib/cn';
import { useDialog } from '../hooks/useDialog';
import { MODAL_WIDTH, type ModalShellProps } from './ModalShell.types';

/**
 * Moldura padrão dos modais: centralizado no desktop, tela cheia (folha) no celular,
 * cabeçalho e rodapé fixos com o conteúdo rolando no meio.
 */
export function ModalShell({ open, onClose, eyebrow, title, tabs, footer, children, size = 'md', busy, onSubmit }: ModalShellProps) {
  const safeClose = useCallback(() => {
    if (!busy) onClose();
  }, [busy, onClose]);
  const dialog = useDialog(open, safeClose);

  return (
    <dialog
      ref={dialog.ref}
      onClick={dialog.onBackdropClick}
      aria-label={title}
      className={cn(
        'm-0 h-[100dvh] max-h-[100dvh] w-full max-w-full rounded-none border-0 bg-paper-card p-0 text-ink shadow-lift',
        'sm:m-auto sm:h-auto sm:max-h-[88vh] sm:rounded-2xl sm:border sm:border-line',
        MODAL_WIDTH[size],
      )}
    >
      {open && (
        <form onSubmit={onSubmit ?? ((e) => e.preventDefault())} noValidate className="flex h-full max-h-[inherit] flex-col">
          <header className="border-b border-line px-5 pb-0 pt-4 sm:px-6">
            <div className="flex items-start justify-between gap-3 pb-3">
              <div className="min-w-0">
                {eyebrow && <p className="eyebrow truncate">{eyebrow}</p>}
                <h2 className="truncate text-[22px] font-medium tracking-tight">{title}</h2>
              </div>
              <button type="button" onClick={safeClose} className="btn-ghost -mr-2 px-2.5" aria-label="Fechar">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            {tabs}
          </header>
          <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">{children}</div>
          <footer className="border-t border-line bg-paper/80 px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6">
            {footer}
          </footer>
        </form>
      )}
    </dialog>
  );
}

/** Abas simples para dividir formulários longos. */
export function ModalTabs<T extends string>({
  tabs,
  active,
  onChange,
}: {
  tabs: ReadonlyArray<{ id: T; label: string; badge?: string }>;
  active: T;
  onChange: (id: T) => void;
}) {
  return (
    <div role="tablist" className="-mb-px flex gap-1 overflow-x-auto">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={active === t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            'whitespace-nowrap border-b-[3px] px-3 py-2 text-sm font-semibold transition-colors',
            active === t.id ? 'border-sage text-ink' : 'border-transparent text-ink-muted hover:text-ink',
          )}
        >
          {t.label}
          {t.badge && <span className="ml-1.5 rounded-full bg-terra-light px-1.5 text-[11px] text-terra-ink">{t.badge}</span>}
        </button>
      ))}
    </div>
  );
}
