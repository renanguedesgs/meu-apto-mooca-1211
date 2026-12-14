import type { Metadata } from 'next';
import { container } from '@/infrastructure/container';
import { CarpentryView } from '@/presentation/views/carpentry/CarpentryView';

export const metadata: Metadata = { title: 'Marcenaria' };

export default async function CarpentryPage() {
  const overview = await container.carpentry().overview();
  return <CarpentryView overview={overview} />;
}
