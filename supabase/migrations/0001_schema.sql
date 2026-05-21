-- ============================================================
-- Dashboard de Frota — schema inicial
-- ============================================================

-- Helper: extensão de UUID (Supabase já habilita por padrão)
create extension if not exists "pgcrypto";

-- ----------------------
-- Profiles (espelha auth.users com role)
-- ----------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'viewer' check (role in ('admin','viewer')),
  created_at timestamptz not null default now()
);

-- Trigger: ao criar usuário no auth, cria profile
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email), 'viewer');
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ----------------------
-- Veículos — todas as colunas da planilha "FROTA CONSOLIDADA"
-- ----------------------
create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  placa text not null unique,
  modelo text,
  versao text,
  ano_fab int,
  ano_mod int,
  cor text,
  motor text,
  tanque_l int,
  centro_custo text,
  dono text,
  renavam text,
  chassi text,
  valor_fipe numeric(12,2),
  doc_ano int,
  status text not null default 'em atividade'
    check (status in ('em atividade','oficina','inativo','vendido','baixado')),
  gravame text check (gravame in ('alienado','nada consta')),
  banco_alienacao text,
  pct_jeronimo numeric(5,2),
  pct_douglas numeric(5,2),
  valor_jeronimo numeric(12,2),
  valor_douglas numeric(12,2),
  observacoes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists vehicles_placa_idx on public.vehicles (placa);
create index if not exists vehicles_status_idx on public.vehicles (status);
create index if not exists vehicles_centro_custo_idx on public.vehicles (centro_custo);

-- ----------------------
-- Conformidade (1:1 com vehicles) — flags operacionais
-- ----------------------
create table if not exists public.vehicle_compliance (
  vehicle_id uuid primary key references public.vehicles(id) on delete cascade,
  has_tracker boolean not null default false,
  tracker_provider text,
  has_logbook boolean not null default false,
  has_maintenance_plan boolean not null default false,
  fuel_card_number text,
  notes text,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

-- Auto-cria linha de conformidade quando veículo é inserido
create or replace function public.ensure_compliance_row()
returns trigger language plpgsql as $$
begin
  insert into public.vehicle_compliance (vehicle_id)
  values (new.id)
  on conflict (vehicle_id) do nothing;
  return new;
end;
$$;

drop trigger if exists trg_vehicle_compliance on public.vehicles;
create trigger trg_vehicle_compliance
  after insert on public.vehicles
  for each row execute procedure public.ensure_compliance_row();

-- ----------------------
-- Planos de manutenção
-- ----------------------
create table if not exists public.maintenance_plans (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  type text not null,
  interval_km int,
  last_service_km int,
  last_service_date date,
  next_service_km int,
  next_service_date date,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists maintenance_plans_vehicle_idx on public.maintenance_plans (vehicle_id);

-- ----------------------
-- Checkbits — catálogo de itens do checklist
-- ----------------------
create table if not exists public.checkbits_items_catalog (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  sort_order int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ----------------------
-- Checkbits — runs (uma por veículo por dia ter/qui)
-- ----------------------
create table if not exists public.checkbits_runs (
  id uuid primary key default gen_random_uuid(),
  vehicle_id uuid not null references public.vehicles(id) on delete cascade,
  run_date date not null,
  weekday text not null check (weekday in ('tue','thu')),
  status text not null default 'pending' check (status in ('pending','ok','issue')),
  completed_at timestamptz,
  completed_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique (vehicle_id, run_date)
);

create index if not exists checkbits_runs_date_idx on public.checkbits_runs (run_date);
create index if not exists checkbits_runs_status_idx on public.checkbits_runs (status);

-- ----------------------
-- Checkbits — itens de cada run
-- ----------------------
create table if not exists public.checkbits_run_items (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.checkbits_runs(id) on delete cascade,
  item_id uuid not null references public.checkbits_items_catalog(id),
  status text not null check (status in ('ok','warning','issue')),
  notes text,
  unique (run_id, item_id)
);

-- ============================================================
-- RLS — leitura para autenticado; escrita só admin
-- ============================================================
alter table public.profiles enable row level security;
alter table public.vehicles enable row level security;
alter table public.vehicle_compliance enable row level security;
alter table public.maintenance_plans enable row level security;
alter table public.checkbits_items_catalog enable row level security;
alter table public.checkbits_runs enable row level security;
alter table public.checkbits_run_items enable row level security;

-- helper: is_admin()
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- profiles: usuário lê o próprio; admin lê todos; admin atualiza role
drop policy if exists "profiles read self" on public.profiles;
create policy "profiles read self" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles admin write" on public.profiles;
create policy "profiles admin write" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- vehicles: qualquer autenticado lê; admin escreve
drop policy if exists "vehicles read auth" on public.vehicles;
create policy "vehicles read auth" on public.vehicles
  for select using (auth.role() = 'authenticated');

drop policy if exists "vehicles admin insert" on public.vehicles;
create policy "vehicles admin insert" on public.vehicles
  for insert with check (public.is_admin());

drop policy if exists "vehicles admin update" on public.vehicles;
create policy "vehicles admin update" on public.vehicles
  for update using (public.is_admin()) with check (public.is_admin());

drop policy if exists "vehicles admin delete" on public.vehicles;
create policy "vehicles admin delete" on public.vehicles
  for delete using (public.is_admin());

-- vehicle_compliance
drop policy if exists "compliance read auth" on public.vehicle_compliance;
create policy "compliance read auth" on public.vehicle_compliance
  for select using (auth.role() = 'authenticated');

drop policy if exists "compliance admin write" on public.vehicle_compliance;
create policy "compliance admin write" on public.vehicle_compliance
  for all using (public.is_admin()) with check (public.is_admin());

-- maintenance_plans
drop policy if exists "mplans read auth" on public.maintenance_plans;
create policy "mplans read auth" on public.maintenance_plans
  for select using (auth.role() = 'authenticated');

drop policy if exists "mplans admin write" on public.maintenance_plans;
create policy "mplans admin write" on public.maintenance_plans
  for all using (public.is_admin()) with check (public.is_admin());

-- checkbits catálogo
drop policy if exists "cat read auth" on public.checkbits_items_catalog;
create policy "cat read auth" on public.checkbits_items_catalog
  for select using (auth.role() = 'authenticated');

drop policy if exists "cat admin write" on public.checkbits_items_catalog;
create policy "cat admin write" on public.checkbits_items_catalog
  for all using (public.is_admin()) with check (public.is_admin());

-- checkbits runs: leitura geral; insert/update por qualquer autenticado
-- (qualquer membro da equipe pode preencher o checklist)
drop policy if exists "runs read auth" on public.checkbits_runs;
create policy "runs read auth" on public.checkbits_runs
  for select using (auth.role() = 'authenticated');

drop policy if exists "runs auth insert" on public.checkbits_runs;
create policy "runs auth insert" on public.checkbits_runs
  for insert with check (auth.role() = 'authenticated');

drop policy if exists "runs auth update" on public.checkbits_runs;
create policy "runs auth update" on public.checkbits_runs
  for update using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');

drop policy if exists "runs admin delete" on public.checkbits_runs;
create policy "runs admin delete" on public.checkbits_runs
  for delete using (public.is_admin());

-- checkbits run items
drop policy if exists "items read auth" on public.checkbits_run_items;
create policy "items read auth" on public.checkbits_run_items
  for select using (auth.role() = 'authenticated');

drop policy if exists "items auth write" on public.checkbits_run_items;
create policy "items auth write" on public.checkbits_run_items
  for all using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
