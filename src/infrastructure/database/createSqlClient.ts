import postgres, { type Sql } from 'postgres';

/**
 * Cliente PostgreSQL compatível com o pooler do Supabase (Supavisor, modo transação):
 * `prepare: false` é obrigatório nesse modo.
 */
export function createSqlClient(url: string, opts: { max?: number } = {}): Sql {
  const isLocal = /@(localhost|127\.0\.0\.1)(:|\/)/.test(url);
  return postgres(url, {
    prepare: false,
    max: opts.max ?? 5,
    idle_timeout: 20,
    connect_timeout: 15,
    ssl: isLocal ? false : 'require',
    onnotice: () => undefined,
  });
}
