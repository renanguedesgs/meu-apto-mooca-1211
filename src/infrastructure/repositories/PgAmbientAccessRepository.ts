import type { Sql } from 'postgres';
import type { AmbientAccess, AmbientAccessRepository } from '@/domain';

interface Row {
  user_id: string;
  ambient: string;
  last_accessed_at: Date;
  access_count: number;
}

export class PgAmbientAccessRepository implements AmbientAccessRepository {
  constructor(private readonly sql: Sql) {}

  async record(userId: string, ambient: string, at: Date): Promise<void> {
    await this.sql`
      insert into ambient_accesses (user_id, ambient, last_accessed_at, access_count)
      values (${userId}, ${ambient}, ${at}, 1)
      on conflict (user_id, ambient) do update
        set last_accessed_at = excluded.last_accessed_at,
            access_count = ambient_accesses.access_count + 1`;
  }

  async listRecent(userId: string, limit: number): Promise<AmbientAccess[]> {
    const rows = await this.sql<Row[]>`
      select user_id::text as user_id, ambient, last_accessed_at, access_count
      from ambient_accesses where user_id = ${userId}
      order by last_accessed_at desc limit ${limit}`;
    return rows.map((r) => ({
      userId: r.user_id,
      ambient: r.ambient,
      lastAccessedAt: r.last_accessed_at,
      accessCount: r.access_count,
    }));
  }
}
