/**
 * قصص الفجر — true stories about Fajr and walking to the mosque, from the
 * Sunnah, the Companions and the early Muslims. Shown on /stories, above the
 * stories from our own mosques (those live in the database and need consent).
 *
 * Editorial rules:
 * - `ar` is the narration exactly as in the source: only the chain before the
 *   narrator is left out, ﷺ replaces the written-out salutation, and
 *   punctuation is added. Never retell or embellish it.
 * - `en` is its meaning, not a word-for-word translation.
 * - `lesson` is our own short reflection and is always shown apart from the
 *   narration. It must not add events or rulings the narration doesn't contain.
 * - Have any new entry checked by a qualified person before adding it.
 */

type L10n = { ar: string; en: string };

/** The sections of the page, in display order. */
export const STORY_ERAS = ["prophet", "companions", "followers"] as const;
export type StoryEra = (typeof STORY_ERAS)[number];

export type HeritageStory = {
  /** Public URL: /stories/<slug>. Wins over a database story with the same slug. */
  slug: string;
  era: StoryEra;
  title: L10n;
  excerpt: L10n;
  ar: string;
  en: string;
  lesson: L10n;
  source: L10n;
};

const ALL_HERITAGE_STORIES: HeritageStory[] = [
  // ------------------------------------------------------------ with the Prophet ﷺ
  {
    slug: "the-smile-at-fajr",
    era: "prophet",
    title: { ar: "ابتسامةٌ في صلاة الفجر", en: "A smile at Fajr" },
    excerpt: {
      ar: "كشف النبي ﷺ ستر الحجرة يوم الاثنين، فرأى أصحابه صفوفًا في صلاة الفجر، فتبسّم.",
      en: "One Monday the Prophet ﷺ lifted the curtain, saw his Companions in their rows at Fajr, and smiled.",
    },
    ar: "عن أنس بن مالك: أَنَّ الْمُسْلِمِينَ بَيْنَا هُمْ فِي صَلَاةِ الْفَجْرِ مِنْ يَوْمِ الِاثْنَيْنِ، وَأَبُو بَكْرٍ يُصَلِّي لَهُمْ، لَمْ يَفْجَأْهُمْ إِلَّا رَسُولُ اللَّهِ ﷺ قَدْ كَشَفَ سِتْرَ حُجْرَةِ عَائِشَةَ، فَنَظَرَ إِلَيْهِمْ وَهُمْ فِي صُفُوفِ الصَّلَاةِ، ثُمَّ تَبَسَّمَ يَضْحَكُ، فَنَكَصَ أَبُو بَكْرٍ عَلَى عَقِبَيْهِ لِيَصِلَ الصَّفَّ، وَظَنَّ أَنَّ رَسُولَ اللَّهِ ﷺ يُرِيدُ أَنْ يَخْرُجَ إِلَى الصَّلَاةِ. فَقَالَ أَنَسٌ: وَهَمَّ الْمُسْلِمُونَ أَنْ يَفْتَتِنُوا فِي صَلَاتِهِمْ فَرَحًا بِرَسُولِ اللَّهِ ﷺ، فَأَشَارَ إِلَيْهِمْ بِيَدِهِ رَسُولُ اللَّهِ ﷺ أَنْ أَتِمُّوا صَلَاتَكُمْ، ثُمَّ دَخَلَ الْحُجْرَةَ وَأَرْخَى السِّتْرَ.",
    en: "Anas ibn Malik narrated that while the Muslims were praying Fajr on Monday, with Abu Bakr leading them, they were surprised to see the Messenger of Allah ﷺ: he had drawn back the curtain of Aisha’s room and was looking at them standing in their rows. Then he smiled. Abu Bakr stepped back to join the row, thinking the Messenger of Allah ﷺ meant to come out to the prayer. Anas said: the Muslims were almost drawn away from their prayer out of joy at seeing him. He signalled to them with his hand to complete their prayer, then went back into the room and let the curtain fall.",
    lesson: {
      ar: "جاء في رواية أخرى عند البخاري (٧٥٤) أنه ﷺ توفي من آخر ذلك اليوم. رأى ﷺ أصحابه صفوفًا في صلاة الفجر فتبسّم؛ فليكن لنا مكانٌ في صفّ الفجر.",
      en: "Another narration in al-Bukhari (754) adds that he ﷺ passed away at the end of that same day. He saw his Companions in their rows at Fajr, and he smiled. May we have a place in the Fajr row too.",
    },
    source: { ar: "رواه البخاري (٤٤٤٨)", en: "Sahih al-Bukhari 4448" },
  },
  {
    slug: "the-full-moon",
    era: "prophet",
    title: { ar: "ليلةَ البدر", en: "The night of the full moon" },
    excerpt: {
      ar: "نظر النبي ﷺ إلى القمر ليلة البدر، فبشّر أصحابه بأعظم بشرى، وأوصاهم بصلاتين.",
      en: "The Prophet ﷺ looked at the full moon, gave his Companions wonderful news, and urged them to guard two prayers.",
    },
    ar: "عن جرير، قال: كُنَّا عِنْدَ النَّبِيِّ ﷺ فَنَظَرَ إِلَى الْقَمَرِ لَيْلَةً ـ يَعْنِي الْبَدْرَ ـ فَقَالَ: «إِنَّكُمْ سَتَرَوْنَ رَبَّكُمْ كَمَا تَرَوْنَ هَذَا الْقَمَرَ، لَا تُضَامُّونَ فِي رُؤْيَتِهِ، فَإِنِ اسْتَطَعْتُمْ أَنْ لَا تُغْلَبُوا عَلَى صَلَاةٍ قَبْلَ طُلُوعِ الشَّمْسِ وَقَبْلَ غُرُوبِهَا فَافْعَلُوا». ثُمَّ قَرَأَ: ﴿وَسَبِّحْ بِحَمْدِ رَبِّكَ قَبْلَ طُلُوعِ الشَّمْسِ وَقَبْلَ الْغُرُوبِ﴾.",
    en: "Jarir said: We were with the Prophet ﷺ when he looked at the moon one night, a full moon, and said: “You will see your Lord as you see this moon, and you will have no difficulty in seeing Him. So if you are able not to be overcome and miss a prayer before the sun rises and before it sets, then do so.” Then he recited: “And glorify your Lord with praise before the rising of the sun and before its setting.” (Qaf 50:39)",
    lesson: {
      ar: "ذكر النبي ﷺ رؤية الله تعالى، ثم أوصى بالصلاة قبل طلوع الشمس وقبل غروبها، وهما الفجر والعصر. فإذا ثقل عليك القيام، فتذكّر ليلة البدر.",
      en: "The Prophet ﷺ spoke of seeing Allah, then urged his Companions to guard the prayers before sunrise and before sunset: Fajr and Asr. When getting up feels heavy, remember the night of the full moon.",
    },
    source: { ar: "رواه البخاري (٥٥٤) — والآية من سورة ق: ٣٩", en: "Sahih al-Bukhari 554" },
  },
  {
    slug: "bilals-footsteps",
    era: "prophet",
    title: { ar: "دَفُّ نعلَي بلال", en: "Bilal’s footsteps" },
    excerpt: {
      ar: "عند صلاة الفجر سأل النبي ﷺ بلالًا عن أرجى عملٍ عمله، فقد سمع صوت نعليه في الجنة.",
      en: "At Fajr the Prophet ﷺ asked Bilal about the deed he had most hope in, for he had heard his footsteps in Paradise.",
    },
    ar: "عن أبي هريرة، أَنَّ النَّبِيَّ ﷺ قَالَ لِبِلَالٍ عِنْدَ صَلَاةِ الْفَجْرِ: «يَا بِلَالُ، حَدِّثْنِي بِأَرْجَى عَمَلٍ عَمِلْتَهُ فِي الْإِسْلَامِ، فَإِنِّي سَمِعْتُ دَفَّ نَعْلَيْكَ بَيْنَ يَدَيَّ فِي الْجَنَّةِ». قَالَ: مَا عَمِلْتُ عَمَلًا أَرْجَى عِنْدِي أَنِّي لَمْ أَتَطَهَّرْ طُهُورًا فِي سَاعَةِ لَيْلٍ أَوْ نَهَارٍ إِلَّا صَلَّيْتُ بِذَلِكَ الطُّهُورِ مَا كُتِبَ لِي أَنْ أُصَلِّيَ.",
    en: "Abu Hurayrah narrated that at the time of the Fajr prayer the Prophet ﷺ said to Bilal: “Bilal, tell me of the deed you have done in Islam in which you have most hope, for I heard the sound of your sandals ahead of me in Paradise.” He said: “I have done no deed in which I have more hope than this: whenever I purified myself, at any hour of the night or day, I prayed with that purification whatever was written for me to pray.”",
    lesson: {
      ar: "عملٌ قد يراه الناس يسيرًا، رجاه بلالٌ أكثر من غيره: صلاةٌ بعد كل طهور. فاختر عملًا صالحًا تستطيع المداومة عليه، وابدأ به يومك.",
      en: "It may look like a small deed, yet it was the one Bilal had most hope in: a prayer after every purification. Choose a good deed you can keep up, and begin your day with it.",
    },
    source: { ar: "رواه البخاري (١١٤٩)", en: "Sahih al-Bukhari 1149" },
  },
  {
    slug: "two-callers-before-dawn",
    era: "prophet",
    title: { ar: "مؤذّنان قبل الصباح", en: "Two callers before the morning" },
    excerpt: {
      ar: "بلالٌ يؤذّن بليل، وابن أم مكتوم الأعمى لا ينادي حتى يقال له: أصبحت، أصبحت.",
      en: "Bilal called while it was still night; Ibn Umm Maktum, who was blind, waited until he was told that morning had come.",
    },
    ar: "عن عبد الله بن عمر، أَنَّ رَسُولَ اللَّهِ ﷺ قَالَ: «إِنَّ بِلَالًا يُؤَذِّنُ بِلَيْلٍ، فَكُلُوا وَاشْرَبُوا حَتَّى يُنَادِيَ ابْنُ أُمِّ مَكْتُومٍ». ثُمَّ قَالَ: وَكَانَ رَجُلًا أَعْمَى، لَا يُنَادِي حَتَّى يُقَالَ لَهُ: أَصْبَحْتَ، أَصْبَحْتَ.",
    en: "Abdullah ibn Umar narrated that the Messenger of Allah ﷺ said: “Bilal calls the adhan while it is still night, so eat and drink until Ibn Umm Maktum calls.” The narrator added: he was a blind man who would not call until he was told, “It is morning, it is morning.”",
    lesson: {
      ar: "رجلٌ أعمى كان الناس يعرفون بندائه دخول الصباح، وكان حوله من يخبره بطلوعه. هكذا يُخدم المسجد: كلٌّ بما يستطيع، وبعضنا يعين بعضًا.",
      en: "People knew morning had come from the call of a blind man, and there were others to tell him when it arrived. This is how a mosque is served: each person gives what they can, and people help one another.",
    },
    source: { ar: "رواه البخاري (٦١٧)", en: "Sahih al-Bukhari 617" },
  },
  {
    slug: "the-night-bilal-kept-watch",
    era: "prophet",
    title: { ar: "ليلةَ غلبت بلالًا عيناه", en: "The night sleep overcame Bilal" },
    excerpt: {
      ar: "قال بلال: أنا أوقظكم. ثم غلبته عيناه، فلم يستيقظوا إلا وقد طلع حاجب الشمس.",
      en: "“I will wake you,” said Bilal. Then sleep overcame him, and they woke only as the sun’s edge had risen.",
    },
    ar: "عن أبي قتادة، قال: سِرْنَا مَعَ النَّبِيِّ ﷺ لَيْلَةً، فَقَالَ بَعْضُ الْقَوْمِ: لَوْ عَرَّسْتَ بِنَا يَا رَسُولَ اللَّهِ. قَالَ: «أَخَافُ أَنْ تَنَامُوا عَنِ الصَّلَاةِ». قَالَ بِلَالٌ: أَنَا أُوقِظُكُمْ. فَاضْطَجَعُوا، وَأَسْنَدَ بِلَالٌ ظَهْرَهُ إِلَى رَاحِلَتِهِ، فَغَلَبَتْهُ عَيْنَاهُ فَنَامَ، فَاسْتَيْقَظَ النَّبِيُّ ﷺ وَقَدْ طَلَعَ حَاجِبُ الشَّمْسِ، فَقَالَ: «يَا بِلَالُ، أَيْنَ مَا قُلْتَ؟». قَالَ: مَا أُلْقِيَتْ عَلَيَّ نَوْمَةٌ مِثْلُهَا قَطُّ. قَالَ: «إِنَّ اللَّهَ قَبَضَ أَرْوَاحَكُمْ حِينَ شَاءَ، وَرَدَّهَا عَلَيْكُمْ حِينَ شَاءَ، يَا بِلَالُ، قُمْ فَأَذِّنْ بِالنَّاسِ بِالصَّلَاةِ». فَتَوَضَّأَ، فَلَمَّا ارْتَفَعَتِ الشَّمْسُ وَابْيَاضَّتْ قَامَ فَصَلَّى.",
    en: "Abu Qatadah said: We were travelling with the Prophet ﷺ one night when some of the people said: “Messenger of Allah, would you let us stop and rest?” He said: “I fear you will sleep through the prayer.” Bilal said: “I will wake you.” So they lay down. Bilal leaned his back against his mount, but sleep overcame him. The Prophet ﷺ woke when the edge of the sun had already risen and said: “Bilal, what happened to what you said?” He replied: “I have never been overcome by sleep like this.” He said: “Allah took your souls when He willed and returned them to you when He willed. Bilal, get up and call the people to prayer.” Then he performed wudu, and when the sun had risen and become bright, he stood and prayed.",
    lesson: {
      ar: "خاف النبي ﷺ على أصحابه أن يناموا عن الصلاة قبل أن يناموا، فتكفّل بلالٌ بإيقاظهم، ولما فاتهم وقتها قاموا فصلَّوا. فخذ بالأسباب من الليل: اضبط منبّهك، أو اتفق مع من يوقظك.",
      en: "Before they lay down, the Prophet ﷺ was already concerned that they might sleep through the prayer, and Bilal offered to wake them. When its time had passed, they got up and prayed. So prepare the night before: set an alarm, or ask someone to wake you.",
    },
    source: { ar: "رواه البخاري (٥٩٥)", en: "Sahih al-Bukhari 595" },
  },
  {
    slug: "do-you-hear-the-call",
    era: "prophet",
    title: { ar: "هل تسمع النداء؟", en: "Do you hear the call?" },
    excerpt: {
      ar: "رجلٌ أعمى ليس له قائدٌ يقوده إلى المسجد، فسأله النبي ﷺ سؤالًا واحدًا.",
      en: "A blind man had no one to guide him to the mosque. The Prophet ﷺ asked him one question.",
    },
    ar: "عن أبي هريرة، قال: أَتَى النَّبِيَّ ﷺ رَجُلٌ أَعْمَى، فَقَالَ: يَا رَسُولَ اللَّهِ، إِنَّهُ لَيْسَ لِي قَائِدٌ يَقُودُنِي إِلَى الْمَسْجِدِ. فَسَأَلَ رَسُولَ اللَّهِ ﷺ أَنْ يُرَخِّصَ لَهُ فَيُصَلِّيَ فِي بَيْتِهِ، فَرَخَّصَ لَهُ، فَلَمَّا وَلَّى دَعَاهُ فَقَالَ: «هَلْ تَسْمَعُ النِّدَاءَ بِالصَّلَاةِ؟». فَقَالَ: نَعَمْ. قَالَ: «فَأَجِبْ».",
    en: "Abu Hurayrah said: A blind man came to the Prophet ﷺ and said: “Messenger of Allah, I have no one to guide me to the mosque.” He asked the Messenger of Allah ﷺ for permission to pray at home, and he gave it. When the man turned to leave, he called him back and asked: “Do you hear the call to prayer?” He said: “Yes.” He said: “Then answer it.”",
    lesson: {
      ar: "إذا سمعت النداء فتذكّر هذا السؤال. وإن كان في جوارك كفيفٌ أو كبيرُ سنٍّ يحب المسجد ولا يجد من يقوده، فكن أنت قائده.",
      en: "When you hear the call, remember this question. And if a blind or elderly neighbour would love to go to the mosque but has no one to guide them, be that person.",
    },
    source: { ar: "رواه مسلم (٦٥٣)", en: "Sahih Muslim 653" },
  },
  {
    slug: "sitting-until-sunrise",
    era: "prophet",
    title: { ar: "مجلسٌ حتى تطلع الشمس", en: "Sitting together until sunrise" },
    excerpt: {
      ar: "كان النبي ﷺ لا يقوم من مصلّاه بعد الصبح حتى تطلع الشمس، وأصحابه يتحدثون ويضحكون، ويتبسّم.",
      en: "After the dawn prayer the Prophet ﷺ stayed in his place until sunrise. His Companions would talk and laugh, and he would smile.",
    },
    ar: "عن سماك بن حرب، قال: قُلْتُ لِجَابِرِ بْنِ سَمُرَةَ: أَكُنْتَ تُجَالِسُ رَسُولَ اللَّهِ ﷺ؟ قَالَ: نَعَمْ، كَثِيرًا، كَانَ لَا يَقُومُ مِنْ مُصَلَّاهُ الَّذِي يُصَلِّي فِيهِ الصُّبْحَ أَوِ الْغَدَاةَ حَتَّى تَطْلُعَ الشَّمْسُ، فَإِذَا طَلَعَتِ الشَّمْسُ قَامَ، وَكَانُوا يَتَحَدَّثُونَ، فَيَأْخُذُونَ فِي أَمْرِ الْجَاهِلِيَّةِ، فَيَضْحَكُونَ وَيَتَبَسَّمُ.",
    en: "Simak ibn Harb said: I asked Jabir ibn Samurah: “Did you use to sit with the Messenger of Allah ﷺ?” He said: “Yes, often. He would not rise from the place where he prayed the dawn prayer until the sun had risen, and when it had risen he would get up. They would talk, and speak of matters from the days before Islam, and they would laugh while he smiled.”",
    lesson: {
      ar: "بعد صلاة الصبح كان في المسجد أُنسٌ وحديثٌ وابتسامة. فلا تستعجل الخروج، واجلس مع إخوانك قليلًا؛ فالمسجد عبادةٌ وأخوّة.",
      en: "After the dawn prayer there was company, conversation and smiles. If you can, don’t hurry away: sit a while with the others. A mosque is a place of worship and of brotherhood.",
    },
    source: { ar: "رواه مسلم (٦٧٠)", en: "Sahih Muslim 670" },
  },

  // ------------------------------------------------------------ the Companions
  {
    slug: "umar-asks-about-sulayman",
    era: "companions",
    title: { ar: "عمر يسأل عن سليمان", en: "Umar asks about Sulayman" },
    excerpt: {
      ar: "افتقد عمر بن الخطاب سليمانَ في صلاة الصبح، فسأل عنه أمَّه الشفاء.",
      en: "Umar ibn al-Khattab missed Sulayman at the dawn prayer, so he asked his mother, al-Shifa, about him.",
    },
    ar: "عن أبي بكر بن سليمان بن أبي حثمة، أَنَّ عُمَرَ بْنَ الْخَطَّابِ فَقَدَ سُلَيْمَانَ بْنَ أَبِي حَثْمَةَ فِي صَلَاةِ الصُّبْحِ، وَأَنَّ عُمَرَ بْنَ الْخَطَّابِ غَدَا إِلَى السُّوقِ ـ وَمَسْكَنُ سُلَيْمَانَ بَيْنَ السُّوقِ وَالْمَسْجِدِ النَّبَوِيِّ ـ فَمَرَّ عَلَى الشِّفَاءِ أُمِّ سُلَيْمَانَ، فَقَالَ لَهَا: لَمْ أَرَ سُلَيْمَانَ فِي الصُّبْحِ. فَقَالَتْ: إِنَّهُ بَاتَ يُصَلِّي فَغَلَبَتْهُ عَيْنَاهُ. فَقَالَ عُمَرُ: لَأَنْ أَشْهَدَ صَلَاةَ الصُّبْحِ فِي الْجَمَاعَةِ أَحَبُّ إِلَيَّ مِنْ أَنْ أَقُومَ لَيْلَةً.",
    en: "Abu Bakr ibn Sulayman ibn Abi Hathmah narrated that Umar ibn al-Khattab did not see Sulayman ibn Abi Hathmah at the dawn prayer. That morning Umar went to the market, and Sulayman’s home lay between the market and the Prophet’s Mosque. He passed by al-Shifa, Sulayman’s mother, and said to her: “I did not see Sulayman at the dawn prayer.” She said: “He spent the night praying, and sleep overcame him.” Umar said: “That I attend the dawn prayer in congregation is dearer to me than standing a whole night in prayer.”",
    lesson: {
      ar: "سأل عمر رضي الله عنه عن أخيه ولم ينسه. فإذا غاب عنك جارك فاسأل عنه سؤالَ محبةٍ واطمئنان، لا سؤالَ محاسبة. ولا تُطِل السهر، ولو في خير، إن كان يفوّت عليك الفجر.",
      en: "Umar noticed his brother’s absence and asked after him. When you miss a neighbour, ask out of care, never to call them to account. And don’t stay up so late, even for something good, that you miss Fajr.",
    },
    source: {
      ar: "موطأ الإمام مالك — كتاب صلاة الجماعة، باب ما جاء في العتمة والصبح",
      en: "Muwatta Malik — Book of Congregational Prayer, chapter on Isha and Subh",
    },
  },
  {
    slug: "umars-wounded-prayer",
    era: "companions",
    title: { ar: "صلّى وجرحُه ينزف", en: "He prayed while wounded" },
    excerpt: {
      ar: "طُعن عمر بن الخطاب، فلما أُوقظ لصلاة الصبح قال: نعم.",
      en: "Umar ibn al-Khattab had been stabbed. When he was woken for the dawn prayer, he said: “Yes.”",
    },
    ar: "عن عروة، أَنَّ الْمِسْوَرَ بْنَ مَخْرَمَةَ أَخْبَرَهُ أَنَّهُ دَخَلَ عَلَى عُمَرَ بْنِ الْخَطَّابِ مِنَ اللَّيْلَةِ الَّتِي طُعِنَ فِيهَا، فَأَيْقَظَ عُمَرَ لِصَلَاةِ الصُّبْحِ، فَقَالَ عُمَرُ: نَعَمْ، وَلَا حَظَّ فِي الْإِسْلَامِ لِمَنْ تَرَكَ الصَّلَاةَ. فَصَلَّى عُمَرُ وَجُرْحُهُ يَثْعَبُ دَمًا.",
    en: "Urwah narrated that al-Miswar ibn Makhramah told him that he went in to see Umar ibn al-Khattab on the night he was stabbed, and woke him for the dawn prayer. Umar said: “Yes. There is no share in Islam for one who abandons the prayer.” So Umar prayed while blood flowed from his wound.",
    lesson: {
      ar: "كان في شدة جرحه، فلما أُوقظ للصلاة قال: نعم. فإذا أيقظك أحدٌ لصلاة الفجر، فقل: نعم.",
      en: "He was badly wounded, and when he was woken for prayer his first word was yes. When someone wakes you for Fajr, say yes.",
    },
    source: { ar: "موطأ الإمام مالك — كتاب الطهارة", en: "Muwatta Malik — Book of Purity" },
  },
  {
    slug: "carried-to-the-row",
    era: "companions",
    title: { ar: "يُهادى بين الرجلين", en: "Supported between two men" },
    excerpt: {
      ar: "يصف ابن مسعود زمنًا كان الرجل يؤتى به يُهادى بين الرجلين حتى يقام في الصف.",
      en: "Ibn Mas’ud describes a time when a man would be brought, supported between two others, until he stood in the row.",
    },
    ar: "عن عبد الله بن مسعود، قال: مَنْ سَرَّهُ أَنْ يَلْقَى اللَّهَ غَدًا مُسْلِمًا فَلْيُحَافِظْ عَلَى هَؤُلَاءِ الصَّلَوَاتِ حَيْثُ يُنَادَى بِهِنَّ، فَإِنَّ اللَّهَ شَرَعَ لِنَبِيِّكُمْ ﷺ سُنَنَ الْهُدَى، وَإِنَّهُنَّ مِنْ سُنَنِ الْهُدَى […] وَمَا مِنْ رَجُلٍ يَتَطَهَّرُ فَيُحْسِنُ الطُّهُورَ، ثُمَّ يَعْمِدُ إِلَى مَسْجِدٍ مِنْ هَذِهِ الْمَسَاجِدِ، إِلَّا كَتَبَ اللَّهُ لَهُ بِكُلِّ خَطْوَةٍ يَخْطُوهَا حَسَنَةً، وَيَرْفَعُهُ بِهَا دَرَجَةً، وَيَحُطُّ عَنْهُ بِهَا سَيِّئَةً، وَلَقَدْ رَأَيْتُنَا وَمَا يَتَخَلَّفُ عَنْهَا إِلَّا مُنَافِقٌ مَعْلُومُ النِّفَاقِ، وَلَقَدْ كَانَ الرَّجُلُ يُؤْتَى بِهِ يُهَادَى بَيْنَ الرَّجُلَيْنِ حَتَّى يُقَامَ فِي الصَّفِّ.",
    en: "Abdullah ibn Mas’ud said: “Whoever would be pleased to meet Allah tomorrow as a Muslim, let him guard these prayers wherever the call to them is made. Allah has laid down for your Prophet ﷺ the ways of guidance, and these prayers are among the ways of guidance. […] No man purifies himself well and then sets out for one of these mosques without Allah recording a good deed for every step he takes, raising him a degree and removing a sin by it. We saw a time when no one stayed away from them except a hypocrite whose hypocrisy was well known. A man would be brought, supported between two others, until he was stood in the row.”",
    lesson: {
      ar: "كل خطوةٍ إلى المسجد حسنةٌ ورفعةُ درجةٍ وحطُّ سيئة. وكان مع الضعيف من يعينه على الوصول إلى الصف؛ فابحث اليوم عمّن يحتاج إلى من يوصله.",
      en: "Every step to the mosque records a good deed, raises a person a degree and removes a sin. And those who were weak had others to help them reach the row. Today, look for someone who needs help getting there.",
    },
    source: { ar: "رواه مسلم (٦٥٤)، باختصار في الموضع المشار إليه بـ […]", en: "Sahih Muslim 654, shortened where marked […]" },
  },
  {
    slug: "the-believing-women-at-dawn",
    era: "companions",
    title: { ar: "المؤمنات في غَلَس الفجر", en: "The believing women before daylight" },
    excerpt: {
      ar: "تحكي عائشة عن نساءٍ مؤمناتٍ كنّ يشهدن صلاة الفجر مع رسول الله ﷺ.",
      en: "Aisha tells of the believing women who attended Fajr with the Messenger of Allah ﷺ.",
    },
    ar: "عن عائشة، قالت: كُنَّ نِسَاءُ الْمُؤْمِنَاتِ يَشْهَدْنَ مَعَ رَسُولِ اللَّهِ ﷺ صَلَاةَ الْفَجْرِ مُتَلَفِّعَاتٍ بِمُرُوطِهِنَّ، ثُمَّ يَنْقَلِبْنَ إِلَى بُيُوتِهِنَّ حِينَ يَقْضِينَ الصَّلَاةَ، لَا يَعْرِفُهُنَّ أَحَدٌ مِنَ الْغَلَسِ.",
    en: "Aisha said: “The believing women used to attend the Fajr prayer with the Messenger of Allah ﷺ, wrapped in their cloaks. Then they would return to their homes when they had finished the prayer, and no one would recognise them because of the darkness.”",
    lesson: {
      ar: "كان لنساء المؤمنين نصيبٌ من الفجر مع رسول الله ﷺ. وبيتٌ يتعاون أهله على الفجر، رجالًا ونساءً، بيتٌ يبدأ يومه بالخير.",
      en: "The believing women had their share of Fajr with the Messenger of Allah ﷺ. A home where men and women help one another to wake for Fajr begins its day with goodness.",
    },
    source: { ar: "رواه البخاري (٥٧٨)", en: "Sahih al-Bukhari 578" },
  },

  // ------------------------------------------------------------ those who followed them
  {
    slug: "al-rabi-hears-the-muezzin",
    era: "followers",
    title: { ar: "الربيع بن خُثَيم يسمع المؤذن", en: "Al-Rabi ibn Khuthaym hears the muezzin" },
    excerpt: {
      ar: "قيل له وهو مريض: إنك في عذر. فقال: أجل، ولكني أسمع المؤذن.",
      en: "He was ill, and people told him he was excused. “Yes,” he said, “but I hear the muezzin.”",
    },
    ar: "عن الربيع بن خثيم: أنه كان به مرض، فكان يُهادى بين رجلين إلى الصلاة، فيقال له: يا أبا يزيد، إنك إن شاء الله في عذر، فيقول: أجل، ولكني أسمع المؤذن: حي على الصلاة، حي على الفلاح، فمن سمعها فليأتها ولو حبوًا.",
    en: "Al-Rabi ibn Khuthaym was ill, and he would be brought to the prayer supported between two men. People would say to him: “Abu Yazid, you are, Allah willing, excused.” He would reply: “Yes. But I hear the muezzin: come to prayer, come to success. Whoever hears it, let him come to it, even if he has to crawl.”",
    lesson: {
      ar: "أقرّ الربيع بأنه معذور، ولكن قلبه كان معلّقًا بالنداء. فمن كان مريضًا فلا حرج عليه، ومن كان معافًى فليغتنم عافيته.",
      en: "Al-Rabi agreed that he was excused, but his heart was attached to the call. Those who are ill should feel no blame, and those in good health should make the most of it.",
    },
    source: { ar: "مصنف ابن أبي شيبة (٣٥٣٩ بترقيم عوامة)", en: "Musannaf Ibn Abi Shaybah (3539 in Awwamah’s numbering)" },
  },
];

/** The stories visitors can see. */
export const HERITAGE_STORIES = ALL_HERITAGE_STORIES;

export function getHeritageStory(slug: string): HeritageStory | undefined {
  return HERITAGE_STORIES.find((s) => s.slug === slug);
}

/** Up to `limit` other stories: the ones that follow in the list, wrapping around. */
export function relatedHeritageStories(slug: string, limit = 3): HeritageStory[] {
  const i = HERITAGE_STORIES.findIndex((s) => s.slug === slug);
  return [...HERITAGE_STORIES.slice(i + 1), ...HERITAGE_STORIES.slice(0, Math.max(i, 0))].slice(0, limit);
}
