/**
 * Gera `supabase/seed.sql` a partir de src/infrastructure/seed/seedData.ts,
 * para quem preferir rodar o seed direto no SQL Editor do Supabase.
 * Uso: npm run db:seed-sql
 */
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { SEED_ITEMS, SEED_SPECS, SEED_USERS } from '../src/infrastructure/seed/seedData';

const lit = (v: string | number | null): string => {
  if (v === null) return 'null';
  if (typeof v === 'number') return String(v);
  return `'${v.replace(/'/g, "''")}'`;
};
const cents = (v: number | null) => (v === null ? null : Math.round(v * 100));

const users = SEED_USERS.map((u) => `  (${lit(u.name)}, ${lit(u.email)}, ${lit(u.passwordHash)})`).join(',\n');
const items = SEED_ITEMS.map(
  (i, p) =>
    `  (${[i.id, i.name, i.amb, i.cat, i.qty, i.unit, i.bought, i.status, cents(i.quote), cents(i.paid), i.vendor, i.date || null, i.note, i.source]
      .map(lit)
      .join(', ')}, 'quotes', ${p})`,
).join(',\n');
const specs = SEED_SPECS.map(
  (s, p) => `  (${[p, s.amb, s.conj, s.codigo, s.qtd, s.a, s.b, s.esp, s.cor, s.area, s.obs, s.validar].map(lit).join(', ')})`,
).join(',\n');

const quotes = SEED_ITEMS.filter((i) => i.quote !== null)
  .map(
    (i) =>
      `  (${lit(i.id)}, ${lit(i.vendor || 'Fornecedor não informado')}, ${cents(i.quote)}, ${
        i.id === 'i15' ? "date '2026-11-18'" : 'null'
      }, ${lit(i.id === 'i15' ? 'Orçamento 006.445 — total R$ 5.277,54 com desconto de R$ 527,54.' : 'Referência de preço exibida na proposta.')}, true)`,
  )
  .join(',\n');

const sql = `-- Gerado por scripts/generate-seed-sql.ts — não edite à mão.
-- Rode DEPOIS das migrations em supabase/migrations (0001, 0002…). Idempotente.

insert into app_users (name, email, password_hash) values
${users}
on conflict (email) do nothing;

-- Itens de compra: só insere se a tabela estiver vazia.
insert into budget_items (id, name, ambient, category, planned_quantity, unit, bought_quantity, status, quote_cents, paid_cents, vendor, purchase_date, note, source, amount_mode, position)
select id, name, ambient, category, planned_quantity::double precision, unit, bought_quantity::double precision,
       status, quote_cents::int, paid_cents::int, vendor, purchase_date::date, note, source, amount_mode, position::int
from (values
${items}
) as v(id, name, ambient, category, planned_quantity, unit, bought_quantity, status, quote_cents, paid_cents, vendor, purchase_date, note, source, amount_mode, position)
where not exists (select 1 from budget_items);

-- Orçamentos iniciais (valores já cotados no protótipo), só se ainda não houver orçamentos.
insert into quotes (budget_item_id, vendor, amount_cents, received_at, notes, is_selected)
select * from (values
${quotes}
) as v(budget_item_id, vendor, amount_cents, received_at, notes, is_selected)
where not exists (select 1 from quotes)
  and exists (select 1 from budget_items b where b.id = v.budget_item_id);

insert into carpentry_specs (position, ambient, assembly, code, quantity, dim_a, dim_b, thickness_m, color, area, notes, validation) values
${specs}
on conflict (position) do nothing;
`;

const out = path.join(process.cwd(), 'supabase', 'seed.sql');
writeFile(out, sql, 'utf8').then(() => console.log(`✓ ${out}`));
