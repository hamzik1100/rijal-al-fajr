<div align="center">

<a href="https://rijalalfajr.online"><img src="docs/images/banner.webp" alt="رجال الفجر · Rijal Al-Fajr · rijalalfajr.online" width="100%"></a>

# رجال الفجر · Rijal Al-Fajr

<p dir="rtl"><b>معاً للفجر، وبالمحبة نبني مجتمعاً أقوى</b></p>
<p dir="ltr"><i>Together for Fajr. Stronger through community.</i></p>

<h2>🌐 <a href="https://rijalalfajr.online">rijalalfajr.online</a></h2>

<p>Made by <b>Hamze</b> · <a href="https://github.com/hamzik1100">@hamzik1100</a></p>

[![Website](https://img.shields.io/badge/website-rijalalfajr.online-178A43?style=for-the-badge&logo=googlechrome&logoColor=white)](https://rijalalfajr.online)

[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React 19](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Supabase](https://img.shields.io/badge/Supabase-Postgres_%2B_RLS-3FCF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Arabic + English](https://img.shields.io/badge/Arabic_%2B_English-RTL-F28C28)](https://rijalalfajr.online)
[![License: MIT](https://img.shields.io/badge/license-MIT-178A43)](LICENSE)

[**🌐 Website**](https://rijalalfajr.online) · [Features](#-features) · [Screenshots](#-screenshots) · [Tech stack](#-tech-stack) · [Getting started](#-getting-started) · [License](#-license)

</div>

---

<div dir="rtl">

## 🌅 عن المنصّة

**رجال الفجر** منصّةٌ مجتمعية في صوماليلاند تجمع الجيران حول مساجدهم وصلاة الفجر. يجد الزائر المساجد الموثّقة القريبة منه على الخريطة، ويتعرّف على حملة الفجر وموعدها، ويقرأ آيات وأحاديث في فضل صلاة الفجر، وقصصًا من السنّة النبوية وسِيَر الصحابة والتابعين، لكلّ منها مصدرها.

المنصّة بالعربية والإنجليزية، ولا تتتبّع صلاة أحدٍ ولا حضوره أبدًا.

</div>

## 🌅 About

**Rijal Al-Fajr** ("Men of Fajr") is a community platform in Somaliland that brings neighbours together around their mosques and the dawn prayer. Visitors can find verified mosques near them on a map, learn about the Fajr campaign and its date, read Qur'an verses and hadith on the virtues of Fajr, and read stories from the Sunnah and the lives of the Companions and the early Muslims, each with its source.

The site is in Arabic (the default, right to left) and English.

> [!IMPORTANT]
> **This platform never tracks, scores or ranks anyone's prayer.** There is no attendance, no check-in and no leaderboard, and sharing your location is always optional and never stored. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## ✨ Features

| | Feature | What it does |
|---|---|---|
| 🕌 | **Mosque finder** | Mosques across Somaliland on an interactive map, with search, town and district filters, directions and an optional "use my location". Verified mosques are marked apart from those still waiting to be checked. |
| 📣 | **Fajr campaign** | The campaign date with a countdown, opening time, the expected Fajr time, a WhatsApp group, an add-to-calendar file and posters. |
| 📖 | **Virtues of Fajr** | Qur'an verses, hadith and sayings of the Companions about Fajr, each with its reference. |
| 🌙 | **Fajr Stories** | Stories from the Sunnah, the Companions and the early Muslims, with the narration, its source and a short lesson kept clearly apart. |
| ⏰ | **Fajr time** | Tomorrow's approximate Fajr time for the city, calculated on the page. |
| 🌐 | **Two languages** | Arabic (RTL) and English throughout, with one tap to switch. |
| 📱 | **Phone first** | Designed for small phones, with calm animations that respect "reduce motion". |
| 🔐 | **Admin area** | Invite-only dashboard. Row-level security in the database decides what each role can see and change. |

## 📸 Screenshots

<div align="center">

**Home (Arabic)**

<a href="https://rijalalfajr.online/ar"><img src="docs/images/home-ar.webp" alt="Rijal Al-Fajr home page in Arabic" width="100%"></a>

</div>

| 🕌 Mosque map | 🕌 Mosque list |
|:---:|:---:|
| [<img src="docs/images/mosques-map.webp" alt="Map of the mosques in Hargeisa">](https://rijalalfajr.online/ar/mosques) | [<img src="docs/images/mosques-en.webp" alt="Mosque cards, with photos or the glowing Rijal Al-Fajr cover">](https://rijalalfajr.online/en/mosques) |
| 📣 **Fajr campaign** | 📖 **Virtues of Fajr** |
| [<img src="docs/images/campaign.webp" alt="Fajr campaign page with the countdown">](https://rijalalfajr.online/ar/campaign) | [<img src="docs/images/fajr.webp" alt="Virtues of Fajr page">](https://rijalalfajr.online/ar/fajr) |
| 🌙 **Fajr Stories** | 🌙 **A story, in English** |
| [<img src="docs/images/stories.webp" alt="Fajr Stories page">](https://rijalalfajr.online/ar/stories) | [<img src="docs/images/story-en.webp" alt="The story A smile at Fajr, with its narration">](https://rijalalfajr.online/en/stories/the-smile-at-fajr) |

<div align="center">

**English**

<a href="https://rijalalfajr.online/en"><img src="docs/images/home-en.webp" alt="Rijal Al-Fajr home page in English" width="100%"></a>

**📱 On a phone**

<img src="docs/images/mobile-home.webp" width="30%" alt="Home page on a phone">&nbsp;
<img src="docs/images/mobile-stories.webp" width="30%" alt="Fajr Stories on a phone">&nbsp;
<img src="docs/images/mobile-mosque.webp" width="30%" alt="A mosque page on a phone, with the glowing Rijal Al-Fajr cover">

</div>

## 🧱 Tech stack

| Layer | Tools |
|---|---|
| App | Next.js 16 (App Router, Cache Components, `proxy.ts`), React 19, TypeScript |
| Design | Tailwind CSS 4, lucide-react icons, CSS-only motion, IBM Plex Sans Arabic, Noto Naskh Arabic and Plus Jakarta Sans fonts |
| Languages | next-intl, Arabic (default, RTL) and English |
| Data | Supabase: Postgres + PostGIS, Auth, row-level security, Storage |
| Maps | MapLibre GL with OpenFreeMap tiles and OpenStreetMap data |
| Forms | React Hook Form + Zod |
| Prayer times | adhan |
| Hosting | Vercel |

## 🚀 Getting started

> [!NOTE]
> The code is open source under the [MIT License](LICENSE). Campaign posters, mosque photos and other third-party material are not covered by it; see [License](#-license).

```bash
npm install
cp .env.example .env.local   # then fill in your Supabase URL and publishable key
npm run dev
```

Open http://localhost:3010. It redirects to `/ar` (Arabic is the default). Switch to `/en` with the language button.

Without Supabase values the public site still runs; `/ar/admin` redirects to the sign-in page, which shows a "Supabase is not configured" notice.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Type-check |

### Troubleshooting

- **`next build` crashes in the `@tailwindcss/turbopack` loader (exit code `0xc0000409`).** The dev server and the build share `.next/`. Stop `npm run dev`, delete `.next/`, and build again.
- **`next build` worker exits with code `3221226505` while generating pages.** The machine is short of memory for the parallel render workers. Build with fewer workers: `NEXT_BUILD_CPUS=2 npm run build`.

<details>
<summary><b>🗂️ Project layout</b></summary>

```
messages/            ar.json (default), en.json: all interface text
src/proxy.ts         locale routing + Supabase session refresh + optimistic /admin guard
src/i18n/            routing (locales, RTL), request config, locale-aware navigation
src/lib/content/     Fajr texts, Fajr Stories and campaign content, with sources
src/lib/supabase/    server / browser clients (publishable key + user JWT; RLS applies)
src/app/[locale]/
  (site)/            public website (header + footer)
  admin/login/       admin sign-in (invite-only accounts)
  admin/(panel)/     admin dashboard shell, session checked server-side
src/components/      site/, admin/, map/, ui/ and shared pieces
supabase/            migrations, data scripts and RLS smoke tests
docs/                architecture, plan and README images
```

</details>

<details>
<summary><b>🗄️ Database (Supabase CLI)</b></summary>

Schema changes are SQL migrations in `supabase/migrations/`.

| Command | What it does |
|---|---|
| `npm run db:push` | Apply new migrations to the linked project (asks for confirmation) |
| `npm run db:test` | Run the RLS smoke tests in a transaction that is always rolled back |
| `npm run db:types` | Regenerate `src/lib/supabase/database.types.ts` after a schema change |

Key rules built into the database:

- Every table has row-level security. Roles (`user_roles`) are scoped to a city, district, mosque or group; `private.has_permission()` checks them.
- The public reads mosques only through `public_mosques` (verified + published, private contacts hidden).
- Only verifiers can verify or publish a mosque; moving a verified mosque sends it back to review.
- Members alone choose their mosque and join or leave groups; group member lists are private.
- `audit_logs` is append-only. No table stores prayer or attendance data.

**First super admin**

1. In the Supabase dashboard → Authentication → Users, invite your own email.
2. Grant the role (replace the email):

```bash
supabase db query --remote "insert into public.user_roles (user_id, role) select id, 'super_admin' from auth.users where email = 'you@example.com'"
```

</details>

## 🙏 Credits

- Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, tiles by [OpenFreeMap](https://openfreemap.org) and [OpenMapTiles](https://openmaptiles.org).
- Many mosque names and locations come from OpenStreetMap (ODbL) and [Overture Maps](https://overturemaps.org) (data from Meta, CDLA Permissive 2.0). The site marks them “not verified yet” until the city team checks them.
- Campaign posters and mosque photos belong to the campaign organisers, the mosques and the people who took them.
- Fonts from Google Fonts, icons from [Lucide](https://lucide.dev), and the open-source packages listed in `package.json`, each under its own licence.

## 📄 License

**[MIT](LICENSE) © 2026 Hamze ([@hamzik1100](https://github.com/hamzik1100))**

Rijal Al-Fajr was made by Hamze. The code is open source: you may use, change and share it, as long as you keep the copyright notice and the licence text in [LICENSE](LICENSE).

The MIT License covers the code, the interface and the original artwork made for this project. It does **not** cover third-party material, which keeps its owners' rights: campaign posters, mosque photos, the names and logos of mosques and organisations, map data, fonts, icons and software packages. Verses of the Qur'an, hadith and other classical narrations belong to no one.

<div dir="rtl">

**رخصة [MIT](LICENSE) © 2026 Hamze.** صنع منصّةَ رجال الفجر Hamze، وشيفرتها مفتوحة المصدر: يجوز استخدامها وتعديلها ونشرها بشرط الإبقاء على إشعار حقوق النشر ونصّ الرخصة. ولا تشمل الرخصةُ ملصقاتِ الحملة وصورَ المساجد وأسماءَ الجهات وشعاراتِها وبياناتِ الخرائط والخطوطَ والأيقونات والحزمَ البرمجية، فحقوقها لأصحابها.

</div>

<div align="center">

---

<a href="https://rijalalfajr.online"><b>rijalalfajr.online</b></a><br>
<sub>رجال الفجر · Rijal Al-Fajr · Somaliland</sub>

</div>
