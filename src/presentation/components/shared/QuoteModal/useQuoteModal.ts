'use client';

import { useEffect, useState, useTransition } from 'react';
import type { BudgetItemDTO, QuoteDTO, QuoteInput } from '@/application';
import { DomainError } from '@/domain/shared/DomainError';
import { Money } from '@/domain/value-objects/Money';
import { Url } from '@/domain/value-objects/Url';
import { addQuoteAction, updateQuoteAction } from '@/presentation/actions/budget.actions';
import { moneyInput } from '@/presentation/lib/format';

export interface QuoteModalProps {
  open: boolean;
  itemId: string;
  itemName: string;
  /** null = novo orçamento */
  quote: QuoteDTO | null;
  /** Se for o primeiro orçamento, já sugere marcar como escolhido? (não) */
  onClose: () => void;
  onSaved: (item: BudgetItemDTO) => void;
}

const empty = (): QuoteInput => ({
  vendor: '', contact: '', url: '', amount: '', shippingIncluded: false, installationIncluded: false,
  leadTimeDays: '', paymentTerms: '', validUntil: '', receivedAt: new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }),
  notes: '', isSelected: false,
});

const fromQuote = (q: QuoteDTO): QuoteInput => ({
  vendor: q.vendor, contact: q.contact, url: q.url ?? '', amount: moneyInput(q.amount),
  shippingIncluded: q.shippingIncluded, installationIncluded: q.installationIncluded,
  leadTimeDays: q.leadTimeDays === null ? '' : String(q.leadTimeDays), paymentTerms: q.paymentTerms,
  validUntil: q.validUntil, receivedAt: q.receivedAt, notes: q.notes, isSelected: q.isSelected,
});

/** Sugestões rápidas para o campo de pagamento. */
export const PAYMENT_SUGGESTIONS = ['À vista (PIX)', 'Cartão 1x', '10x sem juros', '50% entrada + 50% na entrega', 'Boleto 30 dias'];

export function useQuoteModal(props: QuoteModalProps) {
  const { open, quote, itemId, onSaved } = props;
  const [form, setForm] = useState<QuoteInput>(empty);
  const [showMore, setShowMore] = useState(false);
  const [error, setError] = useState<{ message: string; field?: string } | null>(null);
  const [saving, startSave] = useTransition();

  useEffect(() => {
    if (!open) return;
    setError(null);
    const f = quote ? fromQuote(quote) : empty();
    setForm(f);
    setShowMore(!!(f.contact || f.url || f.notes));
  }, [open, quote]);

  const set = <K extends keyof QuoteInput>(key: K, value: QuoteInput[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (error?.field === key) setError(null);
  };

  const fail = (message: string, field?: string) => {
    setError({ message, field });
    if (field && ['contact', 'url', 'notes', 'receivedAt'].includes(field)) setShowMore(true);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.vendor.trim()) return fail('Informe o fornecedor.', 'vendor');
    try {
      if (!Money.parse(form.amount, 'amount')) return fail('Informe o valor total do orçamento.', 'amount');
      if (form.url.trim()) Url.create(form.url, 'url');
    } catch (err) {
      if (err instanceof DomainError) return fail(err.message, err.field);
    }
    if (form.leadTimeDays.trim() && !/^\d+$/.test(form.leadTimeDays.trim())) {
      return fail('Informe o prazo em dias (só números).', 'leadTimeDays');
    }
    startSave(async () => {
      const res = quote ? await updateQuoteAction(itemId, quote.id, form) : await addQuoteAction(itemId, form);
      if (!res.ok) return fail(res.error, res.field);
      onSaved(res.data);
    });
  };

  let amountPreview = '';
  try {
    amountPreview = Money.parse(form.amount)?.format() ?? '';
  } catch {
    amountPreview = '';
  }

  return {
    title: quote ? 'Editar orçamento' : 'Novo orçamento',
    form,
    set,
    showMore,
    toggleMore: () => setShowMore((v) => !v),
    paymentSuggestions: PAYMENT_SUGGESTIONS,
    amountPreview,
    error,
    saving,
    submit,
    isEditing: !!quote,
  };
}
