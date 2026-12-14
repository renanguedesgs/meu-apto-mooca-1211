import type { BackupFileV2 } from '../dto/BackupDTO';
import type { BudgetItemDTO } from '../dto/BudgetItemDTO';

export interface ExportedFile {
  filename: string;
  mimeType: string;
  content: string;
}

export interface BackupSerializer {
  /** Backup JSON completo (v2), compatível para reimportação. */
  toJson(backup: BackupFileV2): ExportedFile;
  /** Planilha CSV com BOM UTF-8 e separador ";" (Excel PT-BR). */
  toCsv(items: readonly BudgetItemDTO[]): ExportedFile;
  /** Converte texto do arquivo em objeto JSON bruto (a validação fica na aplicação). */
  parse(text: string): unknown;
}
