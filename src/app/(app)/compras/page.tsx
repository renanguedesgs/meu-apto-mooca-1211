import type { Metadata } from 'next';
import { container } from '@/infrastructure/container';
import { parseFilters } from '@/presentation/views/purchases/purchasesFilters';
import { PurchasesView } from '@/presentation/views/purchases/PurchasesView';

export const metadata: Metadata = { title: 'Compras' };

export default async function PurchasesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [overview, params] = await Promise.all([container.budgetItems().overview(), searchParams]);
  return <PurchasesView overview={overview} initialFilters={parseFilters(params)} />;
}
