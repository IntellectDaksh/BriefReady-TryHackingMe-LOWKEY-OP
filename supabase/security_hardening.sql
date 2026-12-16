-- Lockin / BriefReady Strict RLS Hardening
-- Run in Supabase SQL Editor to lock down direct anon table access.

alter table if exists public.briefready_project_rooms enable row level security;
alter table if exists public.briefready_studio_profiles enable row level security;
alter table if exists public.briefready_effort_actuals enable row level security;

-- Drop any overly permissive policies if present
drop policy if exists "Allow all" on public.briefready_project_rooms;
drop policy if exists "Allow all" on public.briefready_studio_profiles;
drop policy if exists "Allow all" on public.briefready_effort_actuals;

-- Authenticated owners can read/write only their own rows
drop policy if exists "Users manage own rooms" on public.briefready_project_rooms;
create policy "Users manage own rooms"
  on public.briefready_project_rooms
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Users manage own studio profile" on public.briefready_studio_profiles;
create policy "Users manage own studio profile"
  on public.briefready_studio_profiles
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

drop policy if exists "Users manage own effort actuals" on public.briefready_effort_actuals;
create policy "Users manage own effort actuals"
  on public.briefready_effort_actuals
  for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);
