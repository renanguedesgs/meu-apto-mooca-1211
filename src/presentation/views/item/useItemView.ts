'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import type { BudgetItemDTO, PurchaseSubItemDTO, QuoteDTO } from '@/application';
import { recordAmbientAccessAction } from '@/presentation/actions/ambient.actions';
import {
  deleteBudgetItemAction,
  deleteQuoteAction,
  deleteSubItemAction,
  selectQuoteAction,
  toggleSubItemBoughtAction,
} from '@/presentation/actions/budget.actions';
import { amountSourceLabel, itemAlerts, sortQuotesByPrice, spreadSentence } from '@/presentation/lib/itemLabels';

type Confirm =
  | { kind: 'item' }
  | { kind: 'quote'; quote: QuoteDTO }
  | { kind: 'sub'; sub: PurchaseSubItemDTO }
  | null;

export function useItemView(initial: BudgetItemDTO) {
  const router = useRouter();
  const [item, setItem] = useState(initial);
  const [editOpen, setEditOpen] = useState(false);
  const [quoteModal, setQuoteModal] = useState<{ open: boolean; quote: QuoteDTO | null }>({ open: false, quote: null });
  const [subModal, setSubModal] = useState<{ open: boolean; sub: PurchaseSubItemDTO | null }>({ open: false, sub: null });
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [confirmError, setConfirmError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();

  useEffect(() => setItem(initial), [initial]);
  // Abrir um item conta como acesso ao ambiente (aparece em "Últimos locais" no início).
  useEffect(() => {
    void recordAmbientAccessAction(initial.ambient);
  }, [initial.ambient]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const applied = useCallback(
    (next: BudgetItemDTO, message: string) => {
      setItem(next);
      setToast(message);
      router.refresh();
    },
    [router],
  );

  const quotes = useMemo(() => sortQuotesByPrice(item.quotes), [item.quotes]);

  const selectQuote = async (q: QuoteDTO) => {
    setPendingId(q.id);
    const res = await selectQuoteAction(item.id, q.isSelected ? null : q.id);
    setPendingId(null);
    if (!res.ok) return setToast(res.error);
    applied(res.data, q.isSelected ? 'Escolha desfeita' : `Orçamento de ${q.vendor} escolhido`);
  };

  const toggleSub = async (s: PurchaseSubItemDTO, isBought: boolean) => {
    setPendingId(s.id);
    setItem((it) => ({ ...it, subItems: it.subItems.map((x) => (x.id === s.id ? { ...x, isBought } : x)) }));
    const res = await toggleSubItemBoughtAction(item.id, s.id, isBought);
    setPendingId(null);
    if (!res.ok) {
      setItem(item);
      return setToast(res.error);
    }
    applied(res.data, isBought ? 'Marcado como comprado' : 'Desmarcado');
  };

  const runConfirm = () => {
    if (!confirm) return;
    setConfirmError(null);
    startDelete(async () => {
      if (confirm.kind === 'item') {
        const res = await deleteBudgetItemAction(item.id);
        if (!res.ok) return setConfirmError(res.error);
        router.push(`/compras?amb=${encodeURIComponent(item.ambient)}`);
        router.refresh();
        return;
      }
      const res =
        confirm.kind === 'quote'
          ? await deleteQuoteAction(item.id, confirm.quote.id)
          : await deleteSubItemAction(item.id, confirm.sub.id);
      if (!res.ok) return setConfirmError(res.error);
      setConfirm(null);
      applied(res.data, confirm.kind === 'quote' ? 'Orçamento excluído' : 'Link excluído');
    });
  };

  const confirmCopy =
    confirm?.kind === 'item'
      ? { title: 'Excluir este item?', text: `"${item.name}", com ${item.quotes.length} orçamento(s) e ${item.subItems.length} link(s), será removido para os dois usuários.`, label: 'Excluir item' }
      : confirm?.kind === 'quote'
        ? { title: 'Excluir orçamento?', text: `O orçamento de ${confirm.quote.vendor} será removido.`, label: 'Excluir' }
        : confirm?.kind === 'sub'
          ? { title: 'Excluir link?', text: `"${confirm.sub.name}" será removido.`, label: 'Excluir' }
          : null;

  return {
    item,
    quotes,
    amountSource: amountSourceLabel(item),
    alerts: itemAlerts(item),
    spread: spreadSentence(item),
    backHref: `/compras?amb=${encodeURIComponent(item.ambient)}`,
    edit: { open: editOpen, show: () => setEditOpen(true), close: () => setEditOpen(false) },
    onItemSaved: (next: BudgetItemDTO) => {
      setEditOpen(false);
      applied(next, 'Item atualizado');
    },
    quoteModal: {
      ...quoteModal,
      add: () => setQuoteModal({ open: true, quote: null }),
      edit: (q: QuoteDTO) => setQuoteModal({ open: true, quote: q }),
      close: () => setQuoteModal((m) => ({ ...m, open: false })),
      saved: (next: BudgetItemDTO) => {
        setQuoteModal((m) => ({ ...m, open: false }));
        applied(next, 'Orçamento salvo');
      },
    },
    subModal: {
      ...subModal,
      add: () => setSubModal({ open: true, sub: null }),
      edit: (s: PurchaseSubItemDTO) => setSubModal({ open: true, sub: s }),
      close: () => setSubModal((m) => ({ ...m, open: false })),
      saved: (next: BudgetItemDTO) => {
        setSubModal((m) => ({ ...m, open: false }));
        applied(next, 'Link salvo');
      },
    },
    selectQuote,
    toggleSub,
    pendingId,
    confirm: {
      open: confirm !== null,
      copy: confirmCopy,
      askItem: () => setConfirm({ kind: 'item' }),
      askQuote: (q: QuoteDTO) => setConfirm({ kind: 'quote', quote: q }),
      askSub: (s: PurchaseSubItemDTO) => setConfirm({ kind: 'sub', sub: s }),
      cancel: () => {
        if (!deleting) {
          setConfirm(null);
          setConfirmError(null);
        }
      },
      run: runConfirm,
      pending: deleting,
      error: confirmError,
    },
    toast,
  };
}
