'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { BudgetItemDTO, PurchasesOverviewDTO } from '@/application';
import { PURCHASE_STATUSES } from '@/domain/enums/PurchaseStatus';
import { recordAmbientAccessAction } from '@/presentation/actions/ambient.actions';
import { FOCUS_OPTIONS, filterItems, filtersToSearch, groupByAmbient, type PurchaseFilters } from './purchasesFilters';

export function usePurchasesView(overview: PurchasesOverviewDTO, initialFilters: PurchaseFilters) {
  const router = useRouter();
  const [filters, setFilters] = useState<PurchaseFilters>(initialFilters);
  const [modalOpen, setModalOpen] = useState(false);
  const lastRecorded = useRef('');

  // Filtros refletidos na URL (link compartilhável) sem nova renderização no servidor.
  useEffect(() => {
    window.history.replaceState(null, '', `/compras${filtersToSearch(filters)}`);
  }, [filters]);

  // Filtrar por ambiente conta como acesso (aparece em "Últimos locais").
  useEffect(() => {
    if (filters.amb && filters.amb !== lastRecorded.current) {
      lastRecorded.current = filters.amb;
      void recordAmbientAccessAction(filters.amb);
    }
  }, [filters.amb]);

  const shown = useMemo(() => filterItems(overview.items, filters), [overview.items, filters]);
  const groups = useMemo(() => groupByAmbient(shown, overview.ambients), [shown, overview.ambients]);

  /** Contagem por ambiente (respeitando busca/situação/foco) para os chips. */
  const ambientCounts = useMemo(() => {
    const base = filterItems(overview.items, { ...filters, amb: '' });
    return overview.ambients.map((a) => ({ ambient: a, count: base.filter((i) => i.ambient === a).length }));
  }, [overview, filters]);

  const focusCounts = useMemo(
    () =>
      Object.fromEntries(
        FOCUS_OPTIONS.map((o) => [o.id, filterItems(overview.items, { ...filters, focus: o.id }).length]),
      ) as Record<string, number>,
    [overview.items, filters],
  );

  const set = useCallback(<K extends keyof PurchaseFilters>(key: K, value: PurchaseFilters[K]) => {
    setFilters((f) => ({ ...f, [key]: value }));
  }, []);

  return {
    overview,
    filters,
    setQuery: (q: string) => set('q', q),
    setAmbient: (amb: string) => set('amb', filters.amb === amb ? '' : amb),
    setStatus: (s: PurchaseFilters['status']) => set('status', s),
    setFocus: (f: PurchaseFilters['focus']) => set('focus', f),
    clearFilters: () => setFilters({ q: '', amb: '', status: '', focus: '' }),
    hasFilters: !!(filters.q || filters.amb || filters.status || filters.focus),
    shown,
    groups,
    ambientCounts,
    focusOptions: FOCUS_OPTIONS,
    focusCounts,
    statuses: PURCHASE_STATUSES,
    modal: {
      open: modalOpen,
      show: () => setModalOpen(true),
      close: () => setModalOpen(false),
      onSaved: (item: BudgetItemDTO) => {
        setModalOpen(false);
        router.push(`/compras/${encodeURIComponent(item.id)}`);
      },
    },
  };
}
