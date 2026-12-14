import type { PurchaseStatus } from '@/domain/enums/PurchaseStatus';
import { cn } from '@/presentation/lib/cn';
import { statusClasses } from './StatusBadge.styles';

export function StatusBadge({ status, className }: { status: PurchaseStatus; className?: string }) {
  const s = statusClasses(status);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset',
        s.badge,
        className,
      )}
    >
      <span aria-hidden className={cn('h-1.5 w-1.5 rounded-full', s.dot)} />
      {status}
    </span>
  );
}
