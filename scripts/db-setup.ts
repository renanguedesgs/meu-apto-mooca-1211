/**
 * Aplica as migrations de `supabase/migrations` e executa o seed inicial.
 * Uso: npm run db:setup   (lê .env.local / .env)
 */
import { config } from 'dotenv';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { createSqlClient } from '../src/infrastructure/database/createSqlClient';
import { seedDatabase } from '../src/infrastructure/seed/seedDatabase';

config({ path: '.env.local' });
config({ path: '.env' });

async function main() {
  const url = process.env.DIRECT_URL || process.env.DATABASE_URL;
  if (!url) throw new Error('Defina DIRECT_URL ou DATABASE_URL em .env.local');
  const sql = createSqlClient(url, { max: 1 });
  try {
    await sql`create table if not exists schema_migrations (name text primary key, applied_at timestamptz not null default now())`;
    const dir = path.join(process.cwd(), 'supabase', 'migrations');
    const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort();
    const applied = new Set((await sql<{ name: string }[]>`select name from schema_migrations`).map((r) => r.name));

    for (const file of files) {
      if (applied.has(file)) {
        console.log(`• ${file} (já aplicada)`);
        continue;
      }
      const content = await readFile(path.join(dir, file), 'utf8');
      await sql.begin(async (tx) => {
        await tx.unsafe(content);
        await tx`insert into schema_migrations (name) values (${file})`;
      });
      console.log(`✓ ${file}`);
    }

    const r = await seedDatabase(sql);
    console.log(`✓ seed: ${r.users} usuário(s) novo(s), ${r.items} item(ns) de compra, ${r.specs} peças de marcenaria`);
  } finally {
    await sql.end({ timeout: 5 });
  }
}

main().catch((e: unknown) => {
  console.error('✗ Falha no setup do banco:', e instanceof Error ? e.message : e);
  process.exit(1);
});
