import type { BudgetItem } from '../entities/BudgetItem';

export interface BudgetItemRepository {
  findAll(): Promise<BudgetItem[]>;
  findById(id: string): Promise<BudgetItem | null>;
  /** Insere ou atualiza o agregado completo (item + sub-itens) de forma atômica. */
  save(item: BudgetItem, userId: string): Promise<void>;
  delete(id: string): Promise<boolean>;
  /** Substitui todos os itens (importação de backup), de forma atômica. */
  replaceAll(items: readonly BudgetItem[], userId: string): Promise<void>;
  nextPosition(): Promise<number>;
}
