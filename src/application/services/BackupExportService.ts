import { DomainError, todayInSaoPaulo, type BudgetItemRepository } from '@/domain';
import type { BackupFileV3 } from '../dto/BackupDTO';
import { ApplicationError } from '../errors/ApplicationError';
import { backupItemToDomain, budgetItemToBackup, budgetItemToDTO } from '../mappers/budgetItemMapper';
import type { BackupSerializer, ExportedFile } from '../ports/BackupSerializer';
import type { IdGenerator } from '../ports/IdGenerator';
import { backupFileSchema } from '../validation/backupSchema';

export const MAX_BACKUP_BYTES = 4 * 1024 * 1024;

export class BackupExportService {
  constructor(
    private readonly repo: BudgetItemRepository,
    private readonly serializer: BackupSerializer,
    private readonly ids: IdGenerator,
  ) {}

  async exportJson(): Promise<ExportedFile> {
    const items = await this.repo.findAll();
    const backup: BackupFileV3 = {
      version: 3,
      app: 'mooca-1211-compras',
      exportedAt: new Date().toISOString(),
      items: items.map(budgetItemToBackup),
    };
    return this.serializer.toJson(backup);
  }

  async exportCsv(): Promise<ExportedFile> {
    const items = await this.repo.findAll();
    const today = todayInSaoPaulo();
    return this.serializer.toCsv(items.map((i) => budgetItemToDTO(i, today)));
  }

  /**
   * Valida e substitui todos os itens pelos do backup (v1 do protótipo ou v2 desta aplicação).
   * Operação atômica: ou importa tudo, ou nada.
   */
  async importBackup(text: string, userId: string): Promise<{ imported: number; subItems: number; quotes: number }> {
    if (text.length > MAX_BACKUP_BYTES) {
      throw new ApplicationError('Arquivo muito grande (máx. 4 MB).', 'INVALID_BACKUP');
    }
    let raw: unknown;
    try {
      raw = this.serializer.parse(text);
    } catch {
      throw new ApplicationError('Backup inválido: o arquivo não é um JSON válido.', 'INVALID_BACKUP');
    }
    const parsed = backupFileSchema.safeParse(raw);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const where = issue?.path.length ? ` (campo ${issue.path.join('.')})` : '';
      throw new ApplicationError(`Backup inválido${where}.`, 'INVALID_BACKUP');
    }
    try {
      const items = parsed.data.items.map((b, idx) => backupItemToDomain(b, idx, this.ids));
      await this.repo.replaceAll(items, userId);
      return {
        imported: items.length,
        subItems: items.reduce((a, i) => a + i.subItems.length, 0),
        quotes: items.reduce((a, i) => a + i.quotes.length, 0),
      };
    } catch (e) {
      if (e instanceof DomainError) throw new ApplicationError(`Backup inválido: ${e.message}`, 'INVALID_BACKUP');
      throw e;
    }
  }
}
