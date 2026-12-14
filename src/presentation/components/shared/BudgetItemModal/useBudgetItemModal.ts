'use client';

import { useEffect, useState, useTransition } from 'react';
import type { BudgetItemDTO, BudgetItemInput } from '@/application';
import { BudgetItem } from '@/domain/entities/BudgetItem';
import { PURCHASE_STATUSES } from '@/domain/enums/PurchaseStatus';
import { DomainError } from '@/domain/shared/DomainError';
import { Money } from '@/domain/value-objects/Money';
import { createBudgetItemAction, updateBudgetItemAction } from '@/presentation/actions/budget.actions';
import { moneyInput, qtyInput } from '@/presentation/lib/format';

export interface BudgetItemModalProps {
  open: boolean;
  /** null = novo item */
  item: BudgetItemDTO | null;
  ambients: string[];
  categories: string[];
  defaultAmbient?: string;
  onClose: () => void;
  onSaved: (item: BudgetItemDTO, created: boolean) => void;
}

export type ItemTab = 'essential' | 'details';

export const AMOUNT_MODE_OPTIONS = [
  { id: 'quotes', label: 'Pelos orçamentos', hint: 'Usa o escolhido ou, se nenhum, o menor.' },
  { id: 'auto', label: 'Soma dos links', hint: 'Soma os produtos com preço; pago = os comprados.' },
  { id: 'manual', label: 'Digitar valor', hint: 'Você informa o total à mão.' },
] as const;

type Form = BudgetItemInput;

const empty = (ambient = ''): Form => ({
  name: '', ambient, category: '', plannedQuantity: '1', unit: 'un.', boughtQuantity: '', status: 'A confirmar',
  amountMode: 'quotes', quote: '', paid: '', vendor: '', purchaseDate: '', note: '', source: '',
});

const fromItem = (i: BudgetItemDTO): Form => ({
  name: i.name, ambient: i.ambient, category: i.category, plannedQuantity: qtyInput(i.plannedQuantity), unit: i.unit,
  boughtQuantity: qtyInput(i.boughtQuantity), status: i.status, amountMode: i.amountMode, quote: moneyInput(i.quote),
  paid: moneyInput(i.paid), vendor: i.vendor, purchaseDate: i.purchaseDate, note: i.note, source: i.source,
});

const qty = (v: string) => (v.trim() ? Number(v.replace(',', '.')) : null);

/** Campos que ficam em cada aba — usado para levar o usuário até o erro. */
const FIELD_TAB: Record<string, ItemTab> = {
  name: 'essential', ambient: 'essential', category: 'essential', status: 'essential', plannedQuantity: 'essential', unit: 'essential',
};

export function useBudgetItemModal(props: BudgetItemModalProps) {
  const { open, item, defaultAmbient, onSaved } = props;
  const [form, setForm] = useState<Form>(() => empty(defaultAmbient));
  const [tab, setTab] = useState<ItemTab>('essential');
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);
  const [saving, startSave] = useTransition();

  useEffect(() => {
    if (!open) return;
    setError(null);
    setTab('essential');
    setForm(item ? fromItem(item) : empty(defaultAmbient));
  }, [open, item, defaultAmbient]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (error?.field === key) setError(null);
  };

  const fail = (message: string, field?: string) => {
    setError({ message, field });
    if (field) setTab(FIELD_TAB[field] ?? 'details');
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return fail('Informe o nome do item.', 'name');
    if (!form.ambient.trim()) return fail('Informe o ambiente.', 'ambient');
    if (!form.category.trim()) return fail('Informe a categoria.', 'category');
    try {
      BudgetItem.assertBoughtNotAbovePlanned(qty(form.plannedQuantity), qty(form.boughtQuantity));
      if (form.amountMode === 'manual') Money.parse(form.quote, 'quote');
      Money.parse(form.paid, 'paid');
    } catch (err) {
      if (err instanceof DomainError) return fail(err.message, err.field);
    }
    if (form.amountMode === 'auto' && item && item.subItems.length === 0) {
      return fail('Para somar os links, adicione pelo menos um link com preço na página do item.', 'amountMode');
    }
    startSave(async () => {
      const res = item ? await updateBudgetItemAction(item.id, form) : await createBudgetItemAction(form);
      if (!res.ok) return fail(res.error, res.field);
      onSaved(res.data, !item);
    });
  };

  const hasSelectedQuote = !!item?.quoteAnalysis.selectedId;

  return {
    isEditing: !!item,
    title: item ? 'Editar item' : 'Novo item',
    eyebrow: item ? item.ambient : 'Lista de compras',
    form,
    set,
    tab,
    setTab,
    tabs: [
      { id: 'essential' as const, label: 'Essencial' },
      { id: 'details' as const, label: 'Valores e detalhes' },
    ],
    statuses: PURCHASE_STATUSES,
    amountModes: AMOUNT_MODE_OPTIONS,
    showManualQuote: form.amountMode === 'manual',
    showPaid: form.amountMode !== 'auto',
    showVendor: !hasSelectedQuote,
    error,
    saving,
    submit,
  };
}
