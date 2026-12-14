import type { Sql } from 'postgres';
import { SEED_ITEMS, SEED_SPECS, SEED_USERS } from './seedData';

/**
 * Seed idempotente:
 * - usuários: insere se o e-mail não existir (não sobrescreve senha alterada)
 * - itens: só insere quando a tabela está vazia (não ressuscita itens excluídos)
 * - marcenaria: upsert por posição (referência de projeto, sempre igual à R13)
 */
export async function seedDatabase(sql: Sql): Promise<{ users: number; items: number; specs: number }> {
  return sql.begin(async (tx) => {
    let users = 0;
    for (const u of SEED_USERS) {
      const r = await tx`
        insert into app_users (name, email, password_hash)
        values (${u.name}, ${u.email}, ${u.passwordHash})
        on conflict (email) do nothing`;
      users += r.count;
    }

    let items = 0;
    const [{ count } = { count: 0 }] = await tx<{ count: number }[]>`select count(*)::int as count from budget_items`;
    if (count === 0) {
      const rows = SEED_ITEMS.map((i, position) => ({
        id: i.id,
        name: i.name,
        ambient: i.amb,
        category: i.cat,
        planned_quantity: i.qty,
        unit: i.unit,
        bought_quantity: i.bought,
        status: i.status,
        quote_cents: i.quote === null ? null : Math.round(i.quote * 100),
        paid_cents: i.paid === null ? null : Math.round(i.paid * 100),
        vendor: i.vendor,
        purchase_date: i.date || null,
        note: i.note,
        source: i.source,
        amount_mode: 'manual',
        position,
      }));
      await tx`insert into budget_items ${tx(rows)}`;
      items = rows.length;
    }

    const specRows = SEED_SPECS.map((s, position) => ({
      position,
      ambient: s.amb,
      assembly: s.conj,
      code: s.codigo,
      quantity: s.qtd,
      dim_a: s.a,
      dim_b: s.b,
      thickness_m: s.esp,
      color: s.cor,
      area: s.area,
      notes: s.obs,
      validation: s.validar,
    }));
    await tx`
      insert into carpentry_specs ${tx(specRows)}
      on conflict (position) do update set
        ambient = excluded.ambient, assembly = excluded.assembly, code = excluded.code,
        quantity = excluded.quantity, dim_a = excluded.dim_a, dim_b = excluded.dim_b,
        thickness_m = excluded.thickness_m, color = excluded.color, area = excluded.area,
        notes = excluded.notes, validation = excluded.validation`;

    return { users, items, specs: specRows.length };
  });
}
