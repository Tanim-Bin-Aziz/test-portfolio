import { createClient } from "./supabase/server";

export const HERO_MIGRATION = "lib/supabase/migrations/021_hero_content.sql";

/* Every editable text in the home page hero. The defaults are the original
   hardcoded copy, and the dashboard form is generated from this list. */
export const HERO_FIELD_GROUPS = [
  {
    title: "Name & headline",
    fields: [
      { key: "firstName", label: "First name", value: "Bithi" },
      { key: "lastName", label: "Last name (italic)", value: "Akter" },
      { key: "role", label: "Profession", value: "Fashion Designer" },
      { key: "location", label: "Location", value: "Dhaka, Bangladesh" },
      { key: "locationShort", label: "Location on phones", value: "Dhaka" },
      {
        key: "description",
        label: "Introduction",
        value:
          "A Dhaka-based designer shaping sculptural silhouettes and hand-finished textiles — collections that move between quiet restraint and a quiet sense of drama.",
        multiline: true,
      },
    ],
  },
  {
    title: "Portrait card",
    fields: [
      { key: "portraitLabel", label: "Label above photo", value: "Portrait" },
      { key: "cardName", label: "Name on photo", value: "Bithi Akter" },
      { key: "cardCaption", label: "Caption on photo", value: "Fashion Designer · Dhaka" },
      { key: "cardYear", label: "Year on photo", value: "2026" },
    ],
  },
  {
    title: "Bottom line & side text",
    fields: [
      { key: "established", label: "Established", value: "Est. 2018" },
      { key: "categories", label: "Categories", value: "Couture · Ready-to-wear" },
      { key: "coordinates", label: "Coordinates (wide screens)", value: "23.8103° N · 90.4125° E" },
      { key: "scrollLabel", label: "Scroll link text", value: "Scroll to explore" },
      { key: "sideText", label: "Vertical side text (wide screens)", value: "Portfolio · MMXXVI" },
    ],
  },
] as const;

export type HeroFieldKey =
  (typeof HERO_FIELD_GROUPS)[number]["fields"][number]["key"];

export type HeroContent = Record<HeroFieldKey, string>;

export const HERO_KEYS: HeroFieldKey[] = HERO_FIELD_GROUPS.flatMap((group) =>
  group.fields.map((field) => field.key),
);

export const DEFAULT_HERO_CONTENT = Object.fromEntries(
  HERO_FIELD_GROUPS.flatMap((group) =>
    group.fields.map((field) => [field.key, field.value]),
  ),
) as HeroContent;

function isMissingTable(message: string) {
  return (
    message.includes("does not exist") ||
    message.includes("schema cache") ||
    message.includes("42P01")
  );
}

/* One hero_content row per page section ("home" = hero, "lookbook"). A field
   saved as empty stays empty; a field never saved uses the default. */
export async function getSectionContent<T extends object>(
  id: string,
  defaults: T,
): Promise<T> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("hero_content")
    .select("content")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    if (!isMissingTable(error.message)) {
      console.error(`getSectionContent(${id}) failed:`, error.message);
    }
    return defaults;
  }

  return { ...defaults, ...((data?.content ?? {}) as Partial<T>) };
}

export async function saveSectionContent(
  id: string,
  content: object,
): Promise<{ ok: boolean; error: string | null }> {
  const supabase = await createClient();

  const { error } = await supabase.from("hero_content").upsert(
    { id, content, updated_at: new Date().toISOString() },
    { onConflict: "id" },
  );

  if (error) {
    console.error(`saveSectionContent(${id}) failed:`, error.message);
    return {
      ok: false,
      error: isMissingTable(error.message)
        ? `Content table not found. Run the SQL in ${HERO_MIGRATION} in your Supabase project first.`
        : error.message,
    };
  }

  return { ok: true, error: null };
}

export const getHeroContent = () =>
  getSectionContent("home", DEFAULT_HERO_CONTENT);

export const saveHeroContent = (content: HeroContent) =>
  saveSectionContent("home", content);
