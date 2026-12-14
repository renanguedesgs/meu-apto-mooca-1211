import type { Metadata } from 'next';
import { container } from '@/infrastructure/container';
import { DataView } from '@/presentation/views/data/DataView';

export const metadata: Metadata = { title: 'Dados & backup' };

export default async function DataPage() {
  const { items } = await container.budgetItems().overview();
  return (
    <DataView
      itemCount={items.length}
      subItemCount={items.reduce((a, i) => a + i.subItems.length, 0)}
      quoteCount={items.reduce((a, i) => a + i.quotes.length, 0)}
    />
  );
}
