-- BriefReady Isolated Schema (prefixed briefready_* to ensure zero collision with AdSnitch tables)
create extension if not exists pgcrypto;

create or replace function public.briefready_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table if not exists public.briefready_user_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  display_name text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.briefready_project_rooms (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (char_length(slug) between 4 and 32),
  owner_id uuid references auth.users(id) on delete set null,
  owner_token text not null check (char_length(owner_token) >= 4),
  title text not null default 'Untitled Brief',
  discipline text not null default 'web' check (discipline in ('web', 'branding', 'video', 'copywriting', 'general')),
  raw_request text not null check (char_length(raw_request) >= 1),
  audit_json jsonb not null,
  hourly_rate numeric not null default 75 check (hourly_rate > 0 and hourly_rate <= 10000),
  status text not null default 'draft' check (status in ('draft', 'intake_sent', 'client_replied', 'locked')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_br_rooms_slug on public.briefready_project_rooms(slug);
create index if not exists idx_br_rooms_owner_updated on public.briefready_project_rooms(owner_id, updated_at desc);
create index if not exists idx_br_rooms_token_updated on public.briefready_project_rooms(owner_token, updated_at desc);

drop trigger if exists trg_br_rooms_updated on public.briefready_project_rooms;
create trigger trg_br_rooms_updated
before update on public.briefready_project_rooms
for each row execute function public.briefready_touch_updated_at();

create table if not exists public.briefready_sow_snapshots (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.briefready_project_rooms(id) on delete cascade,
  version int not null check (version >= 1),
  sow_json jsonb not null,
  content_sha256 text not null check (char_length(content_sha256) = 64),
  locked_by text,
  created_at timestamptz not null default now(),
  unique (room_id, version)
);

create index if not exists idx_br_snapshots_room on public.briefready_sow_snapshots(room_id, version desc);

create table if not exists public.briefready_client_signoffs (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.briefready_project_rooms(id) on delete cascade,
  snapshot_id uuid references public.briefready_sow_snapshots(id) on delete set null,
  client_name text not null check (char_length(trim(client_name)) >= 1),
  client_email text not null check (position('@' in client_email) > 1),
  signed_hash text not null check (char_length(signed_hash) = 64),
  user_agent text,
  signed_at timestamptz not null default now()
);

create index if not exists idx_br_signoffs_room on public.briefready_client_signoffs(room_id, signed_at desc);

create table if not exists public.briefready_room_events (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.briefready_project_rooms(id) on delete cascade,
  event_type text not null check (event_type in ('intake_submitted', 'sow_locked', 'client_signed', 'change_order_created')),
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_br_events_room on public.briefready_room_events(room_id, created_at desc);

create table if not exists public.briefready_studio_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  profile_key text unique not null,
  default_hourly_rate numeric not null default 75 check (default_hourly_rate > 0 and default_hourly_rate <= 10000),
  custom_lexicon jsonb not null default '[]'::jsonb,
  custom_exclusions jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_br_studio_updated on public.briefready_studio_profiles;
create trigger trg_br_studio_updated
before update on public.briefready_studio_profiles
for each row execute function public.briefready_touch_updated_at();

create table if not exists public.briefready_effort_actuals (
  id uuid primary key default gen_random_uuid(),
  profile_key text not null,
  discipline text not null check (discipline in ('web', 'branding', 'video', 'copywriting', 'general')),
  estimated_hours numeric not null check (estimated_hours > 0),
  actual_hours numeric not null check (actual_hours > 0),
  multiplier_used numeric not null check (multiplier_used > 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_br_actuals_profile on public.briefready_effort_actuals(profile_key, discipline, created_at desc);

alter table public.briefready_user_profiles enable row level security;
alter table public.briefready_project_rooms enable row level security;
alter table public.briefready_sow_snapshots enable row level security;
alter table public.briefready_client_signoffs enable row level security;
alter table public.briefready_room_events enable row level security;
alter table public.briefready_studio_profiles enable row level security;
alter table public.briefready_effort_actuals enable row level security;

-- Authenticated user RLS policies (service_role API routes bypass RLS safely for scoped client intake)
drop policy if exists "br_user_own_profile" on public.briefready_user_profiles;
create policy "br_user_own_profile" on public.briefready_user_profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "br_owner_rooms" on public.briefready_project_rooms;
create policy "br_owner_rooms" on public.briefready_project_rooms
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

drop policy if exists "br_owner_studio" on public.briefready_studio_profiles;
create policy "br_owner_studio" on public.briefready_studio_profiles
  for all using (auth.uid() = owner_id) with check (auth.uid() = owner_id);
