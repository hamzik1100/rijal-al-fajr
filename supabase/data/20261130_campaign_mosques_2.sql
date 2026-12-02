-- =============================================================================
-- Real data · More "Rijaal Al Fajr — Faca Waaberiga" mosques (campaign posters)
-- =============================================================================
-- Source: the campaign's posters for Thursday 3 Dec 2026 (Fajr), shared by the
-- organisation on 2026-11-30. Posters give the mosque name and neighbourhood
-- (or district) but no map pin, so location stays NULL until an admin places
-- it. Photos are the real building photos cropped from the posters.
-- Idempotent: re-running updates the same rows by slug.
--   supabase db query --remote --yes -f supabase/data/20261130_campaign_mosques_2.sql

-- District named on the Masjid Ramadaan Faluuja poster ("Degmada 31ka May").
insert into public.districts (city_id, slug, name)
select id, '31-may', '{"ar": "31 مايو", "en": "31 May"}'::jsonb from public.cities where slug = 'hargeisa'
on conflict do nothing;

with v(slug, city_slug, district_slug, name, address, image) as (values
  ('cumar-ibn-al-khaddaab-ina-idiris', 'hargeisa', null,
   '{"ar": "مسجد عمر بن الخطاب (إنا إدريس)", "en": "Masjid Cumar ibn al-Khaddaab (Ina Idiris)"}', null, null),
  ('an-nuur-xera-awr', 'hargeisa', null,
   '{"ar": "مسجد النور", "en": "Masjid an-Nuur"}', '{"ar": "حيرا أور", "en": "Xera Awr"}', null),
  ('muscab-binu-cumayr', 'hargeisa', null,
   '{"ar": "مسجد مصعب بن عمير", "en": "Masjid Muscab Binu Cumayr"}', '{"ar": "جكجكا يَر", "en": "Jigjiga Yar"}', 'mosques/muscab-binu-cumayr.webp'),
  ('qaalib-daloodho', 'hargeisa', null,
   '{"ar": "مسجد غالب", "en": "Masjid Qaalib"}', '{"ar": "دالودو", "en": "Daloodho"}', 'mosques/qaalib-daloodho.webp'),
  ('cabdilaabi-qaalib', 'hargeisa', null,
   '{"ar": "مسجد عبد الله غالب", "en": "Masjid Cabdillaahi Qaalib"}', '{"ar": "حي قدح دير", "en": "Qudhac-dheer"}', 'mosques/cabdilaabi-qaalib.webp'),
  ('quba-sh-aadan-siiro', 'hargeisa', null,
   '{"ar": "مسجد قباء (آدم سيرو)", "en": "Masjid Quba (Sh. Aadan Siiro)"}', '{"ar": "حوادلي", "en": "Xawaadle"}', null),
  ('khaalid-binu-waliid', 'hargeisa', null,
   '{"ar": "مسجد خالد بن الوليد", "en": "Masjid Khaalid Binu Waliid"}',
   '{"ar": "غنتالاها — غرب جامعة أدماس، موقف حافلات جكجكا يَر القديم", "en": "Gantaalaha — west of Admas University, the old Jigjiga-yar bus stop"}',
   'mosques/khaalid-binu-waliid.webp'),
  ('ramadaan-faluuja', 'hargeisa', '31-may',
   '{"ar": "مسجد رمضان فلوجة", "en": "Masjid Ramadaan Faluuja"}', null, null),
  ('madina-koodbuur', 'hargeisa', null,
   '{"ar": "مسجد المدينة", "en": "Masjid Madina"}', '{"ar": "كودبور", "en": "Koodbuur"}', 'mosques/madina-koodbuur.webp'),
  ('qulumbe-burco', 'burco', null,
   '{"ar": "مسجد قلومبي", "en": "Masjid Qulumbe"}', null, null)
)
insert into public.mosques
  (slug, name, description, address, city_id, district_id, main_image_path, verification_status, is_published, verified_at)
select
  v.slug,
  v.name::jsonb,
  '{"ar": "أحد المساجد المشاركة في حملة رجال الفجر.", "en": "One of the mosques taking part in the Rijaal Al Fajr campaign."}'::jsonb,
  v.address::jsonb,
  c.id,
  d.id,
  v.image,
  'verified',
  true,
  now()
from v
join public.cities c on c.slug = v.city_slug
left join public.districts d on d.slug = v.district_slug and d.city_id = c.id
on conflict (slug) do update
  set name = excluded.name,
      address = excluded.address,
      district_id = excluded.district_id,
      main_image_path = coalesce(excluded.main_image_path, public.mosques.main_image_path),
      updated_at = now();

-- Existing mosque: real photo and neighbourhood from its poster.
update public.mosques
set main_image_path = 'mosques/nuurul-huda-sh-dirir.webp',
    address = '{"ar": "سوق واهين", "en": "Suuqa Waaheen"}'::jsonb,
    updated_at = now()
where slug = 'nuurul-huda-sh-dirir';

select m.slug, c.slug as city, d.slug as district, m.address ->> 'en' as area,
       m.main_image_path is not null as photo, m.location is not null as pinned, m.is_published
from public.mosques m
join public.cities c on c.id = m.city_id
left join public.districts d on d.id = m.district_id
where m.deleted_at is null
order by c.slug, m.slug;
