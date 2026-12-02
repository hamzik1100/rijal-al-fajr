-- =============================================================================
-- Real data · Mosques across Somaliland from OpenStreetMap (imported 2026-12-02)
-- =============================================================================
-- Source: OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0,
-- https://www.openstreetmap.org/copyright), elements tagged
-- amenity=place_of_worship + religion=muslim, or building=mosque, inside
-- Somaliland's borders (Natural Earth 1:50m "Somaliland" polygon).
--
-- They are published as NOT YET VERIFIED (source = openstreetmap,
-- verification_status = draft). The site labels them as such. A verifier can
-- verify, correct or reject each one in Admin → Mosques.
--
-- Unnamed mosques are named after the nearest neighbourhood or village
-- ("Masjid · <place>"). Each mosque belongs to the nearest town (or village
-- when no town is within 25 km). Mosques within 60 m of one we already had
-- were left out. Idempotent: re-running updates rows by their OSM reference.
-- Requires migration 20261202090000_openstreetmap_mosques.sql.
--   supabase db query --remote --yes -f supabase/data/20261202_openstreetmap_mosques.sql

-- 101 mosques, 33 new towns, 12 skipped.

insert into public.cities (country_id, slug, name, center, is_active)
select c.id, v.slug, v.name::jsonb, extensions.st_setsrid(extensions.st_makepoint(v.lng, v.lat), 4326)::extensions.geography, false
from public.countries c
cross join (values
  ('arabsiyo', '{"ar": "عربسيو", "en": "Arabsiyo"}', 9.681532, 43.764145),
  ('aw-barkhadle', '{"ar": "Aw Barkhadle", "en": "Aw Barkhadle"}', 9.6911653, 44.3085323),
  ('baha-dhamal', '{"ar": "Baha Dhamal", "en": "Baha Dhamal"}', 9.00803, 44.25861),
  ('bali-x-diiriye', '{"ar": "Bali X. Diiriye", "en": "Bali X. Diiriye"}', 9.27419, 45.2962),
  ('balliga-maxamed-nuur', '{"ar": "Balliga Maxamed Nuur", "en": "Balliga Maxamed Nuur"}', 9.3194187, 44.8587191),
  ('buuhoodle', '{"ar": "بووهودل", "en": "Buuhoodle"}', 8.2321841, 46.3255652),
  ('cabdi-guuleed', '{"ar": "Cabdi Guuleed", "en": "Cabdi Guuleed"}', 9.1786779, 46.246253),
  ('caynabo', '{"ar": "عينبة", "en": "Caynabo"}', 8.9552536, 46.4095874),
  ('dabaqabad', '{"ar": "Dabaqabad", "en": "Dabaqabad"}', 8.6926739, 45.8157768),
  ('dacawaale-nageegir', '{"ar": "Dacawaale (Nageegir)", "en": "Dacawaale (Nageegir)"}', 9.8096648, 45.7092834),
  ('dhabar-dalool', '{"ar": "Dhabar Dalool", "en": "Dhabar Dalool"}', 10.191979, 47.9986723),
  ('durdur', '{"ar": "Durdur", "en": "Durdur"}', 10.2228, 47.42988),
  ('el-afweyn', '{"ar": "عَيل أفوين", "en": "El Afweyn"}', 9.9280206, 47.2153067),
  ('el-sheikh', '{"ar": "عيل شيخ", "en": "El-Sheikh"}', 10.4391106, 44.2609494),
  ('gabiley', '{"ar": "غبيلي", "en": "Gabiley"}', 9.7057353, 43.62505),
  ('gar-adag', '{"ar": "Gar Adag", "en": "Gar Adag"}', 9.4870066, 46.8660584),
  ('geba-gebo', '{"ar": "Geba Gebo", "en": "Geba Gebo"}', 9.7993164, 45.8908019),
  ('god-heeri', '{"ar": "God Heeri", "en": "God Heeri"}', 9.03539, 46.8635),
  ('kalabaydh', '{"ar": "كالابايض", "en": "Kalabaydh"}', 8.2426354, 47.2252535),
  ('lawyacado', '{"ar": "لويعدا", "en": "Lawyacado"}', 11.4579941, 43.260284),
  ('lughaya', '{"ar": "لغهايا", "en": "Lughaya"}', 10.6855403, 43.9432614),
  ('odweine', '{"ar": "أودوين", "en": "Odweine"}', 9.40701, 45.06358),
  ('oog', '{"ar": "أوغ", "en": "Oog"}', 8.9351416, 46.6205772),
  ('qorilugud', '{"ar": "Qorilugud", "en": "Qorilugud"}', 8.5538363, 46.2273568),
  ('qoryale', '{"ar": "قرياله", "en": "Qoryale"}', 9.0706283, 45.9692912),
  ('raydab', '{"ar": "Raydab", "en": "Raydab"}', 8.6653697, 45.018284),
  ('reybad', '{"ar": "ريبدكا", "en": "Reybad"}', 9.2863338, 44.2415933),
  ('shaarub', '{"ar": "Shaarub", "en": "Shaarub"}', 9.38156, 44.60055),
  ('tog-wajaale', '{"ar": "وجاله", "en": "Tog Wajaale"}', 9.6007955, 43.3362967),
  ('wadaamagoo', '{"ar": "Wadaamagoo", "en": "Wadaamagoo"}', 8.9244842, 46.2675341),
  ('waraabaley', '{"ar": "Waraabaley", "en": "Waraabaley"}', 9.4034313, 44.5697826),
  ('widhwidh', '{"ar": "Widhwidh", "en": "Widhwidh"}', 8.4547143, 46.7089786),
  ('xarshaw', '{"ar": "Xarshaw", "en": "Xarshaw"}', 11.1723939, 47.4517235)
) as v(slug, name, lat, lng)
where c.code = 'somaliland'
on conflict (slug) do nothing;

insert into public.mosques
  (slug, name, description, address, city_id, location, source, source_ref, verification_status, is_published)
select
  v.slug,
  v.name,
  '{"ar": "أُضيف هذا المسجد من خريطة OpenStreetMap التي يحرّرها متطوعون، ولم يتحقق فريق المدينة من اسمه وموقعه بعد.", "en": "This mosque was added from OpenStreetMap, a map made by volunteers. The city team has not checked its name and location yet."}'::jsonb,
  v.address,
  c.id,
  extensions.st_setsrid(extensions.st_makepoint(v.lng, v.lat), 4326)::extensions.geography,
  'openstreetmap',
  v.ref,
  'draft',
  true
from (values
  ('qoryaale-central-mosque-12529438366', '{"en": "Qoryaale Central Mosque"}'::jsonb, null, 'qoryale', 9.068868, 45.9706066, 'node/12529438366'),
  ('shiikh-carab-1401884383', '{"en": "Shiikh Carab"}'::jsonb, '{"en": "Beerato", "ar": "Beerato"}'::jsonb, 'odweine', 9.347246, 45.058131, 'node/1401884383'),
  ('mausoleum-of-saint-aw-barkhadle-1401890485', '{"en": "Mausoleum of Saint Aw Barkhadle"}'::jsonb, '{"en": "Sobaad", "ar": "Sobaad"}'::jsonb, 'aw-barkhadle', 9.6813077, 44.3088845, 'node/1401890485'),
  ('sheikh-muse-duca-1404227858', '{"en": "Sheikh Muse Duca", "ar": "الشيخ موسى دعاء"}'::jsonb, '{"en": "Isha Boorama", "ar": "Isha Boorama"}'::jsonb, 'hargeisa', 9.541732, 44.05255, 'node/1404227858'),
  ('masjid-14053050745', '{"ar": "مسجد عبد الله"}'::jsonb, '{"en": "Rugsan Gardens", "ar": "Rugsan Gardens"}'::jsonb, 'hargeisa', 9.5238323, 44.0639413, 'node/14053050745'),
  ('masjidka-abdur-al-qafaar-14054557970', '{"en": "Masjidka Abdur Al Qafaar"}'::jsonb, '{"en": "Half London", "ar": "Half London"}'::jsonb, 'hargeisa', 9.5414004, 44.0592541, 'node/14054557970'),
  ('masjid-al-furqaan-14357921590', '{"en": "Masjid Al-Furqaan"}'::jsonb, '{"en": "Oktoobar", "ar": "اكتوبر"}'::jsonb, 'burco', 9.5060252, 45.552078, 'node/14357921590'),
  ('masjid-sheekh-madar-2373721797', '{"en": "Masjid · Sheekh Madar", "ar": "مسجد · الشيخ مدر"}'::jsonb, '{"en": "Sheekh Madar", "ar": "الشيخ مدر"}'::jsonb, 'hargeisa', 9.5602116, 44.0662408, 'node/2373721797'),
  ('masjid-sheekh-madar-2375346640', '{"en": "Masjid · Sheekh Madar", "ar": "مسجد · الشيخ مدر"}'::jsonb, '{"en": "Sheekh Madar", "ar": "الشيخ مدر"}'::jsonb, 'hargeisa', 9.5602326, 44.0697699, 'node/2375346640'),
  ('masjid-pepsiga-2376106088', '{"en": "Masjid · Pepsiga", "ar": "مسجد · Pepsiga"}'::jsonb, '{"en": "Pepsiga", "ar": "Pepsiga"}'::jsonb, 'hargeisa', 9.5612262, 44.0565228, 'node/2376106088'),
  ('masjid-hodan-hills-3731554924', '{"en": "Masjid · Hodan Hills", "ar": "مسجد · Hodan Hills"}'::jsonb, '{"en": "Hodan Hills", "ar": "Hodan Hills"}'::jsonb, 'hargeisa', 9.5599496, 44.1159755, 'node/3731554924'),
  ('qudbiga-sh-nuur-3731615205', '{"en": "Qudbiga Sh.Nuur"}'::jsonb, '{"en": "Maxamed Mooge", "ar": "Maxamed Mooge"}'::jsonb, 'hargeisa', 9.5559773, 44.0998631, 'node/3731615205'),
  ('masjid-jamac-las-anod-5141375824', '{"en": "Masjid Jamac Las-Anod"}'::jsonb, '{"en": "Howl-Wadaag", "ar": "Howl-Wadaag"}'::jsonb, 'las-anod', 8.4783595, 47.3542474, 'node/5141375824'),
  ('masjid-6166825185', '{"ar": "المسجد الرحمه"}'::jsonb, '{"en": "Abu Dabay", "ar": "Abu Dabay"}'::jsonb, 'burco', 9.5244217, 45.536989, 'node/6166825185'),
  ('masjid-arashiid-8930451117', '{"en": "Masjid Arashiid"}'::jsonb, '{"en": "Half London", "ar": "Half London"}'::jsonb, 'hargeisa', 9.5433239, 44.056364, 'node/8930451117'),
  ('masjidka-abdulrahman-ibnu-cawf-8930451120', '{"en": "Masjidka Abdulrahman ibnu cawf"}'::jsonb, '{"en": "Half London", "ar": "Half London"}'::jsonb, 'hargeisa', 9.543445, 44.0600171, 'node/8930451120'),
  ('masaajidka-badhka-8930451122', '{"en": "Masaajidka Badhka"}'::jsonb, '{"en": "Half London", "ar": "Half London"}'::jsonb, 'hargeisa', 9.5391694, 44.0569266, 'node/8930451122'),
  ('madiina-masque-9194754190', '{"en": "Madiina Masqué"}'::jsonb, '{"en": "Abu Dabay", "ar": "Abu Dabay"}'::jsonb, 'burco', 9.5234392, 45.5380334, 'node/9194754190'),
  ('masjid-jaamaca-qorilugud-1003717390', '{"en": "Masjid Jaamaca Qorilugud"}'::jsonb, null, 'qorilugud', 8.5528895, 46.2257652, 'way/1003717390'),
  ('qabriga-sheekh-cumar-yuusuf-1095318006', '{"en": "Qabriga Sheekh Cumar Yuusuf"}'::jsonb, '{"en": "Sheekh Cumar", "ar": "الشيخ عمر"}'::jsonb, 'hargeisa', 9.5203711, 44.0160434, 'way/1095318006'),
  ('masjad-adan-suna-1323566667', '{"en": "Masjad Adan Suna"}'::jsonb, '{"en": "Lixle", "ar": "الحلي"}'::jsonb, 'hargeisa', 9.5645371, 44.0400573, 'way/1323566667'),
  ('masjid-lughaya-1376502292', '{"en": "Masjid Lughaya", "ar": "مسجد لغهايا"}'::jsonb, null, 'lughaya', 10.6841077, 43.9433818, 'way/1376502292'),
  ('masaajidka-berbera-central-mosque-1376543401', '{"en": "Masaajidka Berbera Central Mosque"}'::jsonb, '{"en": "Daarole", "ar": "Daarole"}'::jsonb, 'berbera', 10.445521, 45.0075884, 'way/1376543401'),
  ('masjid-calaamadaha-1376931542', '{"en": "Masjid · Calaamadaha", "ar": "مسجد · Calaamadaha"}'::jsonb, '{"en": "Calaamadaha", "ar": "Calaamadaha"}'::jsonb, 'hargeisa', 9.5445173, 44.0775797, 'way/1376931542'),
  ('majad-alhuda-1376931551', '{"en": "Majad_AlHuda"}'::jsonb, '{"en": "Jameeco Weyn", "ar": "Jameeco Weyn"}'::jsonb, 'hargeisa', 9.549142, 44.0747355, 'way/1376931551'),
  ('kuwaiti-mosque-of-hargeisa-1391620738', '{"en": "Kuwaiti Mosque of Hargeisa"}'::jsonb, '{"en": "Idaacada", "ar": "Idaacada"}'::jsonb, 'hargeisa', 9.57469, 44.0680851, 'way/1391620738'),
  ('masjidka-ceelasha-1528450047', '{"en": "Masjidka ceelasha"}'::jsonb, null, 'qorilugud', 8.551849, 46.2270618, 'way/1528450047'),
  ('masjidka-alhuda-qorilugud-1528450055', '{"en": "Masjidka Alhuda Qorilugud"}'::jsonb, null, 'qorilugud', 8.5568938, 46.2321328, 'way/1528450055'),
  ('masjidka-yuusuf-abokor-1528453213', '{"en": "masjidka Yuusuf Abokor"}'::jsonb, null, 'qorilugud', 8.3796032, 46.2256965, 'way/1528453213'),
  ('masjidka-kaartada-1528453396', '{"en": "Masjidka kaartada"}'::jsonb, null, 'buuhoodle', 8.3918725, 46.3038945, 'way/1528453396'),
  ('widhwidh-1528458527', '{"en": "widhwidh"}'::jsonb, null, 'widhwidh', 8.452821, 46.7043532, 'way/1528458527'),
  ('widhwidh-central-mosque-1528458529', '{"en": "Widhwidh Central Mosque"}'::jsonb, null, 'widhwidh', 8.4553429, 46.7065122, 'way/1528458529'),
  ('masjid-tawfiq-1528458531', '{"en": "masjid Tawfiq"}'::jsonb, null, 'widhwidh', 8.4536316, 46.7078932, 'way/1528458531'),
  ('masjidka-jaamaca-kalabaydh-1528462858', '{"en": "Masjidka Jaamaca Kalabaydh"}'::jsonb, null, 'kalabaydh', 8.2423977, 47.2257844, 'way/1528462858'),
  ('borama-grand-mosque-237621403', '{"en": "Borama Grand Mosque", "ar": "مسجد"}'::jsonb, null, 'borama', 9.9407223, 43.1825156, 'way/237621403'),
  ('borama-central-mosque-237622242', '{"en": "Borama Central Mosque"}'::jsonb, null, 'borama', 9.9402195, 43.1853286, 'way/237622242'),
  ('masaajidka-tabliiqa-238835993', '{"en": "Masaajidka Tabliiqa"}'::jsonb, '{"en": "Qudhac Dheer", "ar": "Qudhac Dheer"}'::jsonb, 'hargeisa', 9.5621536, 44.092939, 'way/238835993'),
  ('masjid-gosol-338471883', '{"en": "Masjid · Gosol", "ar": "مسجد · Gosol"}'::jsonb, '{"en": "Gosol", "ar": "Gosol"}'::jsonb, 'odweine', 9.4049362, 45.0660624, 'way/338471883'),
  ('masjid-hargeisa-353244599', '{"en": "Masjid · Hargeisa", "ar": "مسجد · هرجيسا"}'::jsonb, null, 'hargeisa', 9.569595, 44.1351007, 'way/353244599'),
  ('masjid-361283534', '{"ar": "مسجد ريبدكا"}'::jsonb, null, 'reybad', 9.2866702, 44.2416179, 'way/361283534'),
  ('masjid-gosol-369098834', '{"en": "Masjid · Gosol", "ar": "مسجد · Gosol"}'::jsonb, '{"en": "Gosol", "ar": "Gosol"}'::jsonb, 'odweine', 9.4020195, 45.066823, 'way/369098834'),
  ('masjid-gosol-369122356', '{"en": "Masjid · Gosol", "ar": "مسجد · Gosol"}'::jsonb, '{"en": "Gosol", "ar": "Gosol"}'::jsonb, 'odweine', 9.4077213, 45.0643729, 'way/369122356'),
  ('axmed-kabrare-478345312', '{"en": "Axmed Kabrare"}'::jsonb, null, 'el-sheikh', 10.3835743, 44.2601837, 'way/478345312'),
  ('masjid-qudhac-dheer-586315065', '{"en": "Masjid · Qudhac Dheer", "ar": "مسجد · Qudhac Dheer"}'::jsonb, '{"en": "Qudhac Dheer", "ar": "Qudhac Dheer"}'::jsonb, 'hargeisa', 9.5528377, 44.0919446, 'way/586315065'),
  ('masdjid-maduuna-711247387', '{"en": "Masdjid Maduuna", "ar": "مسجد مدونة"}'::jsonb, null, 'el-afweyn', 9.8851553, 47.2594833, 'way/711247387'),
  ('masjid-778715964', '{"ar": "مسجد لويعدا الصومالي"}'::jsonb, '{"en": "Loyada", "ar": "لويعدا"}'::jsonb, 'lawyacado', 11.4587493, 43.2593986, 'way/778715964'),
  ('masjidka-cali-mataan-906825193', '{"en": "Masjidka Cali Mataan"}'::jsonb, '{"en": "Sheekh Madar", "ar": "الشيخ مدر"}'::jsonb, 'hargeisa', 9.5618064, 44.0682749, 'way/906825193'),
  ('masjid-kaam-b-10063093348', '{"en": "Masjid · Kaam B", "ar": "مسجد · Kaam B"}'::jsonb, '{"en": "Kaam B", "ar": "Kaam B"}'::jsonb, 'caynabo', 8.9575294, 46.4124848, 'node/10063093348'),
  ('masjid-abaarso-1138650225', '{"en": "Masjid · Abaarso", "ar": "مسجد · Abaarso"}'::jsonb, '{"en": "Abaarso", "ar": "Abaarso"}'::jsonb, 'arabsiyo', 9.6023561, 43.8804969, 'node/1138650225'),
  ('masjid-idaacada-1138798765', '{"en": "Masjid · Idaacada", "ar": "مسجد · Idaacada"}'::jsonb, '{"en": "Idaacada", "ar": "Idaacada"}'::jsonb, 'hargeisa', 9.5636512, 44.0626114, 'node/1138798765'),
  ('masjid-hodan-hills-1138799115', '{"en": "Masjid · Hodan Hills", "ar": "مسجد · Hodan Hills"}'::jsonb, '{"en": "Hodan Hills", "ar": "Hodan Hills"}'::jsonb, 'hargeisa', 9.5614165, 44.1205776, 'node/1138799115'),
  ('masjid-fadhiyar-4804646438', '{"en": "Masjid · Fadhiyar", "ar": "مسجد · Fadhiyar"}'::jsonb, '{"en": "Fadhiyar", "ar": "Fadhiyar"}'::jsonb, 'oog', 9.0192217, 46.7786551, 'node/4804646438'),
  ('masjid-degmo-khayr-4827833345', '{"en": "Masjid · Degmo Khayr", "ar": "مسجد · Degmo Khayr"}'::jsonb, '{"en": "Degmo Khayr", "ar": "Degmo Khayr"}'::jsonb, 'dhabar-dalool', 10.1926004, 47.9963159, 'node/4827833345'),
  ('masjid-wadaamagoo-4829416551', '{"en": "Masjid · Wadaamagoo", "ar": "مسجد · Wadaamagoo"}'::jsonb, null, 'wadaamagoo', 8.7684231, 46.2465386, 'node/4829416551'),
  ('masjid-shaarub-4829711813', '{"en": "Masjid · Shaarub", "ar": "مسجد · Shaarub"}'::jsonb, null, 'shaarub', 9.3821039, 44.6004056, 'node/4829711813'),
  ('masjid-waraabaley-4829711820', '{"en": "Masjid · Waraabaley", "ar": "مسجد · Waraabaley"}'::jsonb, null, 'waraabaley', 9.4035452, 44.5697211, 'node/4829711820'),
  ('masjid-dindinta-4846597103', '{"en": "Masjid · Dindinta", "ar": "مسجد · Dindinta"}'::jsonb, '{"en": "Dindinta", "ar": "Dindinta"}'::jsonb, 'burco', 9.6581698, 45.6127669, 'node/4846597103'),
  ('masjid-kiligiyaal-8917403261', '{"en": "Masjid · Kiligiyaal", "ar": "مسجد · Kiligiyaal"}'::jsonb, '{"en": "Kiligiyaal", "ar": "Kiligiyaal"}'::jsonb, 'god-heeri', 9.0360438, 46.8634884, 'node/8917403261'),
  ('masjid-half-london-8930522170', '{"en": "Masjid · Half London", "ar": "مسجد · Half London"}'::jsonb, '{"en": "Half London", "ar": "Half London"}'::jsonb, 'hargeisa', 9.5459084, 44.0565395, 'node/8930522170'),
  ('masjid-shaaxid-8960447564', '{"en": "Masjid · Shaaxid", "ar": "مسجد · Shaaxid"}'::jsonb, '{"en": "Shaaxid", "ar": "Shaaxid"}'::jsonb, 'dabaqabad', 8.7328651, 46.0186401, 'node/8960447564'),
  ('masjid-balleh-ayaleh-8998456580', '{"en": "Masjid · Balleh Ayaleh", "ar": "مسجد · Balleh Ayaleh"}'::jsonb, '{"en": "Balleh Ayaleh", "ar": "Balleh Ayaleh"}'::jsonb, 'qorilugud', 8.5513902, 46.2368012, 'node/8998456580'),
  ('masjid-jigjiga-yar-9182935086', '{"en": "Masjid · Jigjiga Yar", "ar": "مسجد · Jigjiga Yar"}'::jsonb, '{"en": "Jigjiga Yar", "ar": "Jigjiga Yar"}'::jsonb, 'hargeisa', 9.5686835, 44.0388452, 'node/9182935086'),
  ('masjid-farax-nuur-1391614305', '{"en": "Masjid · Farax Nuur", "ar": "مسجد · فرح نور"}'::jsonb, '{"en": "Farax Nuur", "ar": "فرح نور"}'::jsonb, 'hargeisa', 9.5540283, 44.0649636, 'way/1391614305'),
  ('masjid-siinaay-1391618192', '{"en": "Masjid · Siinaay", "ar": "مسجد · سيناء"}'::jsonb, '{"en": "Siinaay", "ar": "سيناء"}'::jsonb, 'hargeisa', 9.5329943, 44.0735393, 'way/1391618192'),
  ('masjid-calaamadaha-1391622528', '{"en": "Masjid · Calaamadaha", "ar": "مسجد · Calaamadaha"}'::jsonb, '{"en": "Calaamadaha", "ar": "Calaamadaha"}'::jsonb, 'hargeisa', 9.5401199, 44.0752832, 'way/1391622528'),
  ('masjid-calaamadaha-1391623714', '{"en": "Masjid · Calaamadaha", "ar": "مسجد · Calaamadaha"}'::jsonb, '{"en": "Calaamadaha", "ar": "Calaamadaha"}'::jsonb, 'hargeisa', 9.5414389, 44.0741627, 'way/1391623714'),
  ('masjid-siinaay-1391624922', '{"en": "Masjid · Siinaay", "ar": "مسجد · سيناء"}'::jsonb, '{"en": "Siinaay", "ar": "سيناء"}'::jsonb, 'hargeisa', 9.5351913, 44.0713218, 'way/1391624922'),
  ('masjid-isha-boorama-1391626271', '{"en": "Masjid · Isha Boorama", "ar": "مسجد · Isha Boorama"}'::jsonb, '{"en": "Isha Boorama", "ar": "Isha Boorama"}'::jsonb, 'hargeisa', 9.5386703, 44.0538174, 'way/1391626271'),
  ('masjid-lixle-1391631859', '{"en": "Masjid · Lixle", "ar": "مسجد · الحلي"}'::jsonb, '{"en": "Lixle", "ar": "الحلي"}'::jsonb, 'hargeisa', 9.5690355, 44.0438631, 'way/1391631859'),
  ('masjid-lixle-1391684946', '{"en": "Masjid · Lixle", "ar": "مسجد · الحلي"}'::jsonb, '{"en": "Lixle", "ar": "الحلي"}'::jsonb, 'hargeisa', 9.5655231, 44.0439679, 'way/1391684946'),
  ('masjid-balliga-maxamed-nuur-1468794061', '{"en": "Masjid · Balliga Maxamed Nuur", "ar": "مسجد · Balliga Maxamed Nuur"}'::jsonb, null, 'balliga-maxamed-nuur', 9.3208136, 44.8591323, 'way/1468794061'),
  ('masjid-sheekh-madar-1559822001', '{"en": "Masjid · Sheekh Madar", "ar": "مسجد · الشيخ مدر"}'::jsonb, '{"en": "Sheekh Madar", "ar": "الشيخ مدر"}'::jsonb, 'hargeisa', 9.5640667, 44.0727581, 'way/1559822001'),
  ('masjid-idaacada-1565107802', '{"en": "Masjid · Idaacada", "ar": "مسجد · Idaacada"}'::jsonb, '{"en": "Idaacada", "ar": "Idaacada"}'::jsonb, 'hargeisa', 9.5620171, 44.0594433, 'way/1565107802'),
  ('masjid-burao-sheekh-196221719', '{"en": "Masjid · Burao Sheekh", "ar": "مسجد · برعو شيخ"}'::jsonb, '{"en": "Burao Sheekh", "ar": "برعو شيخ"}'::jsonb, 'berbera', 10.4359971, 45.0078848, 'way/196221719'),
  ('masjid-burao-sheekh-196221751', '{"en": "Masjid · Burao Sheekh", "ar": "مسجد · برعو شيخ"}'::jsonb, '{"en": "Burao Sheekh", "ar": "برعو شيخ"}'::jsonb, 'berbera', 10.4339182, 45.0059385, 'way/196221751'),
  ('masjid-dunbuluq-237622893', '{"en": "Masjid · Dunbuluq", "ar": "مسجد · Dunbuluq"}'::jsonb, '{"en": "Dunbuluq", "ar": "Dunbuluq"}'::jsonb, 'borama', 9.9334258, 43.1842396, 'way/237622893'),
  ('masjid-ibraahim-koodbuur-289675401', '{"en": "Masjid · Ibraahim Koodbuur", "ar": "مسجد · Ibraahim Koodbuur"}'::jsonb, '{"en": "Ibraahim Koodbuur", "ar": "Ibraahim Koodbuur"}'::jsonb, 'hargeisa', 9.5751415, 44.0389527, 'way/289675401'),
  ('masjid-ibraahim-koodbuur-289675403', '{"en": "Masjid · Ibraahim Koodbuur", "ar": "مسجد · Ibraahim Koodbuur"}'::jsonb, '{"en": "Ibraahim Koodbuur", "ar": "Ibraahim Koodbuur"}'::jsonb, 'hargeisa', 9.5780174, 44.0381631, 'way/289675403'),
  ('masjid-baarliin-322742975', '{"en": "Masjid · Baarliin", "ar": "مسجد · Baarliin"}'::jsonb, '{"en": "Baarliin", "ar": "Baarliin"}'::jsonb, 'hargeisa', 9.561191, 44.0829717, 'way/322742975'),
  ('masjid-raydab-322746043', '{"en": "Masjid · Raydab", "ar": "مسجد · Raydab"}'::jsonb, null, 'raydab', 8.664734, 45.0187126, 'way/322746043'),
  ('masjid-gosol-338471880', '{"en": "Masjid · Gosol", "ar": "مسجد · Gosol"}'::jsonb, '{"en": "Gosol", "ar": "Gosol"}'::jsonb, 'odweine', 9.40661, 45.0639333, 'way/338471880'),
  ('masjid-maxamed-mooge-359879275', '{"en": "Masjid · Maxamed Mooge", "ar": "مسجد · Maxamed Mooge"}'::jsonb, '{"en": "Maxamed Mooge", "ar": "Maxamed Mooge"}'::jsonb, 'hargeisa', 9.5391718, 44.1134013, 'way/359879275'),
  ('masjid-baha-dhamal-361862654', '{"en": "Masjid · Baha Dhamal", "ar": "مسجد · Baha Dhamal"}'::jsonb, null, 'baha-dhamal', 9.0081578, 44.2577, 'way/361862654'),
  ('masjid-hodan-hills-365342230', '{"en": "Masjid · Hodan Hills", "ar": "مسجد · Hodan Hills"}'::jsonb, '{"en": "Hodan Hills", "ar": "Hodan Hills"}'::jsonb, 'hargeisa', 9.5641388, 44.1007866, 'way/365342230'),
  ('masjid-gosol-368147203', '{"en": "Masjid · Gosol", "ar": "مسجد · Gosol"}'::jsonb, '{"en": "Gosol", "ar": "Gosol"}'::jsonb, 'odweine', 9.4089032, 45.0627577, 'way/368147203'),
  ('masjid-barwaaqo-369122382', '{"en": "Masjid · Barwaaqo", "ar": "مسجد · برواقو"}'::jsonb, '{"en": "Barwaaqo", "ar": "برواقو"}'::jsonb, 'odweine', 9.4098504, 45.0619502, 'way/369122382'),
  ('masjid-bad-wayn-488009628', '{"en": "Masjid · Bad Wayn", "ar": "مسجد · Bad Wayn"}'::jsonb, '{"en": "Bad Wayn", "ar": "Bad Wayn"}'::jsonb, 'oog', 8.9962599, 46.6564129, 'way/488009628'),
  ('masjid-tog-wajaale-515621911', '{"en": "Masjid · Tog Wajaale", "ar": "مسجد · وجاله"}'::jsonb, null, 'tog-wajaale', 9.6079667, 43.331198, 'way/515621911'),
  ('masjid-tog-wajaale-515621912', '{"en": "Masjid · Tog Wajaale", "ar": "مسجد · وجاله"}'::jsonb, null, 'tog-wajaale', 9.6069804, 43.3362343, 'way/515621912'),
  ('masjid-bali-mirowle-843431904', '{"en": "Masjid · Bali-Mirowle", "ar": "مسجد · Bali-Mirowle"}'::jsonb, '{"en": "Bali-Mirowle", "ar": "Bali-Mirowle"}'::jsonb, 'bali-x-diiriye', 9.2744705, 45.2957705, 'way/843431904'),
  ('masjid-durdur-896194724', '{"en": "Masjid · Durdur", "ar": "مسجد · Durdur"}'::jsonb, null, 'durdur', 10.2500127, 47.4478849, 'way/896194724'),
  ('masjid-xarshaw-906229128', '{"en": "Masjid · Xarshaw", "ar": "مسجد · Xarshaw"}'::jsonb, null, 'xarshaw', 11.1726416, 47.4519442, 'way/906229128'),
  ('masjid-sheekh-madar-906825882', '{"en": "Masjid · Sheekh Madar", "ar": "مسجد · الشيخ مدر"}'::jsonb, '{"en": "Sheekh Madar", "ar": "الشيخ مدر"}'::jsonb, 'hargeisa', 9.5610979, 44.0712268, 'way/906825882'),
  ('masjid-cabdi-guuleed-908096231', '{"en": "Masjid · Cabdi Guuleed", "ar": "مسجد · Cabdi Guuleed"}'::jsonb, null, 'cabdi-guuleed', 9.1875382, 46.249714, 'way/908096231'),
  ('masjid-maxamed-mooge-911203134', '{"en": "Masjid · Maxamed Mooge", "ar": "مسجد · Maxamed Mooge"}'::jsonb, '{"en": "Maxamed Mooge", "ar": "Maxamed Mooge"}'::jsonb, 'hargeisa', 9.5407568, 44.0948786, 'way/911203134'),
  ('masjid-masalaha-galbeed-911203135', '{"en": "Masjid · Masalaha Galbeed", "ar": "مسجد · Masalaha Galbeed"}'::jsonb, '{"en": "Masalaha Galbeed", "ar": "Masalaha Galbeed"}'::jsonb, 'hargeisa', 9.5179072, 44.0579339, 'way/911203135'),
  ('masjid-dacawaale-nageegir-925252873', '{"en": "Masjid · Dacawaale (Nageegir)", "ar": "مسجد · Dacawaale (Nageegir)"}'::jsonb, null, 'dacawaale-nageegir', 9.835236, 45.7674149, 'way/925252873'),
  ('masjid-dongorreh-926644386', '{"en": "Masjid · Dongorreh", "ar": "مسجد · Dongorreh"}'::jsonb, '{"en": "Dongorreh", "ar": "Dongorreh"}'::jsonb, 'geba-gebo', 9.8013392, 45.8914398, 'way/926644386'),
  ('masjid-jameecada-933810996', '{"en": "Masjid · Jameecada", "ar": "مسجد · Jameecada"}'::jsonb, '{"en": "Jameecada", "ar": "Jameecada"}'::jsonb, 'gabiley', 9.693244, 43.635497, 'way/933810996'),
  ('masjid-balan-baal-961594723', '{"en": "Masjid · Balan Baal", "ar": "مسجد · Balan Baal"}'::jsonb, '{"en": "Balan Baal", "ar": "Balan Baal"}'::jsonb, 'gar-adag', 9.597253, 46.6769295, 'way/961594723'),
  ('masjid-qorilugud-976765718', '{"en": "Masjid · Qorilugud", "ar": "مسجد · Qorilugud"}'::jsonb, null, 'qorilugud', 8.5261956, 46.3266503, 'way/976765718')
) as v(slug, name, address, city_slug, lat, lng, ref)
join public.cities c on c.slug = v.city_slug
on conflict (source, source_ref) where source_ref is not null do update
  set name = excluded.name,
      address = excluded.address,
      location = excluded.location,
      updated_at = now();

select c.name ->> 'en' as town, count(*) as mosques
from public.mosques m
join public.cities c on c.id = m.city_id
where m.source = 'openstreetmap' and m.deleted_at is null
group by 1
order by 2 desc, 1;
