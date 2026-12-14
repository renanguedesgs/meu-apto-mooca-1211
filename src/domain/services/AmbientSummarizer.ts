import type { BudgetItem } from '../entities/BudgetItem';
import { BudgetSummaryCalculator, type BudgetSummary } from './BudgetSummaryCalculator';

/** Resumo financeiro de um cômodo/ambiente. */
export const AmbientSummarizer = {
  summarize(items: readonly BudgetItem[], ambient: string): BudgetSummary {
    return BudgetSummaryCalculator.compute(items.filter((i) => i.ambient === ambient));
  },

  /** Lista de ambientes distintos, ordenada como no protótipo. */
  distinctAmbients(items: readonly BudgetItem[]): string[] {
    return [...new Set(items.map((i) => i.ambient))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  },
};
