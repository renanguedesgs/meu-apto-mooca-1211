import { AmbientSummarizer, type AmbientAccessRepository, type BudgetItemRepository } from '@/domain';
import type { RecentAmbientDTO } from '../dto/RecentAmbientDTO';
import { ApplicationError } from '../errors/ApplicationError';

export class RecentAmbientService {
  constructor(
    private readonly accesses: AmbientAccessRepository,
    private readonly items: BudgetItemRepository,
  ) {}

  /** Registra que o usuário filtrou/abriu/editou itens de um ambiente. */
  async record(userId: string, ambient: string): Promise<void> {
    const name = ambient.trim();
    if (!name || name.length > 80) throw new ApplicationError('Ambiente inválido.', 'VALIDATION');
    await this.accesses.record(userId, name, new Date());
  }

  /** Últimos ambientes acessados pelo usuário, com resumo de valores do cômodo. */
  async listRecent(userId: string, limit = 6): Promise<RecentAmbientDTO[]> {
    const [recent, items] = await Promise.all([
      this.accesses.listRecent(userId, limit * 2),
      this.items.findAll(),
    ]);
    const existing = new Set(items.map((i) => i.ambient));
    return recent
      .filter((r) => existing.has(r.ambient))
      .slice(0, limit)
      .map((r) => {
        const s = AmbientSummarizer.summarize(items, r.ambient);
        return {
          ambient: r.ambient,
          lastAccessedAt: r.lastAccessedAt.toISOString(),
          accessCount: r.accessCount,
          itemsCount: s.total,
          quoted: s.quoted?.reais ?? null,
          paid: s.spent?.reais ?? null,
          remaining: s.remaining?.reais ?? null,
          done: s.done,
          active: s.active,
        };
      });
  }
}
