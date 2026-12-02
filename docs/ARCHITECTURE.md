# Rijal Al-Fajr – Somaliland · Architecture & Plan

> Status: **Draft v1 – for review before Phase 1.**
> Covers steps 1–7 of the master prompt: requirements analysis, system architecture, database schema, roles & permissions, design system, i18n, and roadmap.
> Decisions marked **[DEFAULT]** were taken because no answer was given yet — see §9 to change them.

---

## 1. Requirements analysis

### 1.1 What the product is
A community-organisation platform around mosques: discover mosques, voluntarily join a mosque and a neighbourhood group, read Fajr Stories, find events and volunteer. Multi-city, Arabic + English, admin dashboard.

### 1.2 What the product is NOT (hard constraints, enforced in schema)
| Prohibited | How the architecture guarantees it |
|---|---|
| Prayer attendance / check-ins / QR | No table, column or endpoint stores per-person prayer or presence data. `event_interests` stores *interest*, never attendance. |
| Rankings, points, scores | No score/points columns anywhere. Dashboard charts are aggregates of *organisational* data only (mosques, groups, stories, events, volunteers). |
| Forced mosque assignment | `profiles.preferred_mosque_id` is writable **only by the user themself** (RLS). Recommendations are computed on read and never written. |
| Forced location | GPS is used **transiently** in a query and never stored. Profiles store only an optional neighbourhood. Manual city/district/neighbourhood selection always available. |
| Exposing members | Member lists are visible only to the group's coordinators and scoped admins. Public pages show counts at most. |

### 1.3 Ambiguities resolved
- **Two role lists** (§8 and §17 of the prompt) → merged into one set of 8 roles (§4).
- **"Smart grouping"** → implemented as *recommendation* (nearby mosque / nearby group suggestions), never automatic assignment.
- **`group_coordinators` table** → folded into `group_members.role` to avoid duplicate data (prompt §16 rule 10).
- **Event "attendance"** → "I'm interested" only; counts visible in aggregate.

---

## 2. System architecture

```
                 ┌────────────────────────── Vercel ──────────────────────────┐
 Browser ──────► │ Next.js (App Router)                                       │
 (en / ar)       │  • middleware: locale routing (next-intl) + Supabase       │
                 │    session refresh + /admin guard                          │
                 │  • Server Components  → read via Supabase (user JWT, RLS)  │
                 │  • Server Actions     → validated (Zod) mutations          │
                 │  • Route Handlers     → GeoJSON for map, sitemap, OG imgs  │
                 │  • Client Components  → map, forms, realtime, charts       │
                 └───────────────┬────────────────────────────────────────────┘
                                 │ anon key + user JWT (never service role in browser)
                 ┌───────────────▼──────────── Supabase Cloud ────────────────┐
                 │ Postgres 15+ + PostGIS │ Auth │ Storage │ Realtime          │
                 │ RLS on every table · SQL functions (RPC) for spatial logic │
                 │ Triggers: updated_at, audit_logs, notifications fan-out    │
                 └────────────────────────────────────────────────────────────┘
 Basemap tiles: OpenFreeMap (no key) [DEFAULT] — swappable via env (MapTiler / self-hosted PMTiles)
```

### 2.1 Principles
- **One app, no separate backend.** Business logic lives in `src/server/*` (pure TS, called by actions/handlers) and in Postgres functions where it must be enforced for every client (RLS, spatial queries, triggers).
- **RLS is the security boundary.** The server uses the *user's* session client. The service-role key is used only in server-only code for: seeding, and audit/notification triggers that run as `security definer` in SQL (so in practice almost never from Node).
- **Server Components by default**; `"use client"` only for map, forms, realtime, charts, language switcher, dialogs.
- **Bilingual content in `jsonb`** (`{"en": "...", "ar": "..."}`) so a third language (e.g. Somali) needs no migration.

### 2.2 Folder structure
```
rijaal/
├─ src/
│  ├─ app/
│  │  ├─ [locale]/
│  │  │  ├─ (public)/            # layout: Navbar + Footer
│  │  │  │  ├─ page.tsx          # Home
│  │  │  │  ├─ about/  contact/  events/[slug]/  stories/[slug]/
│  │  │  │  ├─ mosques/          # map + list
│  │  │  │  │  └─ [slug]/
│  │  │  │  └─ community/        # groups discovery
│  │  │  │     └─ [slug]/
│  │  │  ├─ (auth)/  sign-in/ sign-up/ reset-password/
│  │  │  ├─ account/             # profile, my mosque, my groups, privacy, delete
│  │  │  └─ admin/               # layout: Sidebar; guarded
│  │  │     ├─ page.tsx          # Overview
│  │  │     ├─ cities/ districts/ neighborhoods/ mosques/ verification/
│  │  │     ├─ groups/ members/ stories/ events/ volunteers/
│  │  │     ├─ announcements/ messages/ media/ users/ roles/
│  │  │     ├─ translations/ activity/ settings/
│  │  ├─ api/
│  │  │  ├─ mosques/geojson/route.ts    # bbox + filters → GeoJSON
│  │  │  └─ og/route.tsx
│  │  ├─ sitemap.ts  robots.ts
│  ├─ components/
│  │  ├─ ui/                     # shadcn primitives (themed)
│  │  ├─ layout/                 # Navbar, Footer, Sidebar, AdminHeader, LanguageSwitcher
│  │  ├─ mosque/  community/  story/  event/  map/  admin/  states/
│  ├─ server/                    # business logic (server-only)
│  │  ├─ auth/  (getUser, requirePermission)
│  │  ├─ mosques/ groups/ stories/ events/ volunteers/ contact/ geo/
│  ├─ lib/
│  │  ├─ supabase/ (server.ts, client.ts, middleware.ts, types.ts ← generated)
│  │  ├─ validation/ (zod schemas shared client+server)
│  │  ├─ i18n/ (routing.ts, request.ts, localized.ts)
│  │  └─ utils.ts
│  ├─ hooks/  (useRealtimeChannel, useGeolocation …)
│  └─ middleware.ts
├─ messages/  en.json  ar.json
├─ supabase/
│  ├─ config.toml
│  ├─ migrations/              # numbered SQL migrations
│  ├─ seed.sql                 # DEV ONLY, clearly fake, marked is_demo
│  └─ tests/                   # pgTAP RLS tests
├─ tests/  (vitest unit, playwright e2e)
├─ docs/   ARCHITECTURE.md  SECURITY.md  ENV.md  TESTING.md  DEPLOYMENT.md
└─ .env.example
```

---

## 3. Database schema

Conventions: `uuid` PKs (`gen_random_uuid()`), `created_at` / `updated_at timestamptz` (trigger-maintained), `deleted_at` for soft delete on content tables, `L10n` = `jsonb` localized text with a check that `en` or `ar` is present, slugs unique per table. Spatial data uses `geography(…, 4326)` with GIST indexes.

### 3.1 Entity relationships
```
countries 1─* cities 1─* districts 1─* neighborhoods
                │            │              │
                └────────────┴──────┬───────┘
                                    ▼
                                 mosques 1─* mosque_images
                                    │   1─* mosque_managers *─1 profiles
                                    │   1─* mosque_verification_requests
                                    │
         community_groups *─1 mosques     community_groups 1─* group_members *─1 profiles
         events *─1 mosques (optional)    events 1─* event_interests *─1 profiles
         fajr_stories *─1 story_categories, 1─* story_images
         volunteer_profiles 1─1 profiles, *─* volunteer_skills, 1─* volunteer_assignments *─1 volunteer_activities
         announcements (scope: platform | city | mosque | group)
         notifications *─1 profiles
         user_roles *─1 profiles (scoped by city/district/mosque/group)
         role_permissions (role → permission) · user_permissions (overrides)
```

### 3.2 Tables

**Access**
| Table | Key columns |
|---|---|
| `profiles` | `id` (= auth.users.id), `full_name`, `display_name`, `avatar_path`, `locale`, `city_id?`, `district_id?`, `neighborhood_id?`, `preferred_mosque_id?`, `phone?` (private), `age_confirmed bool`, `deleted_at` |
| `user_roles` | `user_id`, `role app_role`, `city_id?`, `district_id?`, `mosque_id?`, `group_id?`, unique(user_id, role, scope) |
| `role_permissions` | `role app_role`, `permission text` (e.g. `mosque.create`, `mosque.verify`, `story.publish`) |
| `user_permissions` | `user_id`, `permission`, `granted bool`, scope cols — explicit grants/revokes |

**Geography**
| Table | Key columns |
|---|---|
| `countries` | `code` (ISO), `name L10n` |
| `cities` | `country_id`, `slug`, `name L10n`, `center geography(Point)`, `boundary geography(MultiPolygon)?`, `is_active` |
| `districts` | `city_id`, `slug`, `name L10n`, `boundary?` , `boundary_verified bool` |
| `neighborhoods` | `district_id`, `city_id` (denormalised for RLS speed, enforced by trigger), `slug`, `name L10n`, `boundary?`, `boundary_verified bool` |

**Mosques**
| Table | Key columns |
|---|---|
| `mosques` | `slug`, `name L10n`, `description L10n`, `city_id`, `district_id`, `neighborhood_id`, `location geography(Point) NOT NULL`, `address L10n`, `capacity int?`, `capacity_verified bool`, `imam_name?`, `imam_public bool`, `contact_phone?`, `contact_email?`, `contact_public bool`, `main_image_path?`, `verification_status` (`draft`/`pending`/`verified`/`rejected`), `is_published bool`, `verified_at`, `verified_by`, `deleted_at` |
| `mosque_images` | `mosque_id`, `path`, `alt L10n`, `sort` |
| `mosque_managers` | `mosque_id`, `user_id`, `title?` |
| `mosque_verification_requests` | `mosque_id`, `requested_by`, `status`, `notes`, `reviewed_by`, `reviewed_at` |

Public visibility rule (single SQL view `public_mosques`): `verification_status='verified' AND is_published AND deleted_at IS NULL`; private contact fields nulled unless `*_public`.

**Community**
| Table | Key columns |
|---|---|
| `community_groups` | `slug`, `name L10n`, `description L10n`, `city_id`, `district_id`, `neighborhood_id`, `mosque_id`, `image_path`, `status` (`active`/`archived`), `join_policy` (`open`/`approval`), `deleted_at` |
| `group_members` | `group_id`, `user_id`, `role` (`member`/`coordinator`), `status` (`active`/`pending`), `joined_at`; unique(group_id,user_id) |

**Content**
| Table | Key columns |
|---|---|
| `story_categories` | `slug`, `name L10n`, `sort` |
| `fajr_stories` | `slug`, `title L10n`, `excerpt L10n`, `body L10n` (rich text JSON/MDX), `cover_path`, `category_id`, `city_id?`, `author_id`, `status` (`draft`/`review`/`published`), `published_at`, `is_featured`, `seo jsonb`, `consent_confirmed bool` (editor confirms people shown consented), `deleted_at` |
| `story_images` | `story_id`, `path`, `caption L10n`, `sort` |
| `event_categories` | `slug`, `name L10n` |
| `events` | `slug`, `title L10n`, `description L10n`, `image_path`, `category_id`, `city_id`, `mosque_id?`, `location_text L10n`, `location geography(Point)?`, `starts_at`, `ends_at`, `organizer_name`, `contact jsonb`, `is_published`, `deleted_at` |
| `event_interests` | `event_id`, `user_id`, `created_at` — private; public sees count only via function |
| `announcements` | `scope` (`platform`/`city`/`mosque`/`group`), `scope_id?`, `title L10n`, `body L10n`, `is_published`, `published_at`, `expires_at?` |

**Volunteers**
| Table | Key columns |
|---|---|
| `volunteer_profiles` | `user_id`, `city_id`, `neighborhood_id?`, `availability jsonb`, `interests text[]`, `notes`, `status` |
| `volunteer_skills` | `slug`, `name L10n` + join `volunteer_profile_skills` |
| `volunteer_activities` | `title L10n`, `description L10n`, `city_id`, `mosque_id?`, `starts_at`, `coordinator_id`, `status` |
| `volunteer_assignments` | `activity_id`, `volunteer_id`, `status` (`invited`/`accepted`/`declined`/`done`) |

**Communication & platform**
| Table | Key columns |
|---|---|
| `contact_messages` | `full_name`, `email`, `subject` enum, `message`, `locale`, `status` (`new`/`read`/`archived`), `ip_hash`, `created_at` — insert-only for public, read by admins |
| `notifications` | `user_id`, `type`, `payload jsonb`, `read_at` |
| `media` | `bucket`, `path`, `mime`, `size`, `alt L10n`, `uploaded_by` |
| `translations` | `locale`, `key`, `value` — admin overrides merged over `messages/*.json` |
| `platform_settings` | `key` PK, `value jsonb` (contact info, social links, FAQ) |
| `audit_logs` | `actor_id`, `action`, `table_name`, `record_id`, `diff jsonb`, `created_at` — append-only, trigger-written |
| `rate_limits` | `bucket`, `key_hash`, `window_start`, `count` — for contact form / sign-up throttling |

### 3.3 Key SQL functions (RPC)
| Function | Purpose |
|---|---|
| `nearby_mosques(lat, lng, radius_m, limit)` | `ST_DWithin` + `ST_Distance` on `public_mosques`; returns distance in metres. Coordinates are parameters only — never persisted. |
| `recommend_mosques(lat?, lng?, neighborhood_id?)` | Ranks public mosques: distance (primary), same neighbourhood bonus, capacity headroom if `capacity_verified`. Returns a list; user chooses. |
| `mosques_geojson(bbox, city?, district?, neighborhood?, q?)` | FeatureCollection for the map (clustering client-side). |
| `nearby_groups(lat?, lng?, neighborhood_id?)` | Group suggestions via their mosque's location. |
| `event_interest_count(event_id)` | Aggregate only. |
| `has_permission(perm, city_id?, mosque_id?, group_id?)` | `security definer`, used by RLS and server guards. |
| `admin_overview_stats(city_id?)` | Counts for dashboard cards (scoped). |

### 3.4 Indexes
GIST on every `location` / `boundary`; btree on all FKs, `slug`, `(city_id, verification_status, is_published)`, `(status, published_at desc)` for stories; partial indexes `WHERE deleted_at IS NULL`; trigram index on mosque names for search (`pg_trgm`).

---

## 4. Authentication, roles & permissions

Supabase Auth: email + password and email magic-link [DEFAULT]; phone OTP later if an SMS provider is chosen. Sign-up asks for the minimum: name, email, password, optional city/neighbourhood, and an age/guardian-consent confirmation.

### 4.1 Roles (merged list) and scopes
| Role | Scope | Can |
|---|---|---|
| `super_admin` | platform | Everything; create cities; assign city admins; platform announcements; settings |
| `city_admin` | city | Districts/neighbourhoods, mosques (create, verify, publish), groups, local announcements, assign lower roles within the city |
| `district_coordinator` | district | Propose mosques, manage groups in the district |
| `mosque_manager` | mosque | Edit own mosque info/images, request verification, mosque announcements, events at the mosque |
| `community_coordinator` | group (or mosque) | Manage group info, members, approve join requests, group announcements |
| `content_editor` | platform or city | Stories, events, media |
| `volunteer_coordinator` | city | Volunteer profiles, activities, assignments (only role besides admins that sees volunteer data) |
| `member` | self | Profile, choose mosque, join/leave groups, interest in events, volunteer sign-up, delete account |

Group-level coordinator status lives in `group_members.role` and is mirrored by `has_permission`.

### 4.2 Enforcement layers
1. **Middleware** – `/[locale]/admin/**` requires a session and at least one non-member role.
2. **Server guards** – every Server Action calls `requirePermission('mosque.verify', { cityId })` before doing anything.
3. **RLS** – the final authority; policies call `has_permission(...)`. A city admin physically cannot read another city's restricted rows.
4. **pgTAP tests** – one test file per table proving the boundaries (e.g. city admin of Burco cannot update a Hargeisa mosque; a member cannot read `group_members` of a group they're not in).

### 4.3 Other security controls
Zod validation on client **and** server · storage buckets with per-bucket policies (public read only for published media; uploads limited by MIME/size and role) · rate limiting via `rate_limits` table on contact, sign-up, join requests · honeypot + Cloudflare Turnstile (optional, env-gated) on the contact form · audit triggers on all admin-mutable tables · security headers (CSP, frame-ancestors) in `next.config` · secrets only in env; `SUPABASE_SERVICE_ROLE_KEY` imported only from `server-only` modules.

### 4.4 Privacy
Account self-deletion (soft delete + anonymise, hard delete after 30 days) and data-correction via account page · GPS never stored · member lists not public · stories require editor consent confirmation.

---

## 5. Design system

No screenshot was supplied → system derived from the brand palette and the prompt's guidance **[DEFAULT]**; will be adjusted once the reference is provided.

### 5.1 Tokens (CSS variables, Tailwind v4 `@theme`)
| Token | Value | Use |
|---|---|---|
| `--primary` | `#178A43` | Buttons, active nav, links |
| `--primary-bright` | `#22A04B` | Hover, success |
| `--accent` | `#F28C28` | Small highlights, badges |
| `--mint` | `#E3F4E8` | Soft backgrounds, info cards |
| `--peach` | `#FFEBD6` | Gradient accents |
| `--foreground` | `#13261C` | Text |
| neutrals | derived from `#13261C` at 4 / 8 / 16 / 48 / 64 % | Borders, muted text, surfaces |

Hero gradient: `linear-gradient(135deg, var(--mint) 0%, #fff 55%, var(--peach) 100%)`. Radius: 12 px inputs, 16–20 px cards. Shadows: one soft level (`0 1px 2px` + `0 8px 24px` at 6 % of text colour) and one hover level. Spacing on a 4 px scale; section padding 96 px desktop / 56 px mobile.

### 5.2 Typography
- English: **Plus Jakarta Sans** (headings) + **Inter** (body) [DEFAULT]
- Arabic: **IBM Plex Sans Arabic** (body & UI) + **Noto Kufi Arabic** for display headings [DEFAULT]
- Loaded with `next/font`, switched by `lang`. Arabic body size +1 step and line-height 1.8.

### 5.3 Components
shadcn/ui primitives re-themed (Button, Input, Select, Textarea, Dialog, DropdownMenu, Sheet, Tabs, Badge, Tooltip, Toast) + domain components: `MosqueCard`, `MosqueMap`, `CommunityCard`, `StoryCard`, `EventCard`, `StatisticsCard`, `DataTable` (TanStack Table; cards on mobile), `SearchBar`, `FilterPanel`, `LanguageSwitcher`, `NotificationCenter`, `EmptyState`, `LoadingState`, `ErrorState`. Motion: Framer Motion for fade/slide-in on scroll and dialog transitions only; respects `prefers-reduced-motion`.

---

## 6. Internationalisation

- **next-intl** with locale prefix: `/en/...`, `/ar/...`; `defaultLocale = 'en'`; locale list in one config `src/lib/i18n/routing.ts` → adding `so` = add file + one entry **[DEFAULT: architecture ready for Somali, not shipped]**.
- `<html lang dir>` set in `[locale]/layout.tsx` (`ar` → `rtl`).
- **RTL done with logical utilities only** (`ms-/me-/ps-/pe-/start-/end-`, `text-start`); directional icons get `rtl:-scale-x-100`; lint rule bans `ml-/mr-/pl-/pr-/left-/right-` in components.
- UI strings: `messages/en.json`, `messages/ar.json`, namespaced per page/feature; type-safe keys. Admin "Translation Management" writes overrides into `translations`, merged at request time and cached (revalidated on save).
- Content: `L10n` jsonb; helper `t(field, locale)` falls back to the other language with a visual "translation missing" marker in admin.
- Zod error messages mapped through next-intl.
- Metadata (`generateMetadata`), sitemap `alternates.languages`, and `hreflang` per locale.
- Dates/numbers via `Intl` with locale; Arabic UI uses Western digits by default (configurable).

---

## 7. Realtime & notifications

| Channel | Source | Who subscribes |
|---|---|---|
| `notifications:user_id=eq.{me}` | `notifications` inserts | Signed-in user (bell icon) |
| `announcements` (scoped filter) | published announcements | Public pages of a city/mosque/group |
| `mosques` (admin) | inserts/updates | Admin verification queue |
| `contact_messages` (admin) | inserts | Admin inbox badge |

Hook `useRealtimeChannel` handles subscribe/unsubscribe on unmount, exponential reconnect, and exposes `status` for a small "live / reconnecting" indicator. All via `postgres_changes`, so RLS applies. Notification fan-out (e.g. new group announcement → members) is a Postgres trigger writing `notifications` rows; delivery channels (email/SMS/WhatsApp) are an interface with only `in_app` implemented.

---

## 8. Roadmap

Each phase ends with: type-check + lint clean, tests for that phase passing, manual check in both languages on mobile + desktop.

| Phase | Deliverables | Done when |
|---|---|---|
| **1 Foundation** | Next.js + TS + Tailwind v4 + shadcn; tokens & fonts; next-intl en/ar with RTL; Supabase clients + middleware; layout shells (public navbar/footer, admin sidebar); `.env.example`; CI scripts | Both locales render, switcher keeps the path, RTL correct, Supabase session works locally |
| **2 Database** | Migrations for all §3 tables, enums, PostGIS, functions, triggers, RLS, storage buckets; generated TS types; dev seed (clearly marked demo data); pgTAP RLS tests | `supabase db reset` passes; RLS tests green |
| **3 Public site** | Home (all 10 sections), About, Mosques list, Mosque detail, Community, Stories (list/detail), Events, Contact (form → DB, rate-limited) | Every link and button works against the DB |
| **4 GIS** | MapLibre map with clustering, filters, search, boundaries (when verified), optional geolocation → `nearby_mosques`/`recommend_mosques`, admin location picker | Recommendations correct in tests; works on a phone over slow 3G profile |
| **5 Community** | Sign-up/sign-in, account page, choose mosque, join/leave groups, join approvals, volunteer sign-up | E2E: new user joins a group and selects a mosque in ar & en |
| **6 Administration** | All 20 modules, verification workflow, role assignment, analytics (Recharts), media library, settings, audit log viewer | Scoped admin E2E tests (city admin isolation) |
| **7 Realtime** | Notifications centre, live announcements, live admin queues | Subscriptions clean up; reconnect state visible |
| **8 Production** | Security review, headers, Lighthouse/perf pass, SEO (sitemap, OG, JSON-LD), Vercel + Supabase Cloud deploy, README / ENV / TESTING / DEPLOYMENT docs | Deployed preview passes checklist |

Testing stack: **Vitest** (logic, Zod schemas), **pgTAP** via `supabase test db` (RLS & SQL functions), **Playwright** (E2E in en + ar, mobile + desktop viewports).

Local development: **Supabase CLI + Docker** [DEFAULT], then link to a Supabase Cloud project for deployment.

---

## 9. Open decisions (defaults in use until answered)

| # | Question | Current default |
|---|---|---|
| 1 | Design reference screenshot (Socdaal Admin) | Design from palette + prompt guidance |
| 2 | Somali language | Architecture ready; not shipped in v1 |
| 3 | Source of real mosque/boundary data | Admins enter via map picker; dev seed is fake and flagged `is_demo` |
| 4 | Supabase project | Local CLI + Docker first |
| 5 | Logo & real photography | Text wordmark + neutral illustrations until supplied |
| 6 | Basemap provider | OpenFreeMap (free, no key) |
| 7 | Sign-in methods | Email + password and magic link |
| 8 | Minimum age / guardian consent wording | Checkbox "I am 16+ or have a guardian's consent" |
| 9 | Official contact info, socials | Empty; editable in Platform Settings; contact page hides empty fields |
