export interface AmbientAccess {
  userId: string;
  ambient: string;
  lastAccessedAt: Date;
  accessCount: number;
}

export type AmbientAccessKind = 'filter' | 'open' | 'edit';
