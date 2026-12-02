-- =============================================================================
-- Rijal Al-Fajr · 15 · Mosques imported from Overture Maps
-- =============================================================================
-- Overture Maps (overturemaps.org) publishes open place data. Its mosques are
-- handled exactly like OpenStreetMap ones: shown as not yet verified until a
-- verifier checks them. The rules below now say "imported" (source <> 'team')
-- instead of naming one source, so future open sources work the same way.

alter type public.mosque_source add value if not exists 'overture';

comment on column public.mosques.source is
  'Where the mosque came from. Anything but team (openstreetmap, overture) is imported and shown as not yet verified until a verifier verifies it.';

alter table public.mosques drop constraint if exists mosques_source_ref_check;
alter table public.mosques add constraint mosques_source_ref_check check (
  source_ref ~ '^(node|way|relation)/[0-9]{1,15}$'
  or source_ref ~ '^overture:[0-9a-zA-Z-]{8,64}$'
);
comment on column public.mosques.source_ref is
  'The imported element: an OpenStreetMap element (way/123) or an Overture place (overture:<id>). Used for attribution and re-imports.';

alter table public.mosques drop constraint mosques_publish_requires_verification;
alter table public.mosques add constraint mosques_publish_requires_verification check (
  not is_published
  or verification_status = 'verified'
  or (source <> 'team' and verification_status in ('draft', 'pending'))
);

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
        and not (new.source <> 'team' and new.verification_status in ('draft', 'pending')) then
    new.is_published := false;
  end if;

  return new;
end;
$$;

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
    or (m.source <> 'team' and m.verification_status in ('draft', 'pending'))
  );

comment on view public.public_mosques is
  'Public read model for mosques. Never add private columns here without a *_public flag.';

revoke all on public.public_mosques from anon, authenticated;
grant select on public.public_mosques to anon, authenticated;
