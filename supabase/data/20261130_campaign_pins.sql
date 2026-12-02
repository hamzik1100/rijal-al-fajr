-- =============================================================================
-- Real data · Map pins for campaign mosques (Google Maps listings, 2026-11-30)
-- =============================================================================
-- Accepted only when the Google Maps listing name matches the poster and the
-- area agrees (or the name is distinctive enough to be unique):
--   an-nuur-xera-awr     "MASJID NUUR"                       — OSM area: Xero Awr (poster: Xera Awr)
--   quba-sh-aadan-siiro  "Mosque Quba' (Hargeysa-Hawwadla)"  — listing names Xawaadle (poster: Xawaadle)
--   qulumbe-burco        "MASJID QULUMBE" (+ "Masjidka Ina Qulumbe", ~100 m away) — Burco
--   ramadaan-faluuja     "Masjid Ramadan, faluuja"           — exact, unique name
--   muscab-binu-cumayr   "Masjid muscab binu cumeyr"         — exact name; OSM area Gantaalaha (next to Jigjiga Yar)
--   cabdilaabi-qaalib    "Cllaahi Qaalib Mosque"             — Cabdillaahi Qaalib; distinctive name
-- Not pinned (no listing that matches both name and area): khaalid-binu-waliid,
-- qaalib-daloodho, madina-koodbuur, cumar-ibn-al-khaddaab-ina-idiris.
-- Pins can be corrected any time in Admin → Mosques.
--   supabase db query --remote --yes -f supabase/data/20261130_campaign_pins.sql

update public.mosques m
set location = extensions.st_setsrid(extensions.st_makepoint(v.lng, v.lat), 4326)::extensions.geography,
    updated_at = now()
from (values
  ('an-nuur-xera-awr',    9.5695481, 44.0531848),
  ('quba-sh-aadan-siiro', 9.5740700, 44.0563220),
  ('qulumbe-burco',       9.5244916, 45.5335954),
  ('ramadaan-faluuja',    9.5371971, 44.0380578),
  ('muscab-binu-cumayr',  9.5806021, 44.0345533),
  ('cabdilaabi-qaalib',   9.5546279, 44.0826701)
) as v(slug, lat, lng)
where m.slug = v.slug;

-- "Cabdilaabi" on the poster is Cabdillaahi (عبد الله), as on Google Maps.
update public.mosques
set name = '{"ar": "مسجد عبد الله غالب", "en": "Masjid Cabdillaahi Qaalib"}'::jsonb, updated_at = now()
where slug = 'cabdilaabi-qaalib';

select slug, name ->> 'en' as name,
       round(extensions.st_y(location::extensions.geometry)::numeric, 6) as lat,
       round(extensions.st_x(location::extensions.geometry)::numeric, 6) as lng
from public.mosques
where deleted_at is null
order by location is null, slug;
