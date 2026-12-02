/**
 * Quran verses, hadiths and sayings of the Companions about Fajr and the
 * mosque, with their sources. The Arabic is the text itself; the English is
 * a meaning (not a word-for-word translation).
 *
 * Editorial rule: only well-attested texts with a clear source. Have any new
 * entry checked by a qualified person before adding it.
 */

export type FajrText = {
  id: string;
  kind: "quran" | "hadith" | "saying";
  ar: string;
  en: string;
  source: { ar: string; en: string };
};

export const QURAN: FajrText[] = [
  {
    id: "isra-78",
    kind: "quran",
    ar: "وَقُرْآنَ الْفَجْرِ ۖ إِنَّ قُرْآنَ الْفَجْرِ كَانَ مَشْهُودًا",
    en: "…and [observe] the recitation at dawn. Indeed, the recitation at dawn is ever witnessed.",
    source: { ar: "سورة الإسراء: ٧٨", en: "Surah al-Isra 17:78" },
  },
  {
    id: "nur-36-37",
    kind: "quran",
    ar: "فِي بُيُوتٍ أَذِنَ اللَّهُ أَن تُرْفَعَ وَيُذْكَرَ فِيهَا اسْمُهُ يُسَبِّحُ لَهُ فِيهَا بِالْغُدُوِّ وَالْآصَالِ (٣٦) رِجَالٌ لَّا تُلْهِيهِمْ تِجَارَةٌ وَلَا بَيْعٌ عَن ذِكْرِ اللَّهِ وَإِقَامِ الصَّلَاةِ وَإِيتَاءِ الزَّكَاةِ ۙ يَخَافُونَ يَوْمًا تَتَقَلَّبُ فِيهِ الْقُلُوبُ وَالْأَبْصَارُ",
    en: "In houses which Allah has permitted to be raised and His name remembered in them, He is glorified there in the mornings and evenings by men whom neither trade nor sale distracts from the remembrance of Allah, establishing prayer and giving zakah. They fear a Day when hearts and eyes will be overturned.",
    source: { ar: "سورة النور: ٣٦–٣٧", en: "Surah an-Nur 24:36–37" },
  },
  {
    id: "tawbah-18",
    kind: "quran",
    ar: "إِنَّمَا يَعْمُرُ مَسَاجِدَ اللَّهِ مَنْ آمَنَ بِاللَّهِ وَالْيَوْمِ الْآخِرِ وَأَقَامَ الصَّلَاةَ وَآتَى الزَّكَاةَ وَلَمْ يَخْشَ إِلَّا اللَّهَ ۖ فَعَسَىٰ أُولَٰئِكَ أَن يَكُونُوا مِنَ الْمُهْتَدِينَ",
    en: "The mosques of Allah are only maintained by those who believe in Allah and the Last Day, establish prayer, give zakah and fear none but Allah. It is they who are hoped to be rightly guided.",
    source: { ar: "سورة التوبة: ١٨", en: "Surah at-Tawbah 9:18" },
  },
  {
    id: "baqarah-238",
    kind: "quran",
    ar: "حَافِظُوا عَلَى الصَّلَوَاتِ وَالصَّلَاةِ الْوُسْطَىٰ وَقُومُوا لِلَّهِ قَانِتِينَ",
    en: "Guard strictly the prayers, and the middle prayer, and stand before Allah in devout obedience.",
    source: { ar: "سورة البقرة: ٢٣٨", en: "Surah al-Baqarah 2:238" },
  },
  {
    id: "hud-114",
    kind: "quran",
    ar: "وَأَقِمِ الصَّلَاةَ طَرَفَيِ النَّهَارِ وَزُلَفًا مِّنَ اللَّيْلِ ۚ إِنَّ الْحَسَنَاتِ يُذْهِبْنَ السَّيِّئَاتِ",
    en: "Establish prayer at the two ends of the day and in the early hours of the night. Indeed, good deeds wipe away bad deeds.",
    source: { ar: "سورة هود: ١١٤", en: "Surah Hud 11:114" },
  },
  {
    id: "dhariyat-17-18",
    kind: "quran",
    ar: "كَانُوا قَلِيلًا مِّنَ اللَّيْلِ مَا يَهْجَعُونَ (١٧) وَبِالْأَسْحَارِ هُمْ يَسْتَغْفِرُونَ",
    en: "They used to sleep but little of the night, and in the hours before dawn they would seek forgiveness.",
    source: { ar: "سورة الذاريات: ١٧–١٨", en: "Surah adh-Dhariyat 51:17–18" },
  },
  {
    id: "rum-17",
    kind: "quran",
    ar: "فَسُبْحَانَ اللَّهِ حِينَ تُمْسُونَ وَحِينَ تُصْبِحُونَ",
    en: "So glorify Allah when you reach the evening and when you reach the morning.",
    source: { ar: "سورة الروم: ١٧", en: "Surah ar-Rum 30:17" },
  },
  {
    id: "fajr-1-2",
    kind: "quran",
    ar: "وَالْفَجْرِ (١) وَلَيَالٍ عَشْرٍ",
    en: "By the dawn, and by the ten nights.",
    source: { ar: "سورة الفجر: ١–٢", en: "Surah al-Fajr 89:1–2" },
  },
];

export const HADITH: FajrText[] = [
  {
    id: "dhimmah",
    kind: "hadith",
    ar: "مَن صلَّى الصُّبحَ فهو في ذِمَّةِ اللهِ",
    en: "Whoever prays the dawn prayer is under the protection of Allah.",
    source: { ar: "رواه مسلم", en: "Sahih Muslim" },
  },
  {
    id: "whole-night",
    kind: "hadith",
    ar: "مَن صلَّى العِشاءَ في جماعةٍ فكأنَّما قامَ نِصفَ اللَّيلِ، ومَن صلَّى الصُّبحَ في جماعةٍ فكأنَّما صلَّى اللَّيلَ كُلَّه",
    en: "Whoever prays Isha in congregation, it is as if he stood half the night in prayer; and whoever prays Fajr in congregation, it is as if he prayed the whole night.",
    source: { ar: "رواه مسلم", en: "Sahih Muslim" },
  },
  {
    id: "light",
    kind: "hadith",
    ar: "بَشِّرِ المَشَّائينَ في الظُّلَمِ إلى المساجدِ بالنُّورِ التَّامِّ يومَ القيامةِ",
    en: "Give glad tidings to those who walk to the mosques in the darkness of complete light on the Day of Resurrection.",
    source: { ar: "رواه أبو داود والترمذي", en: "Abu Dawud and al-Tirmidhi" },
  },
  {
    id: "two-rakahs",
    kind: "hadith",
    ar: "رَكْعَتا الفَجْرِ خَيرٌ مِنَ الدُّنيا وما فيها",
    en: "The two rak'ahs before Fajr are better than this world and all it contains.",
    source: { ar: "رواه مسلم", en: "Sahih Muslim" },
  },
  {
    id: "bardayn",
    kind: "hadith",
    ar: "مَن صلَّى البَرْدَيْنِ دَخَلَ الجنَّةَ",
    en: "Whoever prays the two cool prayers (Fajr and Asr) will enter Paradise.",
    source: { ar: "متفق عليه", en: "Bukhari and Muslim" },
  },
  {
    id: "before-sunrise",
    kind: "hadith",
    ar: "لن يَلِجَ النارَ أحدٌ صلَّى قبلَ طُلوعِ الشمسِ وقبلَ غُروبِها",
    en: "No one who prays before the sun rises and before it sets (Fajr and Asr) will enter the Fire.",
    source: { ar: "رواه مسلم", en: "Sahih Muslim" },
  },
  {
    id: "heaviest",
    kind: "hadith",
    ar: "ليس صلاةٌ أثقلَ على المنافقينَ مِن الفجرِ والعِشاءِ، ولو يعلمونَ ما فيهما لأتَوْهما ولو حَبْوًا",
    en: "No prayer is heavier on the hypocrites than Fajr and Isha. If they knew what is in them, they would come to them even if they had to crawl.",
    source: { ar: "متفق عليه", en: "Bukhari and Muslim" },
  },
  {
    id: "shade",
    kind: "hadith",
    ar: "سبعةٌ يُظِلُّهم اللهُ في ظِلِّه يومَ لا ظِلَّ إلا ظِلُّه… ورجلٌ قلبُه مُعلَّقٌ في المساجدِ",
    en: "Seven whom Allah will shade in His shade on the Day when there is no shade but His… and a man whose heart is attached to the mosques.",
    source: { ar: "متفق عليه", en: "Bukhari and Muslim" },
  },
  {
    id: "early-blessing",
    kind: "hadith",
    ar: "اللَّهُمَّ بارِكْ لأُمَّتي في بُكورِها",
    en: "O Allah, bless my nation in its early mornings.",
    source: { ar: "رواه أبو داود والترمذي وابن ماجه", en: "Abu Dawud, al-Tirmidhi and Ibn Majah" },
  },
];

export const SAYINGS: FajrText[] = [
  {
    id: "umar-jamaah",
    kind: "saying",
    ar: "لأنْ أشهدَ صلاةَ الصُّبحِ في جماعةٍ أحبُّ إليَّ مِن أن أقومَ ليلةً",
    en: "That I attend the dawn prayer in congregation is dearer to me than standing the whole night in prayer.",
    source: { ar: "عمر بن الخطاب رضي الله عنه — الموطأ", en: "Umar ibn al-Khattab (may Allah be pleased with him) — al-Muwatta" },
  },
  {
    id: "ibn-masud-meet",
    kind: "saying",
    ar: "مَن سَرَّه أن يلقى اللهَ غدًا مسلمًا فليُحافظْ على هؤلاءِ الصلواتِ حيثُ يُنادى بهنَّ",
    en: "Whoever would be pleased to meet Allah tomorrow as a Muslim, let him guard these prayers where the call is made for them.",
    source: { ar: "عبد الله بن مسعود رضي الله عنه — رواه مسلم", en: "Abdullah ibn Mas'ud (may Allah be pleased with him) — Sahih Muslim" },
  },
  {
    id: "ibn-masud-seen",
    kind: "saying",
    ar: "ولقد رأيتُنا وما يتخلَّفُ عنها إلا منافقٌ معلومُ النِّفاقِ",
    en: "We saw a time when no one stayed away from it (the congregational prayer) except a hypocrite whose hypocrisy was well known.",
    source: { ar: "عبد الله بن مسعود رضي الله عنه — رواه مسلم", en: "Abdullah ibn Mas'ud (may Allah be pleased with him) — Sahih Muslim" },
  },
];

/** Stories of the early Muslims shared by the campaign, with their source. */
export const STORIES: FajrText[] = [];

export const ALL_TEXTS = [...QURAN, ...HADITH, ...SAYINGS, ...STORIES];

/** A stable "text of the day" (changes daily, same for everyone that day). */
export function textOfTheDay(date = new Date()): FajrText {
  const day = Math.floor(date.getTime() / 86_400_000);
  return ALL_TEXTS[day % ALL_TEXTS.length];
}
