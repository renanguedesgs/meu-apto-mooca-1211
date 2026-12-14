-- Mooca 1211 • Compras da reforma — schema inicial
-- Execute no Supabase (SQL Editor) ou via `npm run db:setup`.

create extension if not exists pgcrypto;

-- ── Usuários ────────────────────────────────────────────────────────────────
create table if not exists app_users (
  id            uuid primary key default gen_random_uuid(),
  name          text not null check (length(name) between 1 and 120),
  email         text not null unique check (email = lower(email)),
  password_hash text not null,
  created_at    timestamptz not null default now()
);

-- ── Itens de orçamento (agregado raiz) ──────────────────────────────────────
create table if not exists budget_items (
  id               text primary key,
  name             text not null,
  ambient          text not null,
  category         text not null default '',
  planned_quantity double precision check (planned_quantity is null or planned_quantity >= 0),
  unit             text not null default '',
  bought_quantity  double precision check (bought_quantity is null or bought_quantity >= 0),
  status           text not null check (status in ('A confirmar','Falta comprar','Cotado','Parcial','Comprado','Não se aplica')),
  quote_cents      integer check (quote_cents is null or quote_cents >= 0),
  paid_cents       integer check (paid_cents is null or paid_cents >= 0),
  vendor           text not null default '',
  purchase_date    date,
  note             text not null default '',
  source           text not null default '',
  amount_mode      text not null default 'manual' check (amount_mode in ('manual','auto')),
  position         integer not null default 0,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  updated_by       uuid references app_users(id) on delete set null
);
create index if not exists budget_items_ambient_idx on budget_items (ambient);
create index if not exists budget_items_position_idx on budget_items (position);

-- ── Sub-itens (itens a comprar com link) ────────────────────────────────────
create table if not exists purchase_sub_items (
  id               uuid primary key default gen_random_uuid(),
  budget_item_id   text not null references budget_items(id) on delete cascade,
  name             text not null,
  url              text not null check (url ~* '^https?://'),
  quantity         double precision not null default 1 check (quantity > 0),
  unit_price_cents integer check (unit_price_cents is null or unit_price_cents >= 0),
  is_bought        boolean not null default false,
  position         integer not null default 0,
  created_at       timestamptz not null default now()
);
create index if not exists purchase_sub_items_item_idx on purchase_sub_items (budget_item_id, position);

-- ── Últimos ambientes acessados por usuário ─────────────────────────────────
create table if not exists ambient_accesses (
  user_id          uuid not null references app_users(id) on delete cascade,
  ambient          text not null,
  last_accessed_at timestamptz not null default now(),
  access_count     integer not null default 1,
  primary key (user_id, ambient)
);
create index if not exists ambient_accesses_recent_idx on ambient_accesses (user_id, last_accessed_at desc);

-- ── Referência técnica de marcenaria (R13) ──────────────────────────────────
create table if not exists carpentry_specs (
  id          serial primary key,
  position    integer not null unique,
  ambient     text not null,
  assembly    text not null,
  code        text not null,
  quantity    integer not null check (quantity > 0),
  dim_a       double precision not null,
  dim_b       double precision not null,
  thickness_m double precision,
  color       text not null default '',
  area        double precision not null,
  notes       text not null default '',
  validation  text not null default ''
);

-- ── Segurança ───────────────────────────────────────────────────────────────
-- A aplicação acessa o banco apenas pelo servidor (role postgres via DATABASE_URL).
-- RLS ligado SEM políticas bloqueia a API REST pública do Supabase (chaves anon/authenticated).
alter table app_users          enable row level security;
alter table budget_items       enable row level security;
alter table purchase_sub_items enable row level security;
alter table ambient_accesses   enable row level security;
alter table carpentry_specs    enable row level security;
