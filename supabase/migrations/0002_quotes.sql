-- Vários orçamentos por item de compra.
-- Execute com `npm run db:setup` (ou cole no SQL Editor do Supabase) ANTES de publicar esta versão.

create table if not exists quotes (
  id                    uuid primary key default gen_random_uuid(),
  budget_item_id        text not null references budget_items(id) on delete cascade,
  vendor                text not null check (length(vendor) between 1 and 120),
  contact               text not null default '',
  url                   text check (url is null or url ~* '^https?://'),
  amount_cents          integer not null check (amount_cents >= 0),
  shipping_included     boolean not null default false,
  installation_included boolean not null default false,
  lead_time_days        integer check (lead_time_days is null or lead_time_days between 0 and 3650),
  payment_terms         text not null default '',
  valid_until           date,
  received_at           date,
  notes                 text not null default '',
  is_selected           boolean not null default false,
  position              integer not null default 0,
  created_at            timestamptz not null default now()
);
create index if not exists quotes_item_idx on quotes (budget_item_id, position);
-- No máximo um orçamento escolhido por item.
create unique index if not exists quotes_one_selected_per_item on quotes (budget_item_id) where is_selected;
alter table quotes enable row level security;

-- Novo modo de valor: 'quotes' (orçado = orçamento escolhido ou o menor recebido).
alter table budget_items drop constraint if exists budget_items_amount_mode_check;
alter table budget_items add constraint budget_items_amount_mode_check check (amount_mode in ('manual','auto','quotes'));
alter table budget_items alter column amount_mode set default 'quotes';

-- Converte os valores "Orçado" digitados manualmente em orçamentos de verdade (marcados como escolhidos).
insert into quotes (budget_item_id, vendor, amount_cents, received_at, notes, is_selected)
select b.id,
       coalesce(nullif(b.vendor, ''), 'Fornecedor não informado'),
       b.quote_cents,
       case when b.id = 'i15' then date '2026-11-18' end,
       case when b.id = 'i15' then 'Orçamento 006.445 — total R$ 5.277,54 com desconto de R$ 527,54.'
            else 'Valor migrado do campo "Orçado" anterior.' end,
       true
from budget_items b
where b.amount_mode = 'manual'
  and b.quote_cents is not null
  and not exists (select 1 from quotes q where q.budget_item_id = b.id);

update budget_items set amount_mode = 'quotes' where amount_mode = 'manual';
