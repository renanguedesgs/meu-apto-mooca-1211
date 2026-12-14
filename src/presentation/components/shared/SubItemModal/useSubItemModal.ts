'use client';

import { useEffect, useState, useTransition } from 'react';
import type { BudgetItemDTO, PurchaseSubItemDTO, PurchaseSubItemInput } from '@/application';
import { DomainError } from '@/domain/shared/DomainError';
import { Money } from '@/domain/value-objects/Money';
import { Url } from '@/domain/value-objects/Url';
import { addSubItemAction, updateSubItemAction } from '@/presentation/actions/budget.actions';
import { brl, moneyInput, qtyInput } from '@/presentation/lib/format';

export interface SubItemModalProps {
  open: boolean;
  itemId: string;
  itemName: string;
  subItem: PurchaseSubItemDTO | null;
  onClose: () => void;
  onSaved: (item: BudgetItemDTO) => void;
}

const empty = (): PurchaseSubItemInput => ({ name: '', url: '', quantity: '1', unitPrice: '', isBought: false });

export function useSubItemModal(props: SubItemModalProps) {
  const { open, subItem, itemId, onSaved } = props;
  const [form, setForm] = useState<PurchaseSubItemInput>(empty);
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);
  const [saving, startSave] = useTransition();

  useEffect(() => {
    if (!open) return;
    setError(null);
    setForm(
      subItem
        ? { name: subItem.name, url: subItem.url, quantity: qtyInput(subItem.quantity), unitPrice: moneyInput(subItem.unitPrice), isBought: subItem.isBought }
        : empty(),
    );
  }, [open, subItem]);

  const set = <K extends keyof PurchaseSubItemInput>(key: K, value: PurchaseSubItemInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (error?.field === key) setError(null);
  };

  let total = '—';
  try {
    const price = Money.parse(form.unitPrice);
    const q = Number(form.quantity.replace(',', '.')) || 1;
    total = price ? brl(price.multiply(q).reais) : '—';
  } catch {
    total = '—';
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError({ message: 'Informe o nome do produto.', field: 'name' });
    try {
      Url.create(form.url, 'url');
      Money.parse(form.unitPrice, 'unitPrice');
    } catch (err) {
      if (err instanceof DomainError) return setError({ message: err.message, field: err.field });
    }
    startSave(async () => {
      const res = subItem ? await updateSubItemAction(itemId, subItem.id, form) : await addSubItemAction(itemId, form);
      if (!res.ok) return setError({ message: res.error, field: res.field });
      onSaved(res.data);
    });
  };

  return { title: subItem ? 'Editar link' : 'Novo link de produto', form, set, total, error, saving, submit, isEditing: !!subItem };
}
