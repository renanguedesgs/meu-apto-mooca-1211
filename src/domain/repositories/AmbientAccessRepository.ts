import type { AmbientAccess } from '../entities/AmbientAccess';

export interface AmbientAccessRepository {
  record(userId: string, ambient: string, at: Date): Promise<void>;
  listRecent(userId: string, limit: number): Promise<AmbientAccess[]>;
}
