create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz default now()
);

create table public.demo_wallets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  balance numeric(12,2) not null default 0,
  created_at timestamptz default now()
);

create table public.bank_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  bank_name text,
  account_label text,
  created_at timestamptz default now()
);

create table public.demo_charges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  description text,
  amount numeric(12,2) not null,
  status text default 'pending',
  created_at timestamptz default now()
);

create table public.demo_sales (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  description text,
  amount numeric(12,2) not null,
  status text default 'simulated',
  created_at timestamptz default now()
);

create table public.demo_transfers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recipient text,
  amount numeric(12,2) not null,
  status text default 'simulated',
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.demo_wallets enable row level security;
alter table public.bank_accounts enable row level security;
alter table public.demo_charges enable row level security;
alter table public.demo_sales enable row level security;
alter table public.demo_transfers enable row level security;

create policy "profile_owner"
on public.profiles
for all
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "wallet_owner_read"
on public.demo_wallets
for select
using (auth.uid() = user_id);

create policy "banks_owner"
on public.bank_accounts
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "charges_owner"
on public.demo_charges
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "sales_owner"
on public.demo_sales
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "transfers_owner"
on public.demo_transfers
for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);