import { createClient } from "./supabase/server";
import { getSectionContent, saveSectionContent } from "./hero";

export const LOOKBOOK_MIGRATION =
  "lib/supabase/migrations/020_lookbook_looks.sql";

export const LOOKBOOK_SLOTS = 5;

/* Editable texts of the homepage lookbook section. */
export const LOOKBOOK_TEXT_FIELDS = [
  { key: "heading", label: "Title (first line)", value: "Designed to make" },
  { key: "headingAccent", label: "Title (coloured line)", value: "an entrance." },
  { key: "eyebrow", label: "Small label", value: "The Collection / 2026" },
  {
    key: "description",
    label: "Text",
    value:
      "At Bithi Akter, we craft dresses that move with grace and speak with style. From sculptural eveningwear to modern silhouettes — designed to make every wearer feel effortlessly beautiful.",
    multiline: true,
  },
  { key: "footnote", label: "Bottom left line", value: "Five looks · One point of view" },
  { key: "enquireLabel", label: "Bottom right link text", value: "Enquire about a look" },
] as const;

export type LookbookText = Record<
  (typeof LOOKBOOK_TEXT_FIELDS)[number]["key"],
  string
>;

const DEFAULT_LOOKBOOK_TEXT = Object.fromEntries(
  LOOKBOOK_TEXT_FIELDS.map((field) => [field.key, field.value]),
) as LookbookText;

export const getLookbookText = () =>
  getSectionContent("lookbook", DEFAULT_LOOKBOOK_TEXT);

export const saveLookbookText = (text: LookbookText) =>
  saveSectionContent("lookbook", text);

export interface LookbookLook {
  slot: number;
  /** Image actually shown on the site (uploaded image or bundled default). */
  src: string;
  alt: string;
  /** Uploaded image URL; empty when the slot uses the bundled default. */
  customUrl: string;
}

export const DEFAULT_LOOKS: { src: string; alt: string }[] = [
  {
    src: "/lookbook/01.png",
    alt: "Look 01 — model in a patterned black dress against the studio rails",
  },
  {
    src: "/lookbook/02.png",
    alt: "Look 02 — hand-on-hip pose in the patterned black dress",
  },
  {
    src: "/lookbook/03.png",
    alt: "Look 03 — full-length patterned black dress, centre stage",
  },
  {
    src: "/lookbook/04.png",
    alt: "Look 04 — studio portrait in the patterned black dress",
  },
  {
    src: "/lookbook/05.png",
    alt: "Look 05 — patterned black dress with a stepped pose",
  },
];

function isMissingTable(message: string) {
  return (
    message.includes("does not exist") ||
    message.includes("schema cache") ||
    message.includes("42P01")
  );
}

function friendlyLookbookError(message: string): string {
  if (isMissingTable(message)) {
    return `Lookbook table not found. Run the SQL in ${LOOKBOOK_MIGRATION} in your Supabase project first.`;
  }
  return message;
}

function defaultLooks(): LookbookLook[] {
  return DEFAULT_LOOKS.map((look, index) => ({
    slot: index + 1,
    src: look.src,
    alt: look.alt,
    customUrl: "",
  }));
}

/** Always returns exactly five looks, filling empty slots with the defaults. */
export async function getLookbookLooks(): Promise<LookbookLook[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("lookbook_looks")
    .select("slot, image_url, alt");

  if (error) {
    if (!isMissingTable(error.message)) {
      console.error("getLookbookLooks failed:", error.message);
    }
    return defaultLooks();
  }

  const rows = (data ?? []) as { slot: number; image_url: string; alt: string }[];

  return defaultLooks().map((look) => {
    const row = rows.find((r) => r.slot === look.slot);
    if (!row?.image_url) return look;
    return {
      slot: look.slot,
      src: row.image_url,
      alt: row.alt || `Look 0${look.slot}`,
      customUrl: row.image_url,
    };
  });
}

/**
 * Saves all five slots. A slot with an empty image URL is removed so it
 * falls back to the bundled default image.
 */
export async function saveLookbookLooks(
  slots: { slot: number; imageUrl: string; alt: string }[],
): Promise<{ ok: boolean; error: string | null }> {
  const supabase = await createClient();

  const filled = slots.filter((s) => s.imageUrl);
  const cleared = slots.filter((s) => !s.imageUrl).map((s) => s.slot);

  if (filled.length > 0) {
    const { error } = await supabase.from("lookbook_looks").upsert(
      filled.map((s) => ({
        slot: s.slot,
        image_url: s.imageUrl,
        alt: s.alt,
        updated_at: new Date().toISOString(),
      })),
      { onConflict: "slot" },
    );

    if (error) {
      console.error("saveLookbookLooks upsert failed:", error.message);
      return { ok: false, error: friendlyLookbookError(error.message) };
    }
  }

  if (cleared.length > 0) {
    const { error } = await supabase
      .from("lookbook_looks")
      .delete()
      .in("slot", cleared);

    if (error) {
      console.error("saveLookbookLooks delete failed:", error.message);
      return { ok: false, error: friendlyLookbookError(error.message) };
    }
  }

  return { ok: true, error: null };
}
