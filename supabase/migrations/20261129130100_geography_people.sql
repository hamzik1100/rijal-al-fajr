-- =============================================================================
-- Rijal Al-Fajr · 02 · Geography, profiles, roles & permissions
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Geography: countries → cities → districts → neighbourhoods
-- Boundaries are optional and only marked "verified" from an official or
-- field-checked source. Never fabricate them.
-- -----------------------------------------------------------------------------
create table public.countries (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[a-z0-9-]{2,40}$'),
  name public.l10n not null,
  created_at timestamptz not null default now()
);

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  country_id uuid not null references public.countries (id) on delete restrict,
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,60}$'),
  name public.l10n not null,
  center extensions.geography(Point, 4326),
  boundary extensions.geography(MultiPolygon, 4326),
  boundary_status public.boundary_status not null default 'none',
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint cities_boundary_status_ck check (boundary is not null or boundary_status = 'none')
);
comment on column public.cities.center is 'Initial map view only — not a precise location.';

create table public.districts (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities (id) on delete restrict,
  slug text not null check (slug ~ '^[a-z0-9-]{2,60}$'),
  name public.l10n not null,
  boundary extensions.geography(MultiPolygon, 4326),
  boundary_status public.boundary_status not null default 'none',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (city_id, slug),
  unique (id, city_id),
  constraint districts_boundary_status_ck check (boundary is not null or boundary_status = 'none')
);

create table public.neighborhoods (
  id uuid primary key default gen_random_uuid(),
  district_id uuid not null,
  city_id uuid not null,
  slug text not null check (slug ~ '^[a-z0-9-]{2,60}$'),
  name public.l10n not null,
  boundary extensions.geography(MultiPolygon, 4326),
  boundary_status public.boundary_status not null default 'none',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (district_id, slug),
  unique (id, district_id),
  -- Composite FK guarantees the neighbourhood's city matches its district's city.
  foreign key (district_id, city_id) references public.districts (id, city_id) on delete restrict,
  constraint neighborhoods_boundary_status_ck check (boundary is not null or boundary_status = 'none')
);

create index districts_city_idx on public.districts (city_id);
create index neighborhoods_city_idx on public.neighborhoods (city_id);
create index cities_boundary_gix on public.cities using gist (boundary);
create index districts_boundary_gix on public.districts using gist (boundary);
create index neighborhoods_boundary_gix on public.neighborhoods using gist (boundary);

-- -----------------------------------------------------------------------------
-- Profiles (one per auth user). Only the user can change their own profile —
-- in particular their chosen mosque. Admins can never set it for them.
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text check (char_length(full_name) <= 120),
  display_name text check (char_length(display_name) <= 60),
  avatar_path text,
  locale text not null default 'ar' check (locale in ('ar', 'en')),
  city_id uuid references public.cities (id) on delete set null,
  district_id uuid references public.districts (id) on delete set null,
  neighborhood_id uuid references public.neighborhoods (id) on delete set null,
  preferred_mosque_id uuid, -- FK added after mosques exists
  phone text check (char_length(phone) <= 32),
  age_confirmed boolean not null default false,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is
  'Minimal member data. GPS coordinates are never stored — only an optional neighbourhood.';

create index profiles_city_idx on public.profiles (city_id);
create index profiles_neighborhood_idx on public.profiles (neighborhood_id);

-- -----------------------------------------------------------------------------
-- Roles & permissions
-- -----------------------------------------------------------------------------
create table public.role_permissions (
  role public.app_role not null,
  permission text not null check (permission ~ '^[a-z_]+\.[a-z_]+$'),
  primary key (role, permission)
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  city_id uuid references public.cities (id) on delete cascade,
  district_id uuid references public.districts (id) on delete cascade,
  mosque_id uuid, -- FK added after mosques exists
  group_id uuid,  -- FK added after community_groups exists
  granted_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint user_roles_unique unique nulls not distinct (user_id, role, city_id, district_id, mosque_id, group_id),
  -- Each role is bound to the scope it manages.
  constraint user_roles_scope_ck check (
    case role
      when 'super_admin' then city_id is null and district_id is null and mosque_id is null and group_id is null
      when 'city_admin' then city_id is not null and district_id is null and mosque_id is null and group_id is null
      when 'district_coordinator' then district_id is not null and mosque_id is null and group_id is null
      when 'mosque_manager' then mosque_id is not null and group_id is null
      when 'community_coordinator' then group_id is not null or mosque_id is not null
      when 'content_editor' then district_id is null and mosque_id is null and group_id is null
      when 'volunteer_coordinator' then city_id is not null and district_id is null and mosque_id is null and group_id is null
    end
  )
);
comment on column public.user_roles.city_id is 'For content_editor, NULL means platform-wide.';

create index user_roles_user_idx on public.user_roles (user_id);

create table public.user_permissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  permission text not null check (permission ~ '^[a-z_]+\.[a-z_]+$'),
  granted boolean not null,
  city_id uuid references public.cities (id) on delete cascade,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  unique nulls not distinct (user_id, permission, city_id)
);
comment on table public.user_permissions is
  'Per-user overrides. granted=false revokes a permission the user''s roles would otherwise give.';

create trigger cities_updated_at before update on public.cities
  for each row execute function private.set_updated_at();
create trigger districts_updated_at before update on public.districts
  for each row execute function private.set_updated_at();
create trigger neighborhoods_updated_at before update on public.neighborhoods
  for each row execute function private.set_updated_at();
create trigger profiles_updated_at before update on public.profiles
  for each row execute function private.set_updated_at();
