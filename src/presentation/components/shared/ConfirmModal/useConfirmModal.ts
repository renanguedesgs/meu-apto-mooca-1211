'use client';

import { useCallback } from 'react';
import { useDialog } from '../hooks/useDialog';

export interface ConfirmModalProps {
  open: boolean;
  title: string;
  description?: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'default';
  pending?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export function useConfirmModal(props: ConfirmModalProps) {
  const { pending, onCancel, onConfirm } = props;
  const safeCancel = useCallback(() => {
    if (!pending) onCancel();
  }, [pending, onCancel]);
  const dialog = useDialog(props.open, safeCancel);

  return {
    dialogRef: dialog.ref,
    onBackdropClick: dialog.onBackdropClick,
    onCancel: safeCancel,
    onConfirm: () => {
      if (!pending) onConfirm();
    },
    confirmClass: props.tone === 'danger' ? 'btn-danger' : 'btn-primary',
    confirmLabel: props.confirmLabel ?? 'Confirmar',
    cancelLabel: props.cancelLabel ?? 'Cancelar',
  };
}
