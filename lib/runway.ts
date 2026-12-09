import { createClient } from "./supabase/server";

export const RUNWAY_MIGRATION = "lib/supabase/migrations/019_runway_looks.sql";

export interface RunwayPiece {
  imageUrl: string;
  name: string;
  price: string;
}

export interface RunwayLook {
  id: string;
  title: string;
  mainImageUrl: string;
  pieces: [RunwayPiece, RunwayPiece, RunwayPiece];
  sortOrder: number;
}

export type RunwayLookValues = Omit<RunwayLook, "id">;

interface RunwayLookRow {
  id: string;
  title: string;
  main_image_url: string;
  piece1_url: string;
  piece1_name: string;
  piece1_price: string;
  piece2_url: string;
  piece2_name: string;
  piece2_price: string;
  piece3_url: string;
  piece3_name: string;
  piece3_price: string;
  sort_order: number;
}

const SELECT =
  "id, title, main_image_url, piece1_url, piece1_name, piece1_price, piece2_url, piece2_name, piece2_price, piece3_url, piece3_name, piece3_price, sort_order";

function toLook(row: RunwayLookRow): RunwayLook {
  return {
    id: row.id,
    title: row.title,
    mainImageUrl: row.main_image_url,
    pieces: [
      { imageUrl: row.piece1_url, name: row.piece1_name, price: row.piece1_price },
      { imageUrl: row.piece2_url, name: row.piece2_name, price: row.piece2_price },
      { imageUrl: row.piece3_url, name: row.piece3_name, price: row.piece3_price },
    ],
    sortOrder: row.sort_order,
  };
}

function toRow(values: RunwayLookValues) {
  const [p1, p2, p3] = values.pieces;
  return {
    title: values.title,
    main_image_url: values.mainImageUrl,
    piece1_url: p1.imageUrl,
    piece1_name: p1.name,
    piece1_price: p1.price,
    piece2_url: p2.imageUrl,
    piece2_name: p2.name,
    piece2_price: p2.price,
    piece3_url: p3.imageUrl,
    piece3_name: p3.name,
    piece3_price: p3.price,
    sort_order: values.sortOrder,
  };
}

function isMissingTable(message: string) {
  return (
    message.includes("does not exist") ||
    message.includes("schema cache") ||
    message.includes("42P01")
  );
}

export function friendlyRunwayError(message: string): string {
  if (isMissingTable(message)) {
    return `Runway table not found. Run the SQL in ${RUNWAY_MIGRATION} in your Supabase project first.`;
  }
  return message;
}

export async function getRunwayLooks(): Promise<RunwayLook[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("runway_looks")
    .select(SELECT)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    if (!isMissingTable(error.message)) {
      console.error("getRunwayLooks failed:", error.message);
    }
    return [];
  }

  return ((data ?? []) as unknown as RunwayLookRow[]).map(toLook);
}

export async function getRunwayLook(id: string): Promise<RunwayLook | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("runway_looks")
    .select(SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    console.error("getRunwayLook failed:", error.message);
    return null;
  }

  return data ? toLook(data as unknown as RunwayLookRow) : null;
}

export async function createRunwayLook(
  values: RunwayLookValues,
): Promise<{ id: string | null; error: string | null }> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("runway_looks")
    .insert(toRow(values))
    .select("id")
    .single();

  if (error) {
    console.error("createRunwayLook failed:", error.message);
    return { id: null, error: friendlyRunwayError(error.message) };
  }

  return { id: data.id, error: null };
}

export async function updateRunwayLook(
  id: string,
  values: RunwayLookValues,
): Promise<{ ok: boolean; error: string | null }> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("runway_looks")
    .update(toRow(values))
    .eq("id", id);

  if (error) {
    console.error("updateRunwayLook failed:", error.message);
    return { ok: false, error: friendlyRunwayError(error.message) };
  }

  return { ok: true, error: null };
}

export async function deleteRunwayLook(id: string): Promise<boolean> {
  const supabase = await createClient();

  const { error } = await supabase.from("runway_looks").delete().eq("id", id);

  if (error) {
    console.error("deleteRunwayLook failed:", error.message);
    return false;
  }

  return true;
}
