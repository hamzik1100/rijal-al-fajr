-- =============================================================================
-- Rijal Al-Fajr · 14 · Mosques imported from OpenStreetMap
-- =============================================================================
-- Mosques mapped by OpenStreetMap contributors may be shown on the public map
-- before the city team has checked them, but never as "verified": they keep
-- verification_status 'draft' (or 'pending' once submitted for review), and
-- the site labels them "From OpenStreetMap, not yet verified".
--
-- A verifier can still verify, reject or unpublish them as usual. Rejecting
-- one takes it off the public map. Only verifiers may change where a mosque
-- came from, so nobody can publish a mosque by relabelling it.

create type public.mosque_source as enum ('team', 'openstreetmap');

alter table public.mosques
  add column source public.mosque_source not null default 'team',
  add column source_ref text check (source_ref ~ '^(node|way|relation)/[0-9]{1,15}$');

comment on column public.mosques.source is
  'Where the mosque came from. openstreetmap = imported from OSM and shown as not yet verified until a verifier verifies it.';
comment on column public.mosques.source_ref is
  'The OpenStreetMap element (for example way/123) for imported mosques. Used for attribution and re-imports.';

create unique index mosques_source_ref_key on public.mosques (source, source_ref) where source_ref is not null;

-- Published means verified, or an OpenStreetMap mosque still awaiting review.
alter table public.mosques drop constraint mosques_publish_requires_verification;
alter table public.mosques add constraint mosques_publish_requires_verification check (
  not is_published
  or verification_status = 'verified'
  or (source = 'openstreetmap' and verification_status in ('draft', 'pending'))
);

-- Same rules as before, plus: only verifiers change source / source_ref, and an
-- unverified OpenStreetMap mosque stays published while it is draft or pending.
create or replace function private.guard_mosque_changes()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    new.created_by := coalesce(new.created_by, (select auth.uid()));
    if (select auth.uid()) is not null
       and (new.verification_status not in ('draft', 'pending') or new.is_published or new.source <> 'team')
       and not private.has_permission('mosque.verify', new.city_id) then
      raise exception 'only verifiers can create verified, published or imported mosques' using errcode = '42501';
    end if;
    return new;
  end if;

  if (select auth.uid()) is not null and not private.has_permission('mosque.verify', new.city_id) then
    -- Non-verifiers may only submit for review (draft/changes_requested → pending).
    if (new.verification_status is distinct from old.verification_status
        and not (old.verification_status in ('draft', 'changes_requested') and new.verification_status = 'pending'))
       or new.is_published is distinct from old.is_published
       or new.source is distinct from old.source
       or new.source_ref is distinct from old.source_ref then
      raise exception 'only verifiers can change verification, publication or source' using errcode = '42501';
    end if;

    -- Moving a verified mosque re-opens verification and takes it off the public map.
    if new.location is distinct from old.location and old.verification_status = 'verified' then
      new.verification_status := 'pending';
      new.is_published := false;
    end if;
  end if;

  if new.verification_status = 'verified' and old.verification_status is distinct from 'verified' then
    new.verified_at := now();
    new.verified_by := (select auth.uid());
  elsif new.verification_status <> 'verified'
        and not (new.source = 'openstreetmap' and new.verification_status in ('draft', 'pending')) then
    new.is_published := false;
  end if;

  return new;
end;
$$;

-- Public read model: verified mosques, plus OpenStreetMap mosques awaiting
-- review. New columns are appended so the view stays compatible.
create or replace view public.public_mosques
with (security_invoker = false, security_barrier = true)
as
select
  m.id,
  m.slug,
  m.name,
  m.description,
  m.city_id,
  m.district_id,
  d.name as district_name,
  m.neighborhood_id,
  n.name as neighborhood_name,
  m.location,
  extensions.st_y(m.location::extensions.geometry) as lat,
  extensions.st_x(m.location::extensions.geometry) as lng,
  m.address,
  case when m.capacity_verified then m.capacity end as capacity,
  m.facilities,
  case when m.imam_public then m.imam_name end as imam_name,
  case when m.contact_public then m.contact_phone end as contact_phone,
  case when m.contact_public then m.contact_email end as contact_email,
  m.main_image_path,
  m.verified_at,
  m.updated_at,
  c.name as city_name,
  m.verification_status = 'verified' as is_verified,
  m.source::text as source,
  m.source_ref
from public.mosques m
join public.cities c on c.id = m.city_id
left join public.districts d on d.id = m.district_id
left join public.neighborhoods n on n.id = m.neighborhood_id
where m.is_published
  and m.deleted_at is null
  and (
    m.verification_status = 'verified'
    or (m.source = 'openstreetmap' and m.verification_status in ('draft', 'pending'))
  );

comment on view public.public_mosques is
  'Public read model for mosques. Never add private columns here without a *_public flag.';

revoke all on public.public_mosques from anon, authenticated;
grant select on public.public_mosques to anon, authenticated;

-- The map now spans several towns: the city and verification state travel with
-- each point so the map can label unverified mosques.
create or replace function public.mosques_geojson(
  p_min_lng double precision default null,
  p_min_lat double precision default null,
  p_max_lng double precision default null,
  p_max_lat double precision default null,
  p_city uuid default null,
  p_district uuid default null,
  p_neighborhood uuid default null,
  p_query text default null
)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'type', 'FeatureCollection',
    'features', coalesce(jsonb_agg(jsonb_build_object(
      'type', 'Feature',
      'id', pm.id,
      'geometry', extensions.st_asgeojson(pm.location)::jsonb,
      'properties', jsonb_build_object(
        'id', pm.id, 'slug', pm.slug, 'name', pm.name,
        'district', pm.district_name, 'neighborhood', pm.neighborhood_name,
        'city', pm.city_name, 'verified', pm.is_verified
      )
    )), '[]'::jsonb)
  )
  from (
    select * from public.public_mosques pm
    where pm.location is not null
      and (p_city is null or pm.city_id = p_city)
      and (p_district is null or pm.district_id = p_district)
      and (p_neighborhood is null or pm.neighborhood_id = p_neighborhood)
      and (p_query is null or char_length(p_query) < 2
           or pm.name::text ilike '%' || p_query || '%'
           or pm.neighborhood_name::text ilike '%' || p_query || '%')
      and (p_min_lng is null or p_min_lat is null or p_max_lng is null or p_max_lat is null
           or extensions.st_intersects(
                pm.location,
                extensions.st_makeenvelope(p_min_lng, p_min_lat, p_max_lng, p_max_lat, 4326)::extensions.geography))
    limit 2000
  ) pm;
$$;
