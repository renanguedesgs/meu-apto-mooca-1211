export interface RecentAmbientDTO {
  ambient: string;
  lastAccessedAt: string;
  accessCount: number;
  itemsCount: number;
  quoted: number | null;
  paid: number | null;
  remaining: number | null;
  done: number;
  active: number;
}
