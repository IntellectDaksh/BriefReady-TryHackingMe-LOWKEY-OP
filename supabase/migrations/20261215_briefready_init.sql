-- BriefReady Isolated Schema (prefixed briefready_* to ensure zero collision with AdSnitch tables)
create extension if not exists pgcrypto;

create table if not exists public.briefready_project_rooms (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  owner_id uuid references auth.users(id) on delete set null,
  owner_token text not null,
  title text not null default 'Untitled Brief',
  discipline text not null default 'web',
  raw_request text not null,
  audit_json jsonb not null,
  hourly_rate numeric not null default 75,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_br_rooms_slug on public.briefready_project_rooms(slug);
create index if not exists idx_br_rooms_owner on public.briefready_project_rooms(owner_id);

create table if not exists public.briefready_sow_snapshots (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.briefready_project_rooms(id) on delete cascade,
  version int not null,
  sow_json jsonb not null,
  content_sha256 text not null,
  locked_by text,
  created_at timestamptz not null default now()
);

create index if not exists idx_br_snapshots_room on public.briefready_sow_snapshots(room_id, version desc);

create table if not exists public.briefready_client_signoffs (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.briefready_project_rooms(id) on delete cascade,
  snapshot_id uuid references public.briefready_sow_snapshots(id) on delete set null,
  client_name text not null,
  client_email text not null,
  signed_hash text not null,
  user_agent text,
  signed_at timestamptz not null default now()
);

create index if not exists idx_br_signoffs_room on public.briefready_client_signoffs(room_id, signed_at desc);

create table if not exists public.briefready_room_events (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.briefready_project_rooms(id) on delete cascade,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_br_events_room on public.briefready_room_events(room_id, created_at desc);

create table if not exists public.briefready_studio_profiles (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  profile_key text unique not null,
  default_hourly_rate numeric not null default 75,
  custom_lexicon jsonb not null default '[]'::jsonb,
  custom_exclusions jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.briefready_effort_actuals (
  id uuid primary key default gen_random_uuid(),
  profile_key text not null,
  discipline text not null,
  estimated_hours numeric not null,
  actual_hours numeric not null,
  multiplier_used numeric not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_br_actuals_profile on public.briefready_effort_actuals(profile_key, discipline);

alter table public.briefready_project_rooms enable row level security;
alter table public.briefready_sow_snapshots enable row level security;
alter table public.briefready_client_signoffs enable row level security;
alter table public.briefready_room_events enable row level security;
alter table public.briefready_studio_profiles enable row level security;
alter table public.briefready_effort_actuals enable row level security;
