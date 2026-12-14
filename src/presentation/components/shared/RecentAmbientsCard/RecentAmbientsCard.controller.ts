import type { RecentAmbientDTO } from '@/application';
import { brl, plural, relativeTime } from '@/presentation/lib/format';

export interface RecentAmbientView {
  key: string;
  ambient: string;
  href: string;
  when: string;
  itemsLabel: string;
  quoted: string;
  paid: string;
  remaining: string;
  progress: number;
  progressLabel: string;
}

export function buildRecentAmbientViews(items: readonly RecentAmbientDTO[], now = new Date()): RecentAmbientView[] {
  return items.map((r) => ({
    key: r.ambient,
    ambient: r.ambient,
    href: `/compras?amb=${encodeURIComponent(r.ambient)}`,
    when: relativeTime(r.lastAccessedAt, now),
    itemsLabel: plural(r.itemsCount, 'item', 'itens'),
    quoted: brl(r.quoted),
    paid: brl(r.paid),
    remaining: brl(r.remaining),
    progress: r.active ? (100 * r.done) / r.active : 0,
    progressLabel: `${r.done} / ${r.active} comprados`,
  }));
}
