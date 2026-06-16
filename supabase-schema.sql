create table if not exists public.expenses (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  amount numeric not null default 0,
  date date not null,
  category text not null,
  type text not null default 'daily',
  payment text not null default '信用卡',
  currency text not null default 'USD',
  investment_type text,
  symbol text,
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.fixed_expenses (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  group_id text not null default 'us',
  name text not null,
  amount numeric not null default 0,
  category text not null default 'other',
  payment text not null default '信用卡',
  currency text not null default 'USD',
  frequency text not null default 'monthly',
  start_month text not null default '2026-01',
  investment_type text,
  symbol text,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  monthly_income numeric not null default 9300,
  food_budget numeric not null default 1000,
  travel_fund numeric not null default 200,
  budget numeric not null default 1200,
  theme text not null default 'dark',
  fixed_version integer not null default 5,
  updated_at timestamptz not null default now()
);

alter table public.expenses enable row level security;
alter table public.fixed_expenses enable row level security;
alter table public.settings enable row level security;

create policy "users read own expenses" on public.expenses
for select to authenticated using (auth.uid() = user_id);
create policy "users insert own expenses" on public.expenses
for insert to authenticated with check (auth.uid() = user_id);
create policy "users update own expenses" on public.expenses
for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users delete own expenses" on public.expenses
for delete to authenticated using (auth.uid() = user_id);

create policy "users read own fixed_expenses" on public.fixed_expenses
for select to authenticated using (auth.uid() = user_id);
create policy "users insert own fixed_expenses" on public.fixed_expenses
for insert to authenticated with check (auth.uid() = user_id);
create policy "users update own fixed_expenses" on public.fixed_expenses
for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users delete own fixed_expenses" on public.fixed_expenses
for delete to authenticated using (auth.uid() = user_id);

create policy "users read own settings" on public.settings
for select to authenticated using (auth.uid() = user_id);
create policy "users insert own settings" on public.settings
for insert to authenticated with check (auth.uid() = user_id);
create policy "users update own settings" on public.settings
for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users delete own settings" on public.settings
for delete to authenticated using (auth.uid() = user_id);

alter table public.expenses add column if not exists investment_type text;
alter table public.expenses add column if not exists symbol text;
alter table public.fixed_expenses add column if not exists frequency text not null default 'monthly';
alter table public.fixed_expenses add column if not exists start_month text not null default '2026-01';
alter table public.fixed_expenses add column if not exists investment_type text;
alter table public.fixed_expenses add column if not exists symbol text;
