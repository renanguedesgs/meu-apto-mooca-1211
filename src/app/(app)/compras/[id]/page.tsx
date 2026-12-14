import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { container } from '@/infrastructure/container';
import { ItemView } from '@/presentation/views/item/ItemView';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const item = await container.budgetItems().getById(id);
  return { title: item?.name ?? 'Item' };
}

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [item, overview] = await Promise.all([container.budgetItems().getById(id), container.budgetItems().overview()]);
  if (!item) notFound();
  return <ItemView initial={item} ambients={overview.ambients} categories={overview.categories} />;
}
