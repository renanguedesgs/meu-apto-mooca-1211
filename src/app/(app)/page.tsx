import { requireUser } from '@/infrastructure/auth/session';
import { container } from '@/infrastructure/container';
import { DashboardView } from '@/presentation/views/dashboard/DashboardView';

export default async function DashboardPage() {
  const user = await requireUser();
  const [overview, recent] = await Promise.all([
    container.budgetItems().overview(),
    container.recentAmbients().listRecent(user.id, 6),
  ]);
  return <DashboardView user={user} overview={overview} recent={recent} />;
}
