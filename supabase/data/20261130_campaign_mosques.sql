-- =============================================================================
-- Real data · Mosques of the "Rijaal Al Fajr" campaign (Faca Waaberiga), Hargeisa
-- =============================================================================
-- Source: the campaign's published list of participating mosques, with map pins
-- supplied by the organisation (Google Maps links, 2026-11-30):
--   1 Nuurul Huda (Sh. Dirir)                 https://maps.app.goo.gl/568KjBTN4QF7uQH76
--   2 Cumar Cismaan                           https://maps.app.goo.gl/yqKgK9LHiD1JrEjRA
--   3 Tawfiiq (Sh. Mustafe)                   https://maps.app.goo.gl/8WCHvodTcnWGYPUP8
--   4 Suldaan Maxamed (Maamuus)               https://maps.app.goo.gl/Lc58GwapxYppFibS9
--   5 Xaaji Yuusuf (Sh. Cismaan Cali Xuseen)  https://maps.app.goo.gl/xmY7joA4dh4YZG7N7
-- District, capacity, facilities and contacts are unknown and left empty.
-- Idempotent: re-running updates the same rows by slug.
--   supabase db query --remote --yes -f supabase/data/20261130_campaign_mosques.sql

insert into public.mosques
  (slug, name, description, city_id, location, verification_status, is_published, verified_at)
select
  v.slug,
  v.name::jsonb,
  '{"ar": "أحد المساجد المشاركة في حملة رجال الفجر.", "en": "One of the mosques taking part in the Rijaal Al Fajr campaign."}'::jsonb,
  c.id,
  extensions.st_setsrid(extensions.st_makepoint(v.lng, v.lat), 4326)::extensions.geography,
  'verified',
  true,
  now()
from (values
  ('nuurul-huda-sh-dirir',  '{"ar": "مسجد نور الهدى (الشيخ ديرير)", "en": "Masjid Nuurul Huda (Sh. Dirir)"}',                          9.5614375, 44.0636094),
  ('cumar-cismaan',         '{"ar": "مسجد عمر عثمان", "en": "Masjid Cumar Cismaan"}',                                              9.5662396, 44.0379520),
  ('tawfiiq-sh-mustafe',    '{"ar": "مسجد التوفيق (الشيخ مصطفى)", "en": "Masjid Tawfiiq (Sh. Mustafe)"}',                          9.5208453, 44.0665964),
  ('suldaan-maxamed',       '{"ar": "مسجد السلطان محمد (مأموس)", "en": "Masjid Suldaan Maxamed (Maamuus)"}',                       9.5598140, 44.0872780),
  ('xaaji-yuusuf',          '{"ar": "مسجد الحاج يوسف (الشيخ عثمان علي حسين)", "en": "Masjid Xaaji Yuusuf (Sh. Cismaan Cali Xuseen)"}', 9.5371450, 44.0783760)
) as v(slug, name, lat, lng)
cross join (select id from public.cities where slug = 'hargeisa') c
on conflict (slug) do update
  set name = excluded.name,
      location = excluded.location,
      updated_at = now();

select slug, name ->> 'en' as name,
       round(extensions.st_y(location::extensions.geometry)::numeric, 6) as lat,
       round(extensions.st_x(location::extensions.geometry)::numeric, 6) as lng,
       verification_status, is_published
from public.mosques
where slug in ('nuurul-huda-sh-dirir', 'cumar-cismaan', 'tawfiiq-sh-mustafe', 'suldaan-maxamed', 'xaaji-yuusuf')
order by slug;
