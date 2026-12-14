'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from 'react';
import type { BudgetItemDTO, PurchasesOverviewDTO } from '@/application';
import { PURCHASE_STATUSES } from '@/domain/enums/PurchaseStatus';
import { recordAmbientAccessAction } from '@/presentation/actions/ambient.actions';
import { toggleSubItemBoughtAction } from '@/presentation/actions/budget.actions';
import { filterItems, filtersToSearch, type PurchaseFilters } from './purchasesFilters';

export function usePurchasesView(overview: PurchasesOverviewDTO, initialFilters: PurchaseFilters) {
  const router = useRouter();
  const [items, setItems] = useState<BudgetItemDTO[]>(overview.items);
  const [filters, setFilters] = useState<PurchaseFilters>(initialFilters);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<BudgetItemDTO | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [togglePending, setTogglePending] = useState<string | null>(null);
  const [, startRefresh] = useTransition();
  const lastRecorded = useRef<string>('');

  // Mantém o estado local alinhado aos dados do servidor após cada router.refresh().
  useEffect(() => setItems(overview.items), [overview.items]);

  // Reflete os filtros na URL (link compartilhável) sem refazer a renderização no servidor.
  useEffect(() => {
    const url = `/compras${filtersToSearch(filters)}`;
    window.history.replaceState(null, '', url);
  }, [filters]);

  const recordAmbient = useCallback((ambient: string) => {
    if (!ambient) return;
    lastRecorded.current = ambient;
    void recordAmbientAccessAction(ambient);
  }, []);

  // Registra o ambiente filtrado (inclusive quando a página abre via atalho do dashboard).
  useEffect(() => {
    if (filters.amb && filters.amb !== lastRecorded.current) recordAmbient(filters.amb);
  }, [filters.amb, recordAmbient]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  const shown = useMemo(() => filterItems(items, filters), [items, filters]);
  const categories = useMemo(
    () => [...new Set(items.map((i) => i.category).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [items],
  );
  const ambients = useMemo(
    () => [...new Set(items.map((i) => i.ambient))].sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [items],
  );

  const refresh = () => startRefresh(() => router.refresh());

  const openEditor = (item: BudgetItemDTO | null) => {
    setEditing(item);
    setModalOpen(true);
    if (item) recordAmbient(item.ambient);
  };

  const closeEditor = useCallback(() => setModalOpen(false), []);

  const onSaved = (saved: BudgetItemDTO, created: boolean) => {
    setItems((list) => (created ? [...list, saved] : list.map((i) => (i.id === saved.id ? saved : i))));
    setModalOpen(false);
    lastRecorded.current = saved.ambient;
    setToast(created ? 'Item criado.' : 'Alterações salvas.');
    refresh();
  };

  const onDeleted = (id: string) => {
    setItems((list) => list.filter((i) => i.id !== id));
    setModalOpen(false);
    setToast('Item excluído.');
    refresh();
  };

  const toggleExpanded = (id: string) =>
    setExpanded((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  /** Marca sub-item como comprado com atualização otimista. */
  const toggleSubItem = async (item: BudgetItemDTO, subId: string, isBought: boolean) => {
    setTogglePending(subId);
    const previous = items;
    setItems((list) =>
      list.map((i) =>
        i.id === item.id ? { ...i, subItems: i.subItems.map((s) => (s.id === subId ? { ...s, isBought } : s)) } : i,
      ),
    );
    const res = await toggleSubItemBoughtAction(item.id, subId, isBought);
    setTogglePending(null);
    if (!res.ok) {
      setItems(previous);
      setToast(res.error);
      return;
    }
    setItems((list) => list.map((i) => (i.id === res.data.id ? res.data : i)));
    refresh();
  };

  return {
    items,
    shown,
    summary: overview.summary,
    filters,
    setQuery: (q: string) => setFilters((f) => ({ ...f, q })),
    setAmbient: (amb: string) => setFilters((f) => ({ ...f, amb })),
    setStatus: (status: PurchaseFilters['status']) => setFilters((f) => ({ ...f, status })),
    clearFilters: () => setFilters({ q: '', amb: '', status: '' }),
    hasFilters: !!(filters.q || filters.amb || filters.status),
    ambients,
    categories,
    statuses: PURCHASE_STATUSES,
    expanded,
    toggleExpanded,
    toggleSubItem,
    togglePending,
    modal: { open: modalOpen, item: editing, close: closeEditor, onSaved, onDeleted },
    openEditor,
    toast,
  };
}
