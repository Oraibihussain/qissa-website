-- دخول المشتركين في موقع قصة (يشتغل مرة وحدة في Supabase > SQL Editor)
-- كل مشترك يشوف ويعدّل صفه بس (RLS). لوحة الفريق تقرا الكل باتصالها الخاص.

create table if not exists public.member_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  company_name text,
  cr_number text,
  provider text,
  created_at timestamptz not null default now(),
  last_seen timestamptz
);

create table if not exists public.member_activity (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists member_activity_user_idx on public.member_activity (user_id, created_at desc);

alter table public.member_profiles enable row level security;
alter table public.member_activity enable row level security;

drop policy if exists "own profile read" on public.member_profiles;
drop policy if exists "own profile insert" on public.member_profiles;
drop policy if exists "own profile update" on public.member_profiles;
create policy "own profile read" on public.member_profiles for select to authenticated using (id = auth.uid());
create policy "own profile insert" on public.member_profiles for insert to authenticated with check (id = auth.uid());
create policy "own profile update" on public.member_profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "own activity read" on public.member_activity;
drop policy if exists "own activity insert" on public.member_activity;
create policy "own activity read" on public.member_activity for select to authenticated using (user_id = auth.uid());
create policy "own activity insert" on public.member_activity for insert to authenticated with check (user_id = auth.uid());

grant select, insert, update on public.member_profiles to authenticated;
grant select, insert on public.member_activity to authenticated;
revoke all on public.member_profiles from anon;
revoke all on public.member_activity from anon;
