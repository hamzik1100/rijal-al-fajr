/**
 * "Rijaal Al Fajr — Faca Waaberiga" campaign, from the organisation's posters
 * (shared 2026-11-30). Static content: edit here when the campaign changes.
 */

type L10n = { ar: string; en: string };

/** Official WhatsApp group (from the group's QR code). */
export const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/EWZmAlUBCzlC9ckfmem5U4";
export const WHATSAPP_QR_IMAGE = "/campaign/whatsapp-qr.webp";

export const CAMPAIGN = {
  /** Thursday 3 December 2026, Fajr (local time, Africa/Mogadishu). */
  date: "2026-12-03",
  title: { ar: "حملة رجال الفجر", en: "Rijaal Al Fajr campaign" } satisfies L10n,
  branch: "Faca Waaberiga",
  theme: { ar: "صلاة الفجر والاستغفار في الأسحار", en: "The Fajr prayer and seeking forgiveness before dawn" } satisfies L10n,
  intro: {
    ar: "من أعظم ما يستفتح به المسلم يومه صلاة الفجر والاستغفار في الأسحار، ففي تلك الساعات المباركة تصفو القلوب، وتسكن النفوس، ويقبل العبد على ربه، راجيًا رحمته ومغفرته وفضله.",
    en: "Among the greatest ways a Muslim can open the day are the Fajr prayer and seeking forgiveness in the hours before dawn. In those blessed hours hearts grow clear, souls find calm, and the servant turns to his Lord, hoping for His mercy, forgiveness and grace.",
  } satisfies L10n,
  glad: {
    ar: "فهنيئاً لمن استيقظ قبل الفجر مستغفراً، وأدّى صلاة الفجر، وجلس يذكر الله تعالى، واستفتح يومه بالطاعة والتوكل على الله.",
    en: "Glad tidings to whoever wakes before Fajr seeking forgiveness, prays Fajr, sits remembering Allah, and opens the day with obedience and reliance on Allah.",
  } satisfies L10n,
  dua: {
    ar: "اللهم اجعلنا من المستغفرين بالأسحار، والمحافظين على صلاة الفجر، وبارك لنا في أعمارنا وأرزاقنا وأعمالنا، واغفر لنا ولوالدينا ولجميع المسلمين.",
    en: "O Allah, make us among those who seek forgiveness before dawn and who guard the Fajr prayer; bless our lives, our provision and our deeds; and forgive us, our parents and all Muslims.",
  } satisfies L10n,
  /** Organisations shown on the campaign posters. */
  partners: [
    { ar: "ملتقى ابن خلدون", en: "Ibn Khaldoun Forum" },
    { ar: "مؤسسة أمل الأمة", en: "Mu'assasatu Amal al-Umah" },
    { ar: "معهد القيم للدراسات القرآنية والإسلامية", en: "Al-Qiyam Institute for Quranic and Islamic Studies" },
  ] satisfies L10n[],
};

/** Participating mosques (slugs in the database) with the times their posters give. */
export const CAMPAIGN_MOSQUES: { slug: string; note?: L10n }[] = [
  { slug: "nuurul-huda-sh-dirir", note: { ar: "يُفتح المسجد 4:30 فجراً", en: "Mosque opens 4:30 am" } },
  { slug: "xaaji-yuusuf", note: { ar: "الأذان 4:49 · الإقامة 5:10", en: "Adhan 4:49 · Iqamah 5:10" } },
  { slug: "quba-sh-aadan-siiro", note: { ar: "الاستيقاظ 4:30 · الأذان 4:47 · الإقامة 5:10", en: "Wake 4:30 · Adhan 4:47 · Iqamah 5:10" } },
  { slug: "cabdilaabi-qaalib", note: { ar: "يُفتح المسجد 4:30 فجراً", en: "Mosque opens 4:30 am" } },
  { slug: "khaalid-binu-waliid", note: { ar: "البرنامج بعد صلاة الفجر", en: "Programme after the Fajr prayer" } },
  { slug: "muscab-binu-cumayr" },
  { slug: "qaalib-daloodho" },
  { slug: "madina-koodbuur" },
  { slug: "ramadaan-faluuja" },
  { slug: "cumar-ibn-al-khaddaab-ina-idiris" },
  { slug: "an-nuur-xera-awr" },
  { slug: "cumar-cismaan" },
  { slug: "tawfiiq-sh-mustafe" },
  { slug: "suldaan-maxamed" },
  { slug: "qulumbe-burco", note: { ar: "برعو · 4:30 فجراً", en: "Burco · 4:30 am" } },
];

/** All campaign posters (public/campaign/posters), in display order. */
const ALL_CAMPAIGN_POSTERS: { file: string; width: number; height: number; alt: L10n }[] = [
  { file: "campaign-fajr-istighfar", width: 1080, height: 1080, alt: { ar: "حملة رجال الفجر: صلاة الفجر والاستغفار في الأسحار", en: "Campaign poster: Fajr and seeking forgiveness before dawn" } },
  { file: "fajr-hajj-campaigns", width: 1080, height: 1080, alt: { ar: "أوجه التشابه بين حملات الفجر وحملات الحج", en: "Similarities between Fajr campaigns and Hajj campaigns" } },
  { file: "nuurul-huda", width: 1024, height: 1280, alt: { ar: "مسجد نور الهدى — سوق واهين", en: "Masjid Nuur al-Huda — Suuqa Waaheen" } },
  { file: "haji-yusuf", width: 1080, height: 1019, alt: { ar: "مسجد حاجي يوسف", en: "Haji Yusuf Mosque" } },
  { file: "quba-xawaadle", width: 986, height: 1080, alt: { ar: "مسجد قباء — حوادلي", en: "Masjid Quba — Xawaadle" } },
  { file: "cabdilaabi-qaalib", width: 989, height: 1247, alt: { ar: "مسجد عبد الله غالب — قدح دير", en: "Masjid Cabdillaahi Qaalib — Qudhac-dheer" } },
  { file: "khaalid-binu-waliid", width: 1080, height: 1351, alt: { ar: "مسجد خالد بن الوليد", en: "Masjid Khaalid Binu Waliid" } },
  { file: "muscab-binu-cumayr", width: 1024, height: 1280, alt: { ar: "مسجد مصعب بن عمير — جكجكا يَر", en: "Masjid Muscab Binu Cumayr — Jigjiga Yar" } },
  { file: "qaalib-daloodho", width: 1080, height: 1350, alt: { ar: "مسجد غالب — دالودو", en: "Masjid Qaalib — Daloodho" } },
  { file: "madina-koodbuur", width: 1023, height: 1280, alt: { ar: "مسجد المدينة — كودبور", en: "Masjid Madina — Koodbuur" } },
  { file: "ramadaan-faluuja", width: 1080, height: 1080, alt: { ar: "مسجد رمضان فلوجة — مديرية 31 مايو", en: "Masjid Ramadaan Faluuja — 31 May district" } },
  { file: "cumar-ibn-al-khaddaab", width: 987, height: 1080, alt: { ar: "مسجد عمر بن الخطاب (إنا إدريس)", en: "Masjid Cumar ibn al-Khaddaab (Ina Idiris)" } },
  { file: "an-nuur-xera-awr", width: 1080, height: 720, alt: { ar: "مسجد النور — حيرا أور", en: "Masjid an-Nuur — Xera Awr" } },
  { file: "qulumbe-burco", width: 864, height: 1079, alt: { ar: "مسجد قلومبي — برعو", en: "Masjid Qulumbe — Burco" } },
  { file: "al-qiyam-institute", width: 1080, height: 1351, alt: { ar: "معهد القيم للدراسات القرآنية والإسلامية", en: "Al-Qiyam Institute for Quranic and Islamic Studies" } },
];

/** The posters visitors can see. */
export const CAMPAIGN_POSTERS = ALL_CAMPAIGN_POSTERS;

/** Campaign window (Somaliland time): mosques open 4:30, the programme ends after sunrise. */
export const CAMPAIGN_START = "2026-12-03T04:30:00+03:00";
export const CAMPAIGN_END = "2026-12-03T07:00:00+03:00";
export const CAMPAIGN_ICS = "/campaign/rijal-al-fajr-2026-12-03.ics";

/** Google Calendar "add event" link for the campaign. */
export function campaignGoogleCalendarUrl(siteUrl: string, locale: string) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: locale === "ar" ? "حملة رجال الفجر — صلاة الفجر" : "Rijaal Al Fajr campaign — Fajr prayer",
    dates: "20261203T013000Z/20261203T030000Z",
    details: `${locale === "ar" ? "صلاة الفجر جماعةً في المساجد المشاركة." : "Fajr in congregation at the participating mosques."} ${siteUrl}/${locale}/campaign`,
    location: locale === "ar" ? "هرجيسا وبرعو — المساجد المشاركة" : "Hargeisa & Burco — participating mosques",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}
