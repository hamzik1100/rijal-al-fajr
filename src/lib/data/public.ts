import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { Json } from "@/lib/supabase/database.types";
import { createPublicClient } from "@/lib/supabase/public";

/*
 * Public read model. Everything here runs as the anonymous visitor (RLS applies)
 * and is cached across visitors for a few minutes. Admin changes will invalidate
 * these tags (revalidateTag) once the admin modules are built.
 */

export const PAGE_SIZE = 12;

export type City = { id: string; slug: string; name: Json; isActive: boolean };
export type District = { id: string; slug: string; name: Json; cityId: string };
export type MosqueCard = {
  id: string;
  slug: string;
  name: Json;
  districtName: Json;
  neighborhoodName: Json | null;
  /** Fallback place labels when district/neighbourhood are not set. */
  address: Json | null;
  cityName: Json | null;
  imagePath: string | null;
  /** False for OpenStreetMap mosques the city team has not checked yet. */
  verified: boolean;
  /** "team", or where an imported mosque came from ("openstreetmap", "overture"). */
  source: string;
  /** The imported element: an OSM element ("way/123") or an Overture place ("overture:…"). */
  osmRef: string | null;
};
/** A town that has mosques on the public map, with how many. */
export type MosqueCity = { id: string; slug: string; name: Json; count: number };
export type GroupCard = {
  id: string;
  slug: string;
  name: Json;
  description: Json | null;
  districtName: Json | null;
  mosqueName: Json | null;
  mosqueSlug: string | null;
  joinPolicy: "open" | "approval";
  imagePath: string | null;
};
export type StoryCard = {
  id: string;
  slug: string;
  title: Json;
  excerpt: Json | null;
  coverPath: string | null;
  categoryId: string | null;
  publishedAt: string | null;
  isFeatured: boolean;
};
export type Category = { id: string; slug: string; name: Json };
export type EventCard = {
  id: string;
  slug: string;
  title: Json;
  description: Json | null;
  categoryId: string | null;
  mosqueName: Json | null;
  mosqueSlug: string | null;
  locationText: Json | null;
  startsAt: string;
  endsAt: string | null;
  imagePath: string | null;
};
export type Announcement = { id: string; title: Json; body: Json; publishedAt: string | null };

// ---------------------------------------------------------------- geography

export async function getCities(): Promise<City[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("cities");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("cities").select("id, slug, name, is_active").order("is_active", { ascending: false });
  return (data ?? []).map((c) => ({ id: c.id, slug: c.slug, name: c.name, isActive: c.is_active }));
}

export async function getAllCitiesForExpansion(): Promise<{ slug: string; name: Json; isActive: boolean }[]> {
  // Inactive cities are hidden by RLS; the expansion list is reference data.
  const active = await getCities();
  const planned = [
    { slug: "burco", name: { ar: "برعو", en: "Burco" } },
    { slug: "berbera", name: { ar: "بربرة", en: "Berbera" } },
    { slug: "borama", name: { ar: "بورما", en: "Borama" } },
    { slug: "ceerigaabo", name: { ar: "عيرجابو", en: "Ceerigaabo" } },
    { slug: "las-anod", name: { ar: "لاسعانود", en: "Las Anod" } },
  ];
  const activeSlugs = new Set(active.map((c) => c.slug));
  return [
    ...active.map((c) => ({ slug: c.slug, name: c.name, isActive: true })),
    ...planned.filter((p) => !activeSlugs.has(p.slug)).map((p) => ({ ...p, isActive: false })),
  ];
}

export type MapCity = { id: string; slug: string; name: Json; lat: number | null; lng: number | null };

/** Active cities with their initial map view. */
export async function getMapCities(): Promise<MapCity[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("cities");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.rpc("map_cities");
  return (data ?? []).map((c) => ({ id: c.id, slug: c.slug, name: c.name, lat: c.lat, lng: c.lng }));
}

export async function getDistricts(): Promise<District[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("districts");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("districts").select("id, slug, name, city_id").order("slug");
  return (data ?? []).map((d) => ({ id: d.id, slug: d.slug, name: d.name, cityId: d.city_id }));
}

export async function getVolunteerSkills(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("volunteer-skills");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("volunteer_skills").select("id, slug, name").order("sort");
  return (data ?? []).map((s) => ({ id: s.id, slug: s.slug, name: s.name }));
}

// ---------------------------------------------------------------- mosques

function toMosqueCard(m: {
  id: string | null;
  slug: string | null;
  name: Json | null;
  district_name: Json | null;
  neighborhood_name: Json | null;
  city_name: Json | null;
  address: Json | null;
  main_image_path: string | null;
  is_verified: boolean | null;
  source: string | null;
  source_ref: string | null;
}): MosqueCard {
  return {
    id: m.id ?? "",
    slug: m.slug ?? "",
    name: m.name ?? {},
    districtName: m.district_name ?? {},
    neighborhoodName: m.neighborhood_name,
    address: m.address,
    cityName: m.city_name,
    imagePath: m.main_image_path,
    verified: m.is_verified !== false,
    source: m.source ?? "team",
    osmRef: m.source_ref,
  };
}

const MOSQUE_CARD_COLUMNS = "id, slug, name, district_name, neighborhood_name, city_name, address, main_image_path, is_verified, source, source_ref";

/** URL-friendly town key from its English (or Arabic) name, e.g. "Tog Wajaale" → "tog-wajaale". */
function townSlug(name: Json | null, id: string): string {
  const label = name && typeof name === "object" && !Array.isArray(name) ? String(name.en ?? name.ar ?? "") : "";
  const slug = label
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return slug || id.slice(0, 8);
}

/**
 * Towns with published mosques, busiest first. Read from the public mosque view
 * (visitors can only read active cities from the cities table itself).
 */
export async function getMosqueCities(): Promise<MosqueCity[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("mosques", "cities");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("public_mosques").select("city_id, city_name").limit(5000);
  const byId = new Map<string, MosqueCity>();
  for (const r of data ?? []) {
    if (!r.city_id) continue;
    const c = byId.get(r.city_id);
    if (c) c.count += 1;
    else byId.set(r.city_id, { id: r.city_id, slug: townSlug(r.city_name, r.city_id), name: r.city_name ?? {}, count: 1 });
  }
  return [...byId.values()].sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug));
}

export async function listMosques(opts: { city?: string; district?: string; q?: string; page?: number }): Promise<{ items: MosqueCard[]; total: number }> {
  "use cache";
  cacheLife("minutes");
  cacheTag("mosques");
  const db = createPublicClient();
  if (!db) return { items: [], total: 0 };

  const page = Math.max(1, opts.page ?? 1);
  let query = db.from("public_mosques").select(MOSQUE_CARD_COLUMNS, { count: "exact" });

  if (opts.city) {
    const city = (await getMosqueCities()).find((c) => c.slug === opts.city);
    if (!city) return { items: [], total: 0 };
    query = query.eq("city_id", city.id);
  }
  if (opts.district) {
    const district = (await getDistricts()).find((d) => d.slug === opts.district);
    if (!district) return { items: [], total: 0 };
    query = query.eq("district_id", district.id);
  }
  const q = opts.q?.trim().slice(0, 80);
  if (q && q.length >= 2) {
    // Search both languages of the name; escape PostgREST filter syntax.
    const safe = q.replace(/[%,()*\\]/g, " ");
    query = query.or(`name->>ar.ilike.*${safe}*,name->>en.ilike.*${safe}*`);
  }

  // Verified mosques first, then the rest by name.
  const { data, count } = await query
    .order("is_verified", { ascending: false })
    .order("verified_at", { ascending: false, nullsFirst: false })
    .order("slug")
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  return { items: (data ?? []).map(toMosqueCard), total: count ?? 0 };
}

/** Published mosques by slug, in the order given (unknown or unpublished slugs are skipped). */
export async function getMosquesBySlugs(slugs: string[]): Promise<MosqueCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("mosques");
  const db = createPublicClient();
  if (!db || slugs.length === 0) return [];
  const { data } = await db.from("public_mosques").select(MOSQUE_CARD_COLUMNS).in("slug", slugs);
  const bySlug = new Map((data ?? []).map((m) => [m.slug, toMosqueCard(m)]));
  return slugs.flatMap((s) => bySlug.get(s) ?? []);
}

export async function getLatestMosques(limit = 3): Promise<MosqueCard[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("mosques");
  const db = createPublicClient();
  if (!db) return [];
  // Only mosques the city team has verified: the home page calls them "verified".
  const { data } = await db
    .from("public_mosques")
    .select(MOSQUE_CARD_COLUMNS)
    .eq("is_verified", true)
    .order("verified_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  return (data ?? []).map(toMosqueCard);
}

export type MosqueDetail = MosqueCard & {
  description: Json | null;
  address: Json | null;
  capacity: number | null;
  facilities: Record<string, boolean>;
  imamName: string | null;
  contactPhone: string | null;
  contactEmail: string | null;
  lat: number | null;
  lng: number | null;
  verifiedAt: string | null;
  images: { path: string; alt: Json | null }[];
  groups: GroupCard[];
  events: EventCard[];
  announcements: Announcement[];
};

export async function getMosque(slug: string): Promise<MosqueDetail | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("mosques", `mosque:${slug}`);
  const db = createPublicClient();
  if (!db) return null;

  const { data: m } = await db.from("public_mosques").select("*").eq("slug", slug).maybeSingle();
  if (!m?.id) return null;

  const nowIso = new Date().toISOString();
  const [images, groups, events, announcements] = await Promise.all([
    db.from("mosque_images").select("path, alt").eq("mosque_id", m.id).order("sort"),
    db.from("community_groups").select("id, slug, name, description, join_policy, image_path").eq("mosque_id", m.id).limit(6),
    db
      .from("events")
      .select("id, slug, title, description, category_id, location_text, starts_at, ends_at, image_path")
      .eq("mosque_id", m.id)
      .gte("starts_at", nowIso)
      .order("starts_at")
      .limit(5),
    db
      .from("announcements")
      .select("id, title, body, published_at")
      .eq("scope", "mosque")
      .eq("mosque_id", m.id)
      .order("published_at", { ascending: false })
      .limit(5),
  ]);

  const facilities: Record<string, boolean> = {};
  if (m.facilities && typeof m.facilities === "object" && !Array.isArray(m.facilities)) {
    for (const [k, v] of Object.entries(m.facilities)) facilities[k] = v === true;
  }

  return {
    ...toMosqueCard(m),
    description: m.description,
    address: m.address,
    capacity: m.capacity,
    facilities,
    imamName: m.imam_name,
    contactPhone: m.contact_phone,
    contactEmail: m.contact_email,
    lat: m.lat,
    lng: m.lng,
    verifiedAt: m.verified_at,
    images: (images.data ?? []).map((i) => ({ path: i.path, alt: i.alt })),
    groups: (groups.data ?? []).map((g) => ({
      id: g.id,
      slug: g.slug,
      name: g.name,
      description: g.description,
      districtName: m.district_name,
      mosqueName: m.name,
      mosqueSlug: m.slug,
      joinPolicy: g.join_policy,
      imagePath: g.image_path,
    })),
    events: (events.data ?? []).map((e) => ({
      id: e.id,
      slug: e.slug,
      title: e.title,
      description: e.description,
      categoryId: e.category_id,
      mosqueName: m.name,
      mosqueSlug: m.slug,
      locationText: e.location_text,
      startsAt: e.starts_at,
      endsAt: e.ends_at,
      imagePath: e.image_path,
    })),
    announcements: (announcements.data ?? []).map((a) => ({ id: a.id, title: a.title, body: a.body, publishedAt: a.published_at })),
  };
}

async function mosqueLookup(ids: string[]): Promise<Map<string, { name: Json; slug: string }>> {
  const db = createPublicClient();
  const map = new Map<string, { name: Json; slug: string }>();
  if (!db || ids.length === 0) return map;
  const { data } = await db.from("public_mosques").select("id, slug, name").in("id", ids);
  for (const m of data ?? []) if (m.id && m.slug) map.set(m.id, { name: m.name ?? {}, slug: m.slug });
  return map;
}

// ---------------------------------------------------------------- community groups

export async function listGroups(opts: { district?: string; page?: number; limit?: number }): Promise<{ items: GroupCard[]; total: number }> {
  "use cache";
  cacheLife("minutes");
  cacheTag("groups");
  const db = createPublicClient();
  if (!db) return { items: [], total: 0 };

  const districts = await getDistricts();
  const page = Math.max(1, opts.page ?? 1);
  const size = opts.limit ?? PAGE_SIZE;
  let query = db
    .from("community_groups")
    .select("id, slug, name, description, district_id, mosque_id, join_policy, image_path", { count: "exact" });
  if (opts.district) {
    const d = districts.find((x) => x.slug === opts.district);
    if (!d) return { items: [], total: 0 };
    query = query.eq("district_id", d.id);
  }
  const { data, count } = await query.order("created_at", { ascending: false }).range((page - 1) * size, page * size - 1);
  const mosques = await mosqueLookup([...new Set((data ?? []).map((g) => g.mosque_id).filter((x): x is string => !!x))]);

  return {
    total: count ?? 0,
    items: (data ?? []).map((g) => ({
      id: g.id,
      slug: g.slug,
      name: g.name,
      description: g.description,
      districtName: districts.find((d) => d.id === g.district_id)?.name ?? null,
      mosqueName: g.mosque_id ? (mosques.get(g.mosque_id)?.name ?? null) : null,
      mosqueSlug: g.mosque_id ? (mosques.get(g.mosque_id)?.slug ?? null) : null,
      joinPolicy: g.join_policy,
      imagePath: g.image_path,
    })),
  };
}

export async function getGroup(slug: string): Promise<(GroupCard & { events: EventCard[] }) | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("groups", `group:${slug}`);
  const db = createPublicClient();
  if (!db) return null;
  const { data: g } = await db
    .from("community_groups")
    .select("id, slug, name, description, district_id, mosque_id, join_policy, image_path")
    .eq("slug", slug)
    .maybeSingle();
  if (!g) return null;

  const [districts, mosques] = await Promise.all([getDistricts(), mosqueLookup(g.mosque_id ? [g.mosque_id] : [])]);
  const mosque = g.mosque_id ? mosques.get(g.mosque_id) : undefined;
  const events = g.mosque_id ? (await listEvents({ mosqueId: g.mosque_id, limit: 4 })).items : [];

  return {
    id: g.id,
    slug: g.slug,
    name: g.name,
    description: g.description,
    districtName: districts.find((d) => d.id === g.district_id)?.name ?? null,
    mosqueName: mosque?.name ?? null,
    mosqueSlug: mosque?.slug ?? null,
    joinPolicy: g.join_policy,
    imagePath: g.image_path,
    events,
  };
}

// ---------------------------------------------------------------- stories

export async function getStoryCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("story-categories");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("story_categories").select("id, slug, name").order("sort");
  return data ?? [];
}

const STORY_CARD_COLUMNS = "id, slug, title, excerpt, cover_path, category_id, published_at, is_featured";

type StoryRow = {
  id: string;
  slug: string;
  title: Json;
  excerpt: Json | null;
  cover_path: string | null;
  category_id: string | null;
  published_at: string | null;
  is_featured: boolean;
};

function toStoryCard(s: StoryRow): StoryCard {
  return {
    id: s.id,
    slug: s.slug,
    title: s.title,
    excerpt: s.excerpt,
    coverPath: s.cover_path,
    categoryId: s.category_id,
    publishedAt: s.published_at,
    isFeatured: s.is_featured,
  };
}

export async function listStories(opts: { category?: string; page?: number; limit?: number }): Promise<{ items: StoryCard[]; total: number }> {
  "use cache";
  cacheLife("minutes");
  cacheTag("stories");
  const db = createPublicClient();
  if (!db) return { items: [], total: 0 };
  const size = opts.limit ?? PAGE_SIZE;
  const page = Math.max(1, opts.page ?? 1);
  let query = db.from("fajr_stories").select(STORY_CARD_COLUMNS, { count: "exact" });
  if (opts.category) {
    const cat = (await getStoryCategories()).find((c) => c.slug === opts.category);
    if (!cat) return { items: [], total: 0 };
    query = query.eq("category_id", cat.id);
  }
  const { data, count } = await query
    .order("is_featured", { ascending: false })
    .order("published_at", { ascending: false })
    .range((page - 1) * size, page * size - 1);
  return { items: (data ?? []).map(toStoryCard), total: count ?? 0 };
}

export async function getStory(slug: string): Promise<(StoryCard & { body: Json; coverAlt: Json | null; related: StoryCard[] }) | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("stories", `story:${slug}`);
  const db = createPublicClient();
  if (!db) return null;
  const { data: s } = await db.from("fajr_stories").select(`${STORY_CARD_COLUMNS}, body, cover_alt`).eq("slug", slug).maybeSingle();
  if (!s) return null;
  let relatedQuery = db.from("fajr_stories").select(STORY_CARD_COLUMNS).neq("id", s.id);
  if (s.category_id) relatedQuery = relatedQuery.eq("category_id", s.category_id);
  const { data: related } = await relatedQuery.order("published_at", { ascending: false }).limit(3);
  return { ...toStoryCard(s), body: s.body, coverAlt: s.cover_alt, related: (related ?? []).map(toStoryCard) };
}

// ---------------------------------------------------------------- events

export async function getEventCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("event-categories");
  const db = createPublicClient();
  if (!db) return [];
  const { data } = await db.from("event_categories").select("id, slug, name").order("sort");
  return data ?? [];
}

export async function listEvents(opts: { category?: string; mosqueId?: string; limit?: number }): Promise<{ items: EventCard[] }> {
  "use cache";
  cacheLife("minutes");
  cacheTag("events");
  const db = createPublicClient();
  if (!db) return { items: [] };
  let query = db
    .from("events")
    .select("id, slug, title, description, category_id, mosque_id, location_text, starts_at, ends_at, image_path")
    .gte("starts_at", new Date().toISOString());
  if (opts.category) {
    const cat = (await getEventCategories()).find((c) => c.slug === opts.category);
    if (!cat) return { items: [] };
    query = query.eq("category_id", cat.id);
  }
  if (opts.mosqueId) query = query.eq("mosque_id", opts.mosqueId);
  const { data } = await query.order("starts_at").limit(opts.limit ?? 30);
  const mosques = await mosqueLookup([...new Set((data ?? []).map((e) => e.mosque_id).filter((x): x is string => !!x))]);
  return {
    items: (data ?? []).map((e) => ({
      id: e.id,
      slug: e.slug,
      title: e.title,
      description: e.description,
      categoryId: e.category_id,
      mosqueName: e.mosque_id ? (mosques.get(e.mosque_id)?.name ?? null) : null,
      mosqueSlug: e.mosque_id ? (mosques.get(e.mosque_id)?.slug ?? null) : null,
      locationText: e.location_text,
      startsAt: e.starts_at,
      endsAt: e.ends_at,
      imagePath: e.image_path,
    })),
  };
}

// ---------------------------------------------------------------- settings

export type ContactSettings = {
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  location: Json | null;
};
export type SocialSettings = Partial<Record<"facebook" | "x" | "youtube" | "tiktok", string | null>>;
export type FaqItem = { q: Json; a: Json };

export async function getPublicSettings(): Promise<{ contact: ContactSettings; social: SocialSettings; faq: FaqItem[] }> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  const empty = { contact: { email: null, phone: null, whatsapp: null, location: null }, social: {}, faq: [] };
  const db = createPublicClient();
  if (!db) return empty;
  const { data } = await db.from("platform_settings").select("key, value").in("key", ["contact", "social", "faq"]);
  const byKey = new Map((data ?? []).map((r) => [r.key, r.value]));
  const contact = (byKey.get("contact") ?? {}) as Record<string, Json>;
  const str = (v: Json | undefined) => (typeof v === "string" && v.trim() ? v.trim() : null);
  const faqRaw = byKey.get("faq");
  return {
    contact: { email: str(contact.email), phone: str(contact.phone), whatsapp: str(contact.whatsapp), location: contact.location ?? null },
    social: (byKey.get("social") ?? {}) as SocialSettings,
    faq: Array.isArray(faqRaw) ? (faqRaw as FaqItem[]).filter((f) => f && typeof f === "object" && "q" in f && "a" in f) : [],
  };
}
