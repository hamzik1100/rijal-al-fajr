-- =============================================================================
-- Rijal Al-Fajr · 07 · Map read models
-- =============================================================================

-- Active cities with their initial map view (centre may be null).
create or replace function public.map_cities()
returns table (id uuid, slug text, name jsonb, lat double precision, lng double precision)
language sql
stable
security invoker
set search_path = ''
as $$
  select c.id, c.slug, c.name::jsonb,
         extensions.st_y(c.center::extensions.geometry),
         extensions.st_x(c.center::extensions.geometry)
  from public.cities c
  where c.is_active
  order by c.slug;
$$;

-- Verified district and neighbourhood boundaries only. Draft or missing
-- boundaries are never drawn on the public map.
create or replace function public.map_boundaries(p_city uuid default null)
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'type', 'FeatureCollection',
    'features', coalesce(jsonb_agg(f.feature), '[]'::jsonb)
  )
  from (
    select jsonb_build_object(
      'type', 'Feature',
      'geometry', extensions.st_asgeojson(d.boundary, 6)::jsonb,
      'properties', jsonb_build_object('kind', 'district', 'id', d.id, 'slug', d.slug, 'name', d.name)
    ) as feature
    from public.districts d
    where d.boundary_status = 'verified' and d.boundary is not null
      and (p_city is null or d.city_id = p_city)
    union all
    select jsonb_build_object(
      'type', 'Feature',
      'geometry', extensions.st_asgeojson(n.boundary, 6)::jsonb,
      'properties', jsonb_build_object('kind', 'neighborhood', 'id', n.id, 'slug', n.slug, 'name', n.name)
    )
    from public.neighborhoods n
    where n.boundary_status = 'verified' and n.boundary is not null
      and (p_city is null or n.city_id = p_city)
  ) f;
$$;

grant execute on function public.map_cities() to anon, authenticated;
grant execute on function public.map_boundaries(uuid) to anon, authenticated;
