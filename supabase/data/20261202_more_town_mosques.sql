-- =============================================================================
-- Real data · More mosques for Borama, Burco, Ceerigaabo and Laascaanood (2026-12-02)
-- =============================================================================
-- Sources:
--   * OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0): mosques named as
--     such but tagged loosely (no tag, community_centre, even "pub").
--   * Overture Maps places, release 2026-11-18.0 (overturemaps.org), data from
--     Meta under CDLA Permissive 2.0. Only places with confidence >= 0.5.
-- Names were checked by hand (Arabic added where the name is clear). Left out:
-- duplicates of mosques we already have, and one pin 19 km from the town its
-- name gives. Published as NOT YET VERIFIED, like the first import.
-- Requires migration 20261202120000_overture_mosques.sql.
--   supabase db query --remote --yes -f supabase/data/20261202_more_town_mosques.sql

-- 15 mosques.
insert into public.mosques
  (slug, name, description, address, city_id, location, source, source_ref, verification_status, is_published)
select
  v.slug, v.name, v.description, v.address, c.id,
  extensions.st_setsrid(extensions.st_makepoint(v.lng, v.lat), 4326)::extensions.geography,
  v.source::public.mosque_source, v.ref, 'draft', true
from (values
  ('masjidka-bilaal-5702857323', '{"en": "Masjidka Bilaal", "ar": "مسجد بلال"}'::jsonb, '{"ar": "أُضيف هذا المسجد من خريطة OpenStreetMap التي يحرّرها متطوعون، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from OpenStreetMap, a map made by volunteers. The city team has not checked its name and location yet."}'::jsonb, '{"en": "Jarmalka", "ar": "المانيا"}'::jsonb, 'burco', 9.5266473, 45.5308508, 'openstreetmap', 'node/5702857323'),
  ('masjid-al-quds-6170050085', '{"en": "Masjid al-Quds", "ar": "المسجد القدس"}'::jsonb, '{"ar": "أُضيف هذا المسجد من خريطة OpenStreetMap التي يحرّرها متطوعون، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from OpenStreetMap, a map made by volunteers. The city team has not checked its name and location yet."}'::jsonb, '{"en": "Tawali", "ar": "تولي"}'::jsonb, 'burco', 9.5126533, 45.5433147, 'openstreetmap', 'node/6170050085'),
  ('masjid-bilaal-6170769885', '{"en": "Masjid Bilaal", "ar": "مسجد بلال"}'::jsonb, '{"ar": "أُضيف هذا المسجد من خريطة OpenStreetMap التي يحرّرها متطوعون، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from OpenStreetMap, a map made by volunteers. The city team has not checked its name and location yet."}'::jsonb, null, 'borama', 9.9326056, 43.1799996, 'openstreetmap', 'node/6170769885'),
  ('masjid-ali-bare-7603802785', '{"en": "Masjid Ali Bare"}'::jsonb, '{"ar": "أُضيف هذا المسجد من خريطة OpenStreetMap التي يحرّرها متطوعون، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from OpenStreetMap, a map made by volunteers. The city team has not checked its name and location yet."}'::jsonb, '{"en": "Gol-Khatumo", "ar": "Gol-Khatumo"}'::jsonb, 'las-anod', 8.476269, 47.3587137, 'openstreetmap', 'node/7603802785'),
  ('masjid-howl-wadaag-7604352485', '{"en": "Masjid · Howl-Wadaag", "ar": "مسجد · Howl-Wadaag"}'::jsonb, '{"ar": "أُضيف هذا المسجد من خريطة OpenStreetMap التي يحرّرها متطوعون، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from OpenStreetMap, a map made by volunteers. The city team has not checked its name and location yet."}'::jsonb, '{"en": "Howl-Wadaag", "ar": "Howl-Wadaag"}'::jsonb, 'las-anod', 8.4824347, 47.3577179, 'openstreetmap', 'node/7604352485'),
  ('masjid-al-huda-7615487285', '{"en": "Masjid al-Huda", "ar": "مسجد الهدى"}'::jsonb, '{"ar": "أُضيف هذا المسجد من خريطة OpenStreetMap التي يحرّرها متطوعون، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from OpenStreetMap, a map made by volunteers. The city team has not checked its name and location yet."}'::jsonb, '{"en": "Wadajir", "ar": "وداجير"}'::jsonb, 'las-anod', 8.47205, 47.3581128, 'openstreetmap', 'node/7615487285'),
  ('masjid-biyo-dhacay-2cc4ac29-740', '{"en": "Masjid Biyo Dhacay"}'::jsonb, '{"ar": "أُضيف هذا المسجد من بيانات Overture Maps المفتوحة (المصدر: Meta)، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from Overture Maps open data (data from Meta). The city team has not checked its name and location yet."}'::jsonb, '{"en": "Pepsiga", "ar": "Pepsiga"}'::jsonb, 'hargeisa', 9.5597, 44.05052, 'overture', 'overture:2cc4ac29-7405-4b4f-8b5f-81ab755de890'),
  ('masjidka-jaamicu-nasrudin-281279ae-809', '{"en": "Masjidka Jaamicu Nasrudin"}'::jsonb, '{"ar": "أُضيف هذا المسجد من بيانات Overture Maps المفتوحة (المصدر: Meta)، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from Overture Maps open data (data from Meta). The city team has not checked its name and location yet."}'::jsonb, '{"en": "Lixle", "ar": "الحلي"}'::jsonb, 'hargeisa', 9.5624, 44.0537, 'overture', 'overture:281279ae-809c-4482-8b3e-2f00c734c53f'),
  ('masjid-imaamu-shaafici-b8385296-45b', '{"en": "Masjid Imaamu Shaafici", "ar": "مسجد الإمام الشافعي"}'::jsonb, '{"ar": "أُضيف هذا المسجد من بيانات Overture Maps المفتوحة (المصدر: Meta)، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from Overture Maps open data (data from Meta). The city team has not checked its name and location yet."}'::jsonb, null, 'borama', 9.9377747, 43.1833839, 'overture', 'overture:b8385296-45ba-4f77-a079-3d56937ecf6a'),
  ('masjid-abi-hurayra-6287dc35-622', '{"en": "Masjid Abi Hurayra", "ar": "مسجد أبي هريرة"}'::jsonb, '{"ar": "أُضيف هذا المسجد من بيانات Overture Maps المفتوحة (المصدر: Meta)، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from Overture Maps open data (data from Meta). The city team has not checked its name and location yet."}'::jsonb, '{"en": "Waraabe Salaan", "ar": "Waraabe Salaan"}'::jsonb, 'hargeisa', 9.5846086, 44.0665439, 'overture', 'overture:6287dc35-622d-4c0b-9ef5-b75da65fcb61'),
  ('masjid-sh-ali-jawhar-5e871ef9-c6e', '{"en": "Masjid Sh. Ali Jawhar", "ar": "مسجد الشيخ علي جوهر"}'::jsonb, '{"ar": "أُضيف هذا المسجد من بيانات Overture Maps المفتوحة (المصدر: Meta)، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from Overture Maps open data (data from Meta). The city team has not checked its name and location yet."}'::jsonb, null, 'borama', 9.9373041, 43.185762, 'overture', 'overture:5e871ef9-c6e7-44b6-8ecc-1fcd43adb969'),
  ('masjid-al-ijaaba-01555cc4-b85', '{"en": "Masjid al-Ijaaba", "ar": "مسجد الإجابة"}'::jsonb, '{"ar": "أُضيف هذا المسجد من بيانات Overture Maps المفتوحة (المصدر: Meta)، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from Overture Maps open data (data from Meta). The city team has not checked its name and location yet."}'::jsonb, '{"en": "Jaama Laye", "ar": "Jaama Laye"}'::jsonb, 'berbera', 10.4333, 45.0167, 'overture', 'overture:01555cc4-b857-4c61-ab4c-541eb7ffee02'),
  ('masjid-al-ansaar-aca15469-d26', '{"en": "Masjid al-Ansaar", "ar": "مسجد الأنصار"}'::jsonb, '{"ar": "أُضيف هذا المسجد من بيانات Overture Maps المفتوحة (المصدر: Meta)، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from Overture Maps open data (data from Meta). The city team has not checked its name and location yet."}'::jsonb, '{"en": "Burco Duurrey", "ar": "Burco Duurrey"}'::jsonb, 'hargeisa', 9.5576, 44.0676, 'overture', 'overture:aca15469-d26e-4ff6-95d5-bec9d29532ab'),
  ('masjid-al-jaamac-ef90a544-68e', '{"en": "Masjid al-Jaamac", "ar": "المسجد الجامع"}'::jsonb, '{"ar": "أُضيف هذا المسجد من بيانات Overture Maps المفتوحة (المصدر: Meta)، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from Overture Maps open data (data from Meta). The city team has not checked its name and location yet."}'::jsonb, '{"en": "Caduur", "ar": "Caduur"}'::jsonb, 'ceerigaabo', 10.6171972, 47.3701096, 'overture', 'overture:ef90a544-68e3-40dc-a2f1-8b3f024d1ecc'),
  ('masjid-al-fatx-b3c57c3c-a76', '{"en": "Masjid al-Fatx", "ar": "مسجد الفتح"}'::jsonb, '{"ar": "أُضيف هذا المسجد من بيانات Overture Maps المفتوحة (المصدر: Meta)، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from Overture Maps open data (data from Meta). The city team has not checked its name and location yet."}'::jsonb, '{"en": "Makamed Cali", "ar": "محمد علي"}'::jsonb, 'hargeisa', 9.5497361, 44.0672238, 'overture', 'overture:b3c57c3c-a766-4828-9b26-1ecddf34e081')
) as v(slug, name, description, address, city_slug, lat, lng, source, ref)
join public.cities c on c.slug = v.city_slug
on conflict (source, source_ref) where source_ref is not null do update
  set name = excluded.name,
      address = excluded.address,
      location = excluded.location,
      updated_at = now();

select c.name ->> 'en' as town, m.source, count(*) as mosques
from public.mosques m
join public.cities c on c.id = m.city_id
where m.deleted_at is null and c.slug in ('borama', 'burco', 'ceerigaabo', 'las-anod', 'hargeisa', 'berbera')
group by 1, 2
order by 1, 2;
