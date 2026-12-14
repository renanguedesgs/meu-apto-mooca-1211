import type { Sql } from 'postgres';
import type { CarpentrySpec, CarpentrySpecRepository } from '@/domain';

interface Row {
  id: number;
  position: number;
  ambient: string;
  assembly: string;
  code: string;
  quantity: number;
  dim_a: number;
  dim_b: number;
  thickness_m: number | null;
  color: string;
  area: number;
  notes: string;
  validation: string;
}

export class PgCarpentrySpecRepository implements CarpentrySpecRepository {
  constructor(private readonly sql: Sql) {}

  async findAll(): Promise<CarpentrySpec[]> {
    const rows = await this.sql<Row[]>`select * from carpentry_specs order by position`;
    return rows.map((r) => ({
      id: r.id,
      position: r.position,
      ambient: r.ambient,
      assembly: r.assembly,
      code: r.code,
      quantity: r.quantity,
      dimA: r.dim_a,
      dimB: r.dim_b,
      thicknessM: r.thickness_m,
      color: r.color,
      area: r.area,
      notes: r.notes,
      validation: r.validation,
    }));
  }
}
