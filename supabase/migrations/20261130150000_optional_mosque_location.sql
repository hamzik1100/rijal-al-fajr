-- =============================================================================
-- Rijal Al-Fajr · 13 · Mosque location becomes optional
-- =============================================================================
-- Campaign announcements name mosques and neighbourhoods but rarely give a map
-- pin. Such a mosque may be listed (with its neighbourhood / address) before
-- an administrator places it on the map. Coordinates are still never guessed:
-- unknown stays NULL, and only pinned mosques appear on the map or in
-- distance-based suggestions.

alter table public.mosques alter column location drop not null;
comment on column public.mosques.location is
  'Placed on the map by an admin from a confirmed source. NULL until known — never estimated.';

-- Map data: pinned mosques only (a feature needs a geometry).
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
