'use client';

import { useMemo, useState } from 'react';
import type { CarpentryOverviewDTO } from '@/application';
import { computeCarpentryTotals } from '@/domain/entities/CarpentrySpec';

export function useCarpentryView(overview: CarpentryOverviewDTO) {
  const [query, setQuery] = useState('');
  const [ambient, setAmbient] = useState('');

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return overview.specs.filter(
      (s) =>
        (!ambient || s.ambient === ambient) &&
        (!q || [s.ambient, s.assembly, s.code, s.color, s.notes, s.validation].join(' ').toLowerCase().includes(q)),
    );
  }, [overview.specs, query, ambient]);

  const filteredTotals = useMemo(() => computeCarpentryTotals(shown), [shown]);

  /** Totais por ambiente para os chips de resumo. */
  const byAmbient = useMemo(
    () =>
      overview.ambients.map((a) => {
        const t = computeCarpentryTotals(overview.specs.filter((s) => s.ambient === a));
        return { ambient: a, ...t };
      }),
    [overview],
  );

  return {
    query,
    setQuery,
    ambient,
    setAmbient,
    shown,
    totals: overview.totals,
    filteredTotals,
    isFiltered: !!(query || ambient),
    byAmbient,
    ambients: overview.ambients,
    clear: () => {
      setQuery('');
      setAmbient('');
    },
  };
}
