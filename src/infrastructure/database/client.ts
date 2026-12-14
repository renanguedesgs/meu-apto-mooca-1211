import 'server-only';
import type { Sql } from 'postgres';
import { getEnv } from '../config/env';
import { createSqlClient } from './createSqlClient';

const globalForDb = globalThis as unknown as { __moocaSql?: Sql };

/** Singleton (reaproveitado entre hot-reloads em dev e invocações quentes na Vercel). */
export function getSql(): Sql {
  if (!globalForDb.__moocaSql) {
    globalForDb.__moocaSql = createSqlClient(getEnv().DATABASE_URL, { max: getEnv().DATABASE_POOL_MAX });
  }
  return globalForDb.__moocaSql;
}
