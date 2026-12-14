import { requireUser } from '@/infrastructure/auth/session';
import { MainLayout } from '@/presentation/components/shared/MainLayout';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return <MainLayout user={user}>{children}</MainLayout>;
}
