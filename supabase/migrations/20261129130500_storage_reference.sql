-- =============================================================================
-- Rijal Al-Fajr · 06 · Storage buckets and reference data
-- =============================================================================
-- Reference data only (country, city names, categories, permissions).
-- No mosques, districts, neighbourhoods or boundaries are seeded: those must be
-- entered and verified by admins from real sources.

-- -----------------------------------------------------------------------------
-- Storage
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('public-media', 'public-media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('avatars', 'avatars', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- Public images (mosques, stories, events, groups): readable by all, written by staff.
create policy "public-media: staff upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'public-media' and private.is_staff());
create policy "public-media: staff update" on storage.objects for update to authenticated
  using (bucket_id = 'public-media' and private.is_staff())
  with check (bucket_id = 'public-media' and private.is_staff());
create policy "public-media: staff delete" on storage.objects for delete to authenticated
  using (bucket_id = 'public-media' and private.is_staff());

-- Avatars: each user writes only inside a folder named after their user id.
create policy "avatars: own upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars: own update" on storage.objects for update to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "avatars: own delete" on storage.objects for delete to authenticated
  using (bucket_id = 'avatars' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- -----------------------------------------------------------------------------
-- Countries & cities
-- -----------------------------------------------------------------------------
insert into public.countries (code, name)
values ('somaliland', '{"ar": "صوماليلاند", "en": "Somaliland"}')
on conflict (code) do nothing;

insert into public.cities (country_id, slug, name, center, is_active)
select c.id, v.slug, v.name::jsonb, v.center, v.is_active
from public.countries c
cross join (values
  -- Approximate city centre, used only as the initial map view.
  ('hargeisa',   '{"ar": "هرجيسا", "en": "Hargeisa"}',   extensions.st_setsrid(extensions.st_makepoint(44.0650, 9.5624), 4326)::extensions.geography, true),
  ('burco',      '{"ar": "برعو", "en": "Burco"}',        null::extensions.geography, false),
  ('berbera',    '{"ar": "بربرة", "en": "Berbera"}',     null::extensions.geography, false),
  ('borama',     '{"ar": "بورما", "en": "Borama"}',      null::extensions.geography, false),
  ('ceerigaabo', '{"ar": "عيرجابو", "en": "Ceerigaabo"}', null::extensions.geography, false),
  ('las-anod',   '{"ar": "لاسعانود", "en": "Las Anod"}',  null::extensions.geography, false)
) as v(slug, name, center, is_active)
where c.code = 'somaliland'
on conflict (slug) do nothing;

-- -----------------------------------------------------------------------------
-- Role → permission matrix (super_admin passes every check implicitly)
-- -----------------------------------------------------------------------------
insert into public.role_permissions (role, permission) values
  ('city_admin', 'city.manage'),
  ('city_admin', 'geo.manage'),
  ('city_admin', 'mosque.view_all'),
  ('city_admin', 'mosque.create'),
  ('city_admin', 'mosque.update'),
  ('city_admin', 'mosque.verify'),
  ('city_admin', 'group.manage'),
  ('city_admin', 'member.view'),
  ('city_admin', 'story.manage'),
  ('city_admin', 'event.manage'),
  ('city_admin', 'announcement.manage'),
  ('city_admin', 'volunteer.view'),
  ('city_admin', 'volunteer.manage'),
  ('city_admin', 'message.manage'),
  ('city_admin', 'media.manage'),
  ('city_admin', 'role.manage'),
  ('city_admin', 'audit.view'),

  ('district_coordinator', 'mosque.view_all'),
  ('district_coordinator', 'mosque.create'),
  ('district_coordinator', 'mosque.update'),
  ('district_coordinator', 'group.manage'),

  ('mosque_manager', 'mosque.view_all'),
  ('mosque_manager', 'mosque.update'),
  ('mosque_manager', 'event.manage'),
  ('mosque_manager', 'announcement.manage'),
  ('mosque_manager', 'media.manage'),

  ('community_coordinator', 'group.manage'),
  ('community_coordinator', 'member.view'),
  ('community_coordinator', 'announcement.manage'),

  ('content_editor', 'story.manage'),
  ('content_editor', 'event.manage'),
  ('content_editor', 'announcement.manage'),
  ('content_editor', 'media.manage'),

  ('volunteer_coordinator', 'volunteer.view'),
  ('volunteer_coordinator', 'volunteer.manage')
on conflict do nothing;

-- -----------------------------------------------------------------------------
-- Categories & skills (from the project brief)
-- -----------------------------------------------------------------------------
insert into public.story_categories (slug, name, sort) values
  ('inspirational', '{"ar": "قصص ملهمة", "en": "Inspirational Stories"}', 1),
  ('mosque-history', '{"ar": "تاريخ المساجد", "en": "Mosque History"}', 2),
  ('community', '{"ar": "قصص المجتمع", "en": "Community Stories"}', 3),
  ('youth', '{"ar": "أنشطة الشباب", "en": "Youth Activities"}', 4),
  ('reflections', '{"ar": "تأملات إسلامية", "en": "Islamic Reflections"}', 5),
  ('volunteering', '{"ar": "أعمال تطوعية", "en": "Volunteer Activities"}', 6),
  ('achievements', '{"ar": "إنجازات المجتمع", "en": "Community Achievements"}', 7)
on conflict (slug) do nothing;

insert into public.event_categories (slug, name, sort) values
  ('community-breakfast', '{"ar": "إفطار مجتمعي", "en": "Community Breakfast"}', 1),
  ('lecture', '{"ar": "محاضرات إسلامية", "en": "Islamic Lectures"}', 2),
  ('quran', '{"ar": "برامج تعليم القرآن", "en": "Quran Learning Programs"}', 3),
  ('youth', '{"ar": "أنشطة الشباب", "en": "Youth Activities"}', 4),
  ('family', '{"ar": "برامج الأسرة", "en": "Family Programs"}', 5),
  ('volunteer', '{"ar": "مبادرات تطوعية", "en": "Volunteer Initiatives"}', 6),
  ('meeting', '{"ar": "لقاءات مجتمعية", "en": "Community Meetings"}', 7)
on conflict (slug) do nothing;

insert into public.volunteer_skills (slug, name, sort) values
  ('breakfast', '{"ar": "تحضير الإفطار المجتمعي", "en": "Community breakfast preparation"}', 1),
  ('mosque-support', '{"ar": "خدمة المسجد", "en": "Mosque support"}', 2),
  ('cleaning', '{"ar": "تنظيف الأحياء", "en": "Community cleaning"}', 3),
  ('elderly', '{"ar": "مساعدة كبار السن", "en": "Helping elderly people"}', 4),
  ('education', '{"ar": "البرامج التعليمية", "en": "Educational programs"}', 5),
  ('youth', '{"ar": "أنشطة الشباب", "en": "Youth activities"}', 6),
  ('charity', '{"ar": "المبادرات الخيرية", "en": "Charitable initiatives"}', 7)
on conflict (slug) do nothing;

-- -----------------------------------------------------------------------------
-- Platform settings — empty until officials fill them in (never invented)
-- -----------------------------------------------------------------------------
insert into public.platform_settings (key, value) values
  ('contact', '{"email": null, "phone": null, "whatsapp": null, "location": {"ar": "هرجيسا، صوماليلاند", "en": "Hargeisa, Somaliland"}}'),
  ('social', '{"facebook": null, "x": null, "youtube": null, "tiktok": null}'),
  ('faq', '[]'),
  ('map', '{"provider": "openfreemap", "nearby_radius_m": 3000}'),
  ('languages', '{"default": "ar", "enabled": ["ar", "en"], "planned": ["so"]}')
on conflict (key) do nothing;
