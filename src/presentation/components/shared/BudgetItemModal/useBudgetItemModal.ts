'use client';

import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import type { BudgetItemDTO, BudgetItemInput } from '@/application';
import { BudgetItem } from '@/domain/entities/BudgetItem';
import { PURCHASE_STATUSES, type PurchaseStatus } from '@/domain/enums/PurchaseStatus';
import { DomainError } from '@/domain/shared/DomainError';
import { Money } from '@/domain/value-objects/Money';
import { Url } from '@/domain/value-objects/Url';
import { deleteBudgetItemAction, saveBudgetItemAction } from '@/presentation/actions/budget.actions';
import { brl, moneyInput, qtyInput } from '@/presentation/lib/format';
import { useDialog } from '../hooks/useDialog';

export interface BudgetItemModalProps {
  open: boolean;
  item: BudgetItemDTO | null;
  ambients: string[];
  categories: string[];
  /** Ambiente sugerido ao criar (ex.: filtro ativo). */
  defaultAmbient?: string;
  onClose: () => void;
  onSaved: (item: BudgetItemDTO, created: boolean) => void;
  onDeleted: (id: string) => void;
}

export interface SubItemDraft {
  key: string;
  id?: string;
  name: string;
  url: string;
  quantity: string;
  unitPrice: string;
  isBought: boolean;
}

type FormState = Omit<BudgetItemInput, 'subItems' | 'status'> & { status: PurchaseStatus };

let keySeq = 0;
const newKey = () => `sub-${Date.now().toString(36)}-${(keySeq++).toString(36)}`;

function emptyForm(defaultAmbient = ''): FormState {
  return {
    name: '', ambient: defaultAmbient, category: '', plannedQuantity: '', unit: 'un.', boughtQuantity: '',
    status: 'A confirmar', quote: '', paid: '', vendor: '', purchaseDate: '', note: '', source: '', amountMode: 'manual',
  };
}

function formFromItem(i: BudgetItemDTO): FormState {
  return {
    id: i.id, name: i.name, ambient: i.ambient, category: i.category,
    plannedQuantity: qtyInput(i.plannedQuantity), unit: i.unit, boughtQuantity: qtyInput(i.boughtQuantity),
    status: i.status, quote: moneyInput(i.quote), paid: moneyInput(i.paid), vendor: i.vendor,
    purchaseDate: i.purchaseDate, note: i.note, source: i.source, amountMode: i.amountMode,
  };
}

const parseQty = (v: string): number | null => {
  const t = v.trim();
  if (!t) return null;
  const n = Number(t.replace(',', '.'));
  return Number.isFinite(n) ? n : null;
};

const safeMoney = (v: string): Money | null => {
  try {
    return Money.parse(v);
  } catch {
    return null;
  }
};

export function subItemTotal(s: SubItemDraft): Money | null {
  const price = safeMoney(s.unitPrice);
  const qty = parseQty(s.quantity) ?? 1;
  return price && qty > 0 ? price.multiply(qty) : null;
}

export function isUrlValid(url: string): boolean {
  if (!url.trim()) return false;
  try {
    Url.create(url);
    return true;
  } catch {
    return false;
  }
}

export function useBudgetItemModal(props: BudgetItemModalProps) {
  const { open, item, defaultAmbient, onClose, onSaved, onDeleted } = props;
  const [form, setForm] = useState<FormState>(() => emptyForm(defaultAmbient));
  const [subItems, setSubItems] = useState<SubItemDraft[]>([]);
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [saving, startSave] = useTransition();
  const [deleting, startDelete] = useTransition();

  // (Re)inicializa o formulário sempre que o modal abre.
  useEffect(() => {
    if (!open) return;
    setError(null);
    setConfirmDelete(false);
    setDeleteError(null);
    if (item) {
      setForm(formFromItem(item));
      setSubItems(
        item.subItems.map((s) => ({
          key: s.id, id: s.id, name: s.name, url: s.url,
          quantity: qtyInput(s.quantity), unitPrice: moneyInput(s.unitPrice), isBought: s.isBought,
        })),
      );
    } else {
      setForm(emptyForm(defaultAmbient));
      setSubItems([]);
    }
  }, [open, item, defaultAmbient]);

  const busy = saving || deleting;
  const safeClose = useCallback(() => {
    if (!busy) onClose();
  }, [busy, onClose]);
  const dialog = useDialog(open, safeClose);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (error?.field === key) setError(null);
  };

  const subItemsOps = {
    add: () =>
      setSubItems((list) => [...list, { key: newKey(), name: '', url: '', quantity: '1', unitPrice: '', isBought: false }]),
    update: (key: string, patch: Partial<SubItemDraft>) =>
      setSubItems((list) => list.map((s) => (s.key === key ? { ...s, ...patch } : s))),
    remove: (key: string) => setSubItems((list) => list.filter((s) => s.key !== key)),
    move: (key: string, dir: -1 | 1) =>
      setSubItems((list) => {
        const idx = list.findIndex((s) => s.key === key);
        const target = idx + dir;
        if (idx < 0 || target < 0 || target >= list.length) return list;
        const copy = [...list];
        const [moved] = copy.splice(idx, 1);
        if (moved) copy.splice(target, 0, moved);
        return copy;
      }),
  };

  /** Prévia dos valores derivados dos sub-itens (modo automático). */
  const autoTotals = useMemo(() => {
    const totals = subItems.map((s) => ({ s, total: subItemTotal(s) }));
    const priced = totals.filter((t) => t.total !== null);
    const bought = priced.filter((t) => t.s.isBought);
    return {
      quote: priced.length ? Money.sum(priced.map((t) => t.total)) : null,
      paid: bought.length ? Money.sum(bought.map((t) => t.total)) : null,
      pricedCount: priced.length,
      boughtCount: subItems.filter((s) => s.isBought).length,
    };
  }, [subItems]);

  const validateClient = (): { message: string; field?: string } | null => {
    try {
      BudgetItem.assertBoughtNotAbovePlanned(parseQty(form.plannedQuantity), parseQty(form.boughtQuantity));
      if (form.amountMode === 'manual') {
        Money.parse(form.quote, 'quote');
        Money.parse(form.paid, 'paid');
      }
    } catch (e) {
      if (e instanceof DomainError) return { message: e.message, field: e.field };
    }
    for (const s of subItems) {
      if (!s.name.trim()) return { message: 'Todo sub-item precisa de um nome.', field: 'subItems' };
      if (!isUrlValid(s.url)) return { message: `Link inválido em "${s.name}".`, field: 'subItems' };
    }
    if (form.amountMode === 'auto' && subItems.length === 0) {
      return { message: 'Adicione pelo menos um sub-item para usar o modo automático.', field: 'amountMode' };
    }
    return null;
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clientError = validateClient();
    if (clientError) {
      setError(clientError);
      return;
    }
    const input: BudgetItemInput = {
      ...form,
      subItems: subItems.map(({ id, name, url, quantity, unitPrice, isBought }) => ({ id, name, url, quantity, unitPrice, isBought })),
    };
    startSave(async () => {
      const res = await saveBudgetItemAction(input);
      if (!res.ok) {
        setError({ message: res.error, field: res.field });
        return;
      }
      onSaved(res.data, !item);
    });
  };

  const confirmRemove = () => {
    if (!item) return;
    setDeleteError(null);
    startDelete(async () => {
      const res = await deleteBudgetItemAction(item.id);
      if (!res.ok) {
        setDeleteError(res.error);
        return;
      }
      setConfirmDelete(false);
      onDeleted(item.id);
    });
  };

  return {
    dialogRef: dialog.ref,
    onBackdropClick: dialog.onBackdropClick,
    isEditing: !!item,
    title: item ? 'Editar item' : 'Novo item',
    form,
    setField,
    statuses: PURCHASE_STATUSES,
    subItems,
    subItemsOps,
    autoTotals: {
      quote: brl(autoTotals.quote?.reais ?? null),
      paid: brl(autoTotals.paid?.reais ?? null),
      pricedCount: autoTotals.pricedCount,
      boughtCount: autoTotals.boughtCount,
    },
    error,
    saving,
    deleting,
    busy,
    close: safeClose,
    submit,
    confirmDelete,
    askDelete: () => setConfirmDelete(true),
    cancelDelete: () => !deleting && setConfirmDelete(false),
    confirmRemove,
    deleteError,
  };
}
