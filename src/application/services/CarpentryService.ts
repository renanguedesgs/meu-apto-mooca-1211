import { computeCarpentryTotals, type CarpentrySpecRepository } from '@/domain';
import type { CarpentryOverviewDTO } from '../dto/CarpentryDTO';

export class CarpentryService {
  constructor(private readonly repo: CarpentrySpecRepository) {}

  async overview(): Promise<CarpentryOverviewDTO> {
    const specs = await this.repo.findAll();
    const ambients: string[] = [];
    for (const s of specs) if (!ambients.includes(s.ambient)) ambients.push(s.ambient);
    return { specs, totals: computeCarpentryTotals(specs), ambients };
  }
}
