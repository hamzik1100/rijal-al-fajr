-- =============================================================================
-- Rijal Al-Fajr · 03 · Mosques, community, content, events, volunteers, platform
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Mosques
-- -----------------------------------------------------------------------------
create table public.mosques (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  name public.l10n not null,
  description public.l10n,
  city_id uuid not null,
  district_id uuid not null,
  neighborhood_id uuid,
  location extensions.geography(Point, 4326) not null,
  address public.l10n,
  capacity integer check (capacity > 0 and capacity < 100000),
  capacity_verified boolean not null default false,
  facilities jsonb not null default '{}'::jsonb check (jsonb_typeof(facilities) = 'object'),
  imam_name text check (char_length(imam_name) <= 120),
  imam_public boolean not null default false,
  contact_phone text check (char_length(contact_phone) <= 32),
  contact_email text check (char_length(contact_email) <= 320),
  contact_public boolean not null default false,
  main_image_path text,
  verification_status public.verification_status not null default 'draft',
  is_published boolean not null default false,
  verified_at timestamptz,
  verified_by uuid references auth.users (id) on delete set null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  foreign key (district_id, city_id) references public.districts (id, city_id) on delete restrict,
  foreign key (neighborhood_id, district_id) references public.neighborhoods (id, district_id) on delete restrict,
  constraint mosques_publish_requires_verification check (not is_published or verification_status = 'verified'),
  constraint mosques_capacity_verified_ck check (not capacity_verified or capacity is not null)
);
comment on column public.mosques.location is 'Placed on the map by an admin and confirmed during verification. Never estimated.';
comment on column public.mosques.facilities is 'Keys: wudu, women_area, step_free, quran_classes, library, parking → true when confirmed.';

create index mosques_location_gix on public.mosques using gist (location);
create index mosques_public_idx on public.mosques (city_id, district_id, neighborhood_id)
  where verification_status = 'verified' and is_published and deleted_at is null;
create index mosques_status_idx on public.mosques (city_id, verification_status);
create index mosques_name_trgm_idx on public.mosques using gin ((name::text) extensions.gin_trgm_ops);

create table public.mosque_images (
  id uuid primary key default gen_random_uuid(),
  mosque_id uuid not null references public.mosques (id) on delete cascade,
  path text not null,
  alt jsonb check (alt is null or jsonb_typeof(alt) = 'object'),
  sort smallint not null default 0,
  created_at timestamptz not null default now()
);
create index mosque_images_mosque_idx on public.mosque_images (mosque_id, sort);

create table public.mosque_verification_requests (
  id uuid primary key default gen_random_uuid(),
  mosque_id uuid not null references public.mosques (id) on delete cascade,
  requested_by uuid references auth.users (id) on delete set null,
  status public.request_status not null default 'pending',
  checklist jsonb not null default '{}'::jsonb,
  notes text check (char_length(notes) <= 2000),
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);
create index mosque_verification_pending_idx on public.mosque_verification_requests (mosque_id) where status = 'pending';

alter table public.profiles
  add constraint profiles_preferred_mosque_fk
  foreign key (preferred_mosque_id) references public.mosques (id) on delete set null;
alter table public.user_roles
  add constraint user_roles_mosque_fk
  foreign key (mosque_id) references public.mosques (id) on delete cascade;

-- -----------------------------------------------------------------------------
-- Community groups
-- -----------------------------------------------------------------------------
create table public.community_groups (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,80}$'),
  name public.l10n not null,
  description public.l10n,
  city_id uuid not null,
  district_id uuid not null,
  neighborhood_id uuid,
  mosque_id uuid references public.mosques (id) on delete set null,
  image_path text,
  status public.group_status not null default 'active',
  join_policy public.join_policy not null default 'open',
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  foreign key (district_id, city_id) references public.districts (id, city_id) on delete restrict,
  foreign key (neighborhood_id, district_id) references public.neighborhoods (id, district_id) on delete restrict
);
create index community_groups_area_idx on public.community_groups (city_id, district_id, neighborhood_id) where deleted_at is null;
create index community_groups_mosque_idx on public.community_groups (mosque_id);

create table public.group_members (
  group_id uuid not null references public.community_groups (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.group_role not null default 'member',
  status public.member_status not null default 'active',
  joined_at timestamptz not null default now(),
  primary key (group_id, user_id)
);
comment on table public.group_members is 'Private: visible only to the member, the group''s coordinators and scoped admins.';
create index group_members_user_idx on public.group_members (user_id);

alter table public.user_roles
  add constraint user_roles_group_fk
  foreign key (group_id) references public.community_groups (id) on delete cascade;

-- -----------------------------------------------------------------------------
-- Fajr Stories
-- -----------------------------------------------------------------------------
create table public.story_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  name public.l10n not null,
  sort smallint not null default 0
);

create table public.fajr_stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,120}$'),
  title public.l10n not null,
  excerpt public.l10n,
  body public.l10n not null,
  cover_path text,
  cover_alt jsonb check (cover_alt is null or jsonb_typeof(cover_alt) = 'object'),
  category_id uuid references public.story_categories (id) on delete set null,
  city_id uuid references public.cities (id) on delete set null,
  author_id uuid references auth.users (id) on delete set null,
  status public.story_status not null default 'draft',
  published_at timestamptz,
  is_featured boolean not null default false,
  seo jsonb not null default '{}'::jsonb check (jsonb_typeof(seo) = 'object'),
  consent_confirmed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  -- A story can only be published after the editor confirms everyone shown consented.
  constraint fajr_stories_publish_consent_ck check (status <> 'published' or (consent_confirmed and published_at is not null))
);
create index fajr_stories_published_idx on public.fajr_stories (published_at desc) where status = 'published' and deleted_at is null;
create index fajr_stories_category_idx on public.fajr_stories (category_id);

create table public.story_images (
  id uuid primary key default gen_random_uuid(),
  story_id uuid not null references public.fajr_stories (id) on delete cascade,
  path text not null,
  caption jsonb check (caption is null or jsonb_typeof(caption) = 'object'),
  sort smallint not null default 0
);
create index story_images_story_idx on public.story_images (story_id, sort);

-- -----------------------------------------------------------------------------
-- Events (interest only — attendance is never recorded)
-- -----------------------------------------------------------------------------
create table public.event_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  name public.l10n not null,
  sort smallint not null default 0
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,120}$'),
  title public.l10n not null,
  description public.l10n,
  image_path text,
  category_id uuid references public.event_categories (id) on delete set null,
  city_id uuid not null references public.cities (id) on delete restrict,
  mosque_id uuid references public.mosques (id) on delete set null,
  location_text jsonb check (location_text is null or jsonb_typeof(location_text) = 'object'),
  location extensions.geography(Point, 4326),
  starts_at timestamptz not null,
  ends_at timestamptz,
  organizer_name text check (char_length(organizer_name) <= 120),
  contact jsonb not null default '{}'::jsonb check (jsonb_typeof(contact) = 'object'),
  is_published boolean not null default false,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint events_dates_ck check (ends_at is null or ends_at >= starts_at)
);
create index events_upcoming_idx on public.events (city_id, starts_at) where is_published and deleted_at is null;
create index events_mosque_idx on public.events (mosque_id);

create table public.event_interests (
  event_id uuid not null references public.events (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);
comment on table public.event_interests is 'Private "I''m interested" marks. Organisers see an anonymous total only.';
create index event_interests_user_idx on public.event_interests (user_id);

-- -----------------------------------------------------------------------------
-- Announcements
-- -----------------------------------------------------------------------------
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  scope public.announcement_scope not null,
  city_id uuid references public.cities (id) on delete cascade,
  mosque_id uuid references public.mosques (id) on delete cascade,
  group_id uuid references public.community_groups (id) on delete cascade,
  title public.l10n not null,
  body public.l10n not null,
  is_published boolean not null default false,
  published_at timestamptz,
  expires_at timestamptz,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint announcements_scope_ck check (
    case scope
      when 'platform' then city_id is null and mosque_id is null and group_id is null
      when 'city' then city_id is not null and mosque_id is null and group_id is null
      when 'mosque' then mosque_id is not null and group_id is null
      when 'group' then group_id is not null
    end
  ),
  constraint announcements_publish_ck check (not is_published or published_at is not null)
);
create index announcements_live_idx on public.announcements (scope, published_at desc) where is_published;

-- -----------------------------------------------------------------------------
-- Volunteers (no points, no leaderboards)
-- -----------------------------------------------------------------------------
create table public.volunteer_skills (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  name public.l10n not null,
  sort smallint not null default 0
);

create table public.volunteer_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  city_id uuid not null references public.cities (id) on delete restrict,
  district_id uuid references public.districts (id) on delete set null,
  availability text[] not null default '{}'
    check (availability <@ array['early_morning', 'evening', 'weekend', 'ramadan']::text[]),
  phone text check (char_length(phone) <= 32),
  skills_note text check (char_length(skills_note) <= 1000),
  status public.volunteer_status not null default 'new',
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index volunteer_profiles_city_idx on public.volunteer_profiles (city_id, status);

create table public.volunteer_profile_skills (
  user_id uuid not null references public.volunteer_profiles (user_id) on delete cascade,
  skill_id uuid not null references public.volunteer_skills (id) on delete cascade,
  primary key (user_id, skill_id)
);

create table public.volunteer_activities (
  id uuid primary key default gen_random_uuid(),
  title public.l10n not null,
  description public.l10n,
  city_id uuid not null references public.cities (id) on delete restrict,
  mosque_id uuid references public.mosques (id) on delete set null,
  starts_at timestamptz,
  ends_at timestamptz,
  volunteers_needed smallint check (volunteers_needed > 0),
  coordinator_id uuid references auth.users (id) on delete set null,
  status public.activity_status not null default 'planned',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint volunteer_activities_dates_ck check (ends_at is null or starts_at is null or ends_at >= starts_at)
);
create index volunteer_activities_city_idx on public.volunteer_activities (city_id, status);

create table public.volunteer_assignments (
  activity_id uuid not null references public.volunteer_activities (id) on delete cascade,
  volunteer_id uuid not null references public.volunteer_profiles (user_id) on delete cascade,
  status public.assignment_status not null default 'invited',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (activity_id, volunteer_id)
);
create index volunteer_assignments_volunteer_idx on public.volunteer_assignments (volunteer_id);

-- -----------------------------------------------------------------------------
-- Communication
-- -----------------------------------------------------------------------------
create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) <= 320 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  subject public.contact_subject not null,
  message text not null check (char_length(message) between 10 and 5000),
  locale text not null default 'ar' check (locale in ('ar', 'en')),
  city_id uuid references public.cities (id) on delete set null,
  mosque_name text check (char_length(mosque_name) <= 160),
  status public.message_status not null default 'new',
  assigned_to uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index contact_messages_inbox_idx on public.contact_messages (city_id, status, created_at desc);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  type text not null check (type ~ '^[a-z_]+\.[a-z_]+$'),
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, created_at desc);

-- -----------------------------------------------------------------------------
-- Platform
-- -----------------------------------------------------------------------------
create table public.media (
  id uuid primary key default gen_random_uuid(),
  bucket text not null,
  path text not null,
  mime text not null,
  size_bytes integer not null check (size_bytes > 0),
  width integer,
  height integer,
  alt jsonb check (alt is null or jsonb_typeof(alt) = 'object'),
  people_consent boolean not null default false,
  city_id uuid references public.cities (id) on delete set null,
  uploaded_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (bucket, path)
);

create table public.translations (
  locale text not null check (locale ~ '^[a-z]{2}$'),
  key text not null check (key ~ '^[A-Za-z0-9_.]+$'),
  value text not null check (char_length(value) <= 4000),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (locale, key)
);
comment on table public.translations is 'Admin overrides merged over messages/*.json at request time.';

create table public.platform_settings (
  key text primary key check (key ~ '^[a-z_]+$'),
  value jsonb not null,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);
comment on table public.platform_settings is 'Public configuration only (contact details, social links, FAQ, map). Never store secrets here.';

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid,
  action text not null check (action in ('INSERT', 'UPDATE', 'DELETE')),
  table_name text not null,
  record_id text,
  city_id uuid,
  diff jsonb,
  created_at timestamptz not null default now()
);
comment on table public.audit_logs is 'Append-only. Written by triggers; cannot be updated or deleted by anyone.';
create index audit_logs_created_idx on public.audit_logs (created_at desc);
create index audit_logs_city_idx on public.audit_logs (city_id, created_at desc);

create table public.rate_limits (
  bucket text not null,
  key_hash text not null,
  window_start timestamptz not null,
  hits integer not null default 1,
  primary key (bucket, key_hash, window_start)
);

-- updated_at triggers
create trigger mosques_updated_at before update on public.mosques
  for each row execute function private.set_updated_at();
create trigger community_groups_updated_at before update on public.community_groups
  for each row execute function private.set_updated_at();
create trigger fajr_stories_updated_at before update on public.fajr_stories
  for each row execute function private.set_updated_at();
create trigger events_updated_at before update on public.events
  for each row execute function private.set_updated_at();
create trigger announcements_updated_at before update on public.announcements
  for each row execute function private.set_updated_at();
create trigger volunteer_profiles_updated_at before update on public.volunteer_profiles
  for each row execute function private.set_updated_at();
create trigger volunteer_activities_updated_at before update on public.volunteer_activities
  for each row execute function private.set_updated_at();
create trigger volunteer_assignments_updated_at before update on public.volunteer_assignments
  for each row execute function private.set_updated_at();
create trigger contact_messages_updated_at before update on public.contact_messages
  for each row execute function private.set_updated_at();
