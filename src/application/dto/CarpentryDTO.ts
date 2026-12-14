import type { CarpentrySpec, CarpentryTotals } from '@/domain';

export type CarpentrySpecDTO = CarpentrySpec;

export interface CarpentryOverviewDTO {
  specs: CarpentrySpecDTO[];
  totals: CarpentryTotals;
  ambients: string[];
}
