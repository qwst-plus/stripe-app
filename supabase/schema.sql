-- ============================================================
-- 拡張機能
-- ============================================================
create extension if not exists "uuid-ossp";

-- ============================================================
-- profiles テーブル
-- ============================================================
create table public.profiles (
  id                 uuid primary key references auth.users(id) on delete cascade,
  email              text not null,
  stripe_customer_id text unique,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

-- ============================================================
-- subscriptions テーブル
-- ============================================================
create table public.subscriptions (
  id                     uuid primary key default uuid_generate_v4(),
  user_id                uuid not null references public.profiles(id) on delete cascade,
  stripe_subscription_id text not null unique,
  stripe_customer_id     text not null,
  status                 text not null,
  price_id               text not null,
  current_period_start   timestamptz,
  current_period_end     timestamptz,
  cancel_at_period_end   boolean not null default false,
  trial_start            timestamptz,
  trial_end              timestamptz,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

-- ============================================================
-- updated_at 自動更新トリガー
-- ============================================================
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger trg_subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- ============================================================
-- 新規ユーザー登録時に profiles を自動生成
-- ============================================================
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- RLS: profiles
-- ============================================================
alter table public.profiles enable row level security;

create policy "profiles: 本人のみ参照"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: 本人のみ更新"
  on public.profiles for update
  using (auth.uid() = id);

-- ============================================================
-- RLS: subscriptions
-- ============================================================
alter table public.subscriptions enable row level security;

create policy "subscriptions: 本人のみ参照"
  on public.subscriptions for select
  using (auth.uid() = user_id);

-- INSERT/UPDATE/DELETE は service_role（Webhook）のみ
-- RLSポリシー未設定 = anon/authenticated ロールは書き込み不可
