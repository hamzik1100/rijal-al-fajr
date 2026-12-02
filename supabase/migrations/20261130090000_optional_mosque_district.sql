-- =============================================================================
-- Rijal Al-Fajr · 10 · Mosque district becomes optional
-- =============================================================================
-- Official district assignments are not always known when a mosque is added
-- (Hargeisa's sub-district boundaries are not published in open map data).
-- A mosque is still always tied to its city; the district can be added later.
-- Nothing is guessed: unknown stays NULL.

alter table public.mosques alter column district_id drop not null;
comment on column public.mosques.district_id is 'Optional until the official district is confirmed. Never guessed.';

-- The public read model must not drop mosques without a district.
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
  m.updated_at
from public.mosques m
left join public.districts d on d.id = m.district_id
left join public.neighborhoods n on n.id = m.neighborhood_id
where m.verification_status = 'verified'
  and m.is_published
  and m.deleted_at is null;

comment on view public.public_mosques is
  'Public read model for mosques. Never add private columns here without a *_public flag.';

revoke all on public.public_mosques from anon, authenticated;
grant select on public.public_mosques to anon, authenticated;
