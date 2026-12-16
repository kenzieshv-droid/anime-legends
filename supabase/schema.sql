-- ANIME LEGENDS foundation schema
-- Run this file in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 18),
  created_at timestamptz not null default now()
);

create table if not exists public.player_progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  player_level integer not null default 1 check (player_level >= 1),
  exp integer not null default 0 check (exp >= 0),
  gold bigint not null default 500 check (gold >= 0),
  gems bigint not null default 100 check (gems >= 0),
  chapter_id text not null default 'pirate-frontier',
  stage integer not null default 1 check (stage >= 1),
  owned_legends jsonb not null default '["kai-starblade"]'::jsonb,
  party jsonb not null default '["kai-starblade"]'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.player_profiles enable row level security;
alter table public.player_progress enable row level security;

drop policy if exists "Players can read own profile" on public.player_profiles;
create policy "Players can read own profile" on public.player_profiles
 for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Players can insert own profile" on public.player_profiles;
create policy "Players can insert own profile" on public.player_profiles
 for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Players can update own profile" on public.player_profiles;
create policy "Players can update own profile" on public.player_profiles
 for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Players can read own progress" on public.player_progress;
create policy "Players can read own progress" on public.player_progress
 for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Players can insert own progress" on public.player_progress;
create policy "Players can insert own progress" on public.player_progress
 for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Players can update own progress" on public.player_progress;
create policy "Players can update own progress" on public.player_progress
 for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Never put the Supabase service_role key in browser code.
-- For production, move reward calculations and inventory mutations to trusted Edge Functions.
