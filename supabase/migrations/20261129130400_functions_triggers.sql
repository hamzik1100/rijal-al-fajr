-- =============================================================================
-- Rijal Al-Fajr · 05 · Public views, spatial RPCs, triggers, audit, realtime
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Public mosque view: only verified + published mosques, and only the contact
-- details the mosque chose to make public. Runs with the view owner's rights
-- (intentionally bypassing RLS on public.mosques, which is staff-only).
-- -----------------------------------------------------------------------------
create view public.public_mosques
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
  m.updated_at
from public.mosques m
join public.districts d on d.id = m.district_id
left join public.neighborhoods n on n.id = m.neighborhood_id
where m.verification_status = 'verified'
  and m.is_published
  and m.deleted_at is null;

comment on view public.public_mosques is
  'Public read model for mosques. Never add private columns here without a *_public flag.';

revoke all on public.public_mosques from anon, authenticated;
grant select on public.public_mosques to anon, authenticated;

-- -----------------------------------------------------------------------------
-- Spatial RPCs. Coordinates passed in are used for this query only and are
-- never stored.
-- -----------------------------------------------------------------------------
create or replace function public.nearby_mosques(
  p_lat double precision,
  p_lng double precision,
  p_radius_m integer default 3000,
  p_limit integer default 20
)
returns table (
  id uuid,
  slug text,
  name jsonb,
  district_name jsonb,
  neighborhood_name jsonb,
  lat double precision,
  lng double precision,
  distance_m double precision
)
language sql
stable
security invoker
set search_path = ''
as $$
  with origin as (
    select extensions.st_setsrid(extensions.st_makepoint(p_lng, p_lat), 4326)::extensions.geography as g
  )
  select pm.id, pm.slug, pm.name::jsonb, pm.district_name::jsonb, pm.neighborhood_name::jsonb, pm.lat, pm.lng,
         extensions.st_distance(pm.location, origin.g) as distance_m
  from public.public_mosques pm, origin
  where p_lat between -90 and 90
    and p_lng between -180 and 180
    and extensions.st_dwithin(pm.location, origin.g, least(greatest(p_radius_m, 100), 25000))
  order by distance_m
  limit least(greatest(p_limit, 1), 50);
$$;

-- Suggestions only — they never change a member's chosen mosque.
create or replace function public.recommend_mosques(
  p_lat double precision default null,
  p_lng double precision default null,
  p_neighborhood uuid default null,
  p_limit integer default 5
)
returns table (
  id uuid,
  slug text,
  name jsonb,
  district_name jsonb,
  neighborhood_name jsonb,
  distance_m double precision,
  same_neighborhood boolean
)
language sql
stable
security invoker
set search_path = ''
as $$
  with origin as (
    select case
      when p_lat is not null and p_lng is not null
        then extensions.st_setsrid(extensions.st_makepoint(p_lng, p_lat), 4326)::extensions.geography
    end as g
  ),
  hood as (
    select n.id, n.district_id from public.neighborhoods n where n.id = p_neighborhood
  )
  select pm.id, pm.slug, pm.name::jsonb, pm.district_name::jsonb, pm.neighborhood_name::jsonb,
         case when origin.g is not null then extensions.st_distance(pm.location, origin.g) end as distance_m,
         coalesce(pm.neighborhood_id = (select id from hood), false) as same_neighborhood
  from public.public_mosques pm, origin
  where
    (origin.g is not null and extensions.st_dwithin(pm.location, origin.g, 5000))
    or (origin.g is null and (pm.neighborhood_id = (select id from hood) or pm.district_id = (select district_id from hood)))
  order by
    -- Same neighbourhood first, then distance (or verified date when no location was shared)
    coalesce(pm.neighborhood_id = (select id from hood), false) desc,
    case when origin.g is not null then extensions.st_distance(pm.location, origin.g) end asc nulls last,
    pm.verified_at desc nulls last
  limit least(greatest(p_limit, 1), 20);
$$;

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
        'district', pm.district_name, 'neighborhood', pm.neighborhood_name
      )
    )), '[]'::jsonb)
  )
  from (
    select * from public.public_mosques pm
    where (p_city is null or pm.city_id = p_city)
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

-- Anonymous total for organisers; never names.
create or replace function public.event_interest_count(p_event uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.event_interests i
  join public.events e on e.id = i.event_id
  where i.event_id = p_event and e.is_published and e.deleted_at is null;
$$;

-- Organisational statistics only. There are no prayer/attendance metrics.
create or replace function public.admin_overview_stats(p_city uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not (private.is_super_admin() or (p_city is not null and private.has_permission('mosque.view_all', p_city))) then
    raise exception 'not authorized' using errcode = '42501';
  end if;

  return jsonb_build_object(
    'mosques', (select count(*) from public.mosques where deleted_at is null and (p_city is null or city_id = p_city)),
    'mosques_verified', (select count(*) from public.mosques where deleted_at is null and verification_status = 'verified' and (p_city is null or city_id = p_city)),
    'mosques_pending', (select count(*) from public.mosques where deleted_at is null and verification_status = 'pending' and (p_city is null or city_id = p_city)),
    'cities', (select count(*) from public.cities where p_city is null or id = p_city),
    'districts', (select count(*) from public.districts where p_city is null or city_id = p_city),
    'neighborhoods', (select count(*) from public.neighborhoods where p_city is null or city_id = p_city),
    'members', (select count(*) from public.profiles where deleted_at is null and (p_city is null or city_id = p_city)),
    'groups', (select count(*) from public.community_groups where deleted_at is null and status = 'active' and (p_city is null or city_id = p_city)),
    'stories_published', (select count(*) from public.fajr_stories where deleted_at is null and status = 'published' and (p_city is null or city_id = p_city or city_id is null)),
    'events_upcoming', (select count(*) from public.events where deleted_at is null and is_published and starts_at >= now() and (p_city is null or city_id = p_city)),
    'volunteers', (select count(*) from public.volunteer_profiles where p_city is null or city_id = p_city),
    'messages_new', (select count(*) from public.contact_messages where status = 'new' and (p_city is null or city_id = p_city))
  );
end;
$$;

-- -----------------------------------------------------------------------------
-- Rate limiting + contact form
-- -----------------------------------------------------------------------------
create or replace function private.hit_rate_limit(p_bucket text, p_key text, p_max integer, p_window interval)
returns boolean -- true = allowed
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / extract(epoch from p_window)) * extract(epoch from p_window));
  v_hash text := encode(extensions.digest(coalesce(p_key, ''), 'sha256'), 'hex');
  v_hits integer;
begin
  insert into public.rate_limits as rl (bucket, key_hash, window_start, hits)
  values (p_bucket, v_hash, v_window, 1)
  on conflict (bucket, key_hash, window_start) do update set hits = rl.hits + 1
  returning hits into v_hits;

  -- Opportunistic clean-up of old windows.
  delete from public.rate_limits where window_start < now() - interval '2 days';

  return v_hits <= p_max;
end;
$$;

create or replace function public.submit_contact_message(
  p_full_name text,
  p_email text,
  p_subject public.contact_subject,
  p_message text,
  p_locale text default 'ar',
  p_city uuid default null,
  p_mosque_name text default null,
  p_client_key text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not private.hit_rate_limit('contact:email', lower(trim(p_email)), 3, interval '1 hour')
     or not private.hit_rate_limit('contact:client', coalesce(p_client_key, 'anonymous'), 5, interval '1 hour') then
    raise exception 'rate limited' using errcode = 'P0429';
  end if;

  insert into public.contact_messages (full_name, email, subject, message, locale, city_id, mosque_name)
  values (trim(p_full_name), lower(trim(p_email)), p_subject, trim(p_message),
          case when p_locale in ('ar', 'en') then p_locale else 'ar' end, p_city, nullif(trim(p_mosque_name), ''))
  returning id into v_id;

  return v_id;
end;
$$;

-- -----------------------------------------------------------------------------
-- Triggers
-- -----------------------------------------------------------------------------

-- Create a profile for each new auth user (minimal data only).
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, locale)
  values (
    new.id,
    left(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 120),
    case when new.raw_user_meta_data ->> 'locale' in ('ar', 'en') then new.raw_user_meta_data ->> 'locale' else 'ar' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Only verifiers may change verification/publication state of a mosque.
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
       and (new.verification_status not in ('draft', 'pending') or new.is_published)
       and not private.has_permission('mosque.verify', new.city_id) then
      raise exception 'only verifiers can create verified or published mosques' using errcode = '42501';
    end if;
    return new;
  end if;

  if (select auth.uid()) is not null and not private.has_permission('mosque.verify', new.city_id) then
    -- Non-verifiers may only submit for review (draft/changes_requested → pending).
    if (new.verification_status is distinct from old.verification_status
        and not (old.verification_status in ('draft', 'changes_requested') and new.verification_status = 'pending'))
       or new.is_published is distinct from old.is_published then
      raise exception 'only verifiers can change verification or publication' using errcode = '42501';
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
  elsif new.verification_status <> 'verified' then
    new.is_published := false;
  end if;

  return new;
end;
$$;

create trigger mosques_guard
  before insert or update on public.mosques
  for each row execute function private.guard_mosque_changes();

-- Joining a group: members join as "member"; approval groups start as pending.
create or replace function private.guard_group_membership()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_group public.community_groups%rowtype;
begin
  select * into v_group from public.community_groups where id = new.group_id;
  if v_group.id is null or v_group.status <> 'active' or v_group.deleted_at is not null then
    raise exception 'group is not open for joining' using errcode = '23514';
  end if;

  if tg_op = 'INSERT' and not private.can_manage_group(new.group_id) then
    new.role := 'member';
    new.status := case v_group.join_policy when 'open' then 'active'::public.member_status else 'pending'::public.member_status end;
    new.joined_at := now();
  end if;
  return new;
end;
$$;

create trigger group_members_guard
  before insert on public.group_members
  for each row execute function private.guard_group_membership();

-- Audit trail for administrative tables.
create or replace function private.audit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb := case when tg_op in ('UPDATE', 'DELETE') then to_jsonb(old) - 'boundary' - 'location' end;
  v_new jsonb := case when tg_op in ('INSERT', 'UPDATE') then to_jsonb(new) - 'boundary' - 'location' end;
  v_row jsonb := coalesce(v_new, v_old);
begin
  if tg_op = 'UPDATE' and v_old = v_new then
    return null;
  end if;

  insert into public.audit_logs (actor_id, action, table_name, record_id, city_id, diff)
  values (
    (select auth.uid()),
    tg_op,
    tg_table_name,
    coalesce(v_row ->> 'id', v_row ->> 'key', v_row ->> 'user_id'),
    nullif(v_row ->> 'city_id', '')::uuid,
    jsonb_build_object('old', v_old, 'new', v_new)
  );
  return null;
end;
$$;

do $$
declare
  t text;
begin
  foreach t in array array[
    'cities', 'districts', 'neighborhoods', 'mosques', 'mosque_verification_requests',
    'community_groups', 'fajr_stories', 'events', 'announcements', 'user_roles',
    'user_permissions', 'role_permissions', 'platform_settings', 'translations',
    'volunteer_activities', 'media'
  ] loop
    execute format(
      'create trigger %I after insert or update or delete on public.%I for each row execute function private.audit()',
      t || '_audit', t
    );
  end loop;
end;
$$;

create trigger contact_messages_audit
  after update on public.contact_messages
  for each row execute function private.audit();

-- Belt and braces: the audit log can never be edited.
create or replace function private.block_audit_changes()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'audit_logs is append-only' using errcode = '42501';
end;
$$;

create trigger audit_logs_immutable
  before update or delete on public.audit_logs
  for each row execute function private.block_audit_changes();

-- Notify the right audience when a mosque or group announcement goes live.
create or replace function private.notify_announcement()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not new.is_published or (tg_op = 'UPDATE' and old.is_published) then
    return null;
  end if;

  if new.scope = 'group' then
    insert into public.notifications (user_id, type, payload)
    select gm.user_id, 'announcement.group',
           jsonb_build_object('announcement_id', new.id, 'group_id', new.group_id, 'title', new.title)
    from public.group_members gm
    where gm.group_id = new.group_id and gm.status = 'active';
  elsif new.scope = 'mosque' then
    insert into public.notifications (user_id, type, payload)
    select p.id, 'announcement.mosque',
           jsonb_build_object('announcement_id', new.id, 'mosque_id', new.mosque_id, 'title', new.title)
    from public.profiles p
    where p.preferred_mosque_id = new.mosque_id and p.deleted_at is null;
  end if;
  return null;
end;
$$;

create trigger announcements_notify
  after insert or update of is_published on public.announcements
  for each row execute function private.notify_announcement();

-- -----------------------------------------------------------------------------
-- Function privileges
-- -----------------------------------------------------------------------------
revoke all on function public.submit_contact_message(text, text, public.contact_subject, text, text, uuid, text, text) from public;
grant execute on function public.submit_contact_message(text, text, public.contact_subject, text, text, uuid, text, text) to anon, authenticated;
revoke all on function public.admin_overview_stats(uuid) from public, anon;
grant execute on function public.admin_overview_stats(uuid) to authenticated;
grant execute on function public.nearby_mosques(double precision, double precision, integer, integer) to anon, authenticated;
grant execute on function public.recommend_mosques(double precision, double precision, uuid, integer) to anon, authenticated;
grant execute on function public.mosques_geojson(double precision, double precision, double precision, double precision, uuid, uuid, uuid, text) to anon, authenticated;
grant execute on function public.event_interest_count(uuid) to anon, authenticated;

revoke all on all functions in schema private from public;
grant execute on all functions in schema private to anon, authenticated, service_role;

-- -----------------------------------------------------------------------------
-- Realtime (RLS still applies to every subscriber)
-- -----------------------------------------------------------------------------
alter publication supabase_realtime add table
  public.notifications,
  public.announcements,
  public.mosque_verification_requests,
  public.contact_messages;
