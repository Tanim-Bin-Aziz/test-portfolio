"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  LOOKBOOK_SLOTS,
  LOOKBOOK_TEXT_FIELDS,
  saveLookbookLooks,
  saveLookbookText,
  type LookbookText,
} from "@/lib/lookbook";

const text = (formData: FormData, key: string) =>
  String(formData.get(key) || "").trim();

export async function saveLookbookAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const slots = Array.from({ length: LOOKBOOK_SLOTS }, (_, i) => {
    const slot = i + 1;
    return {
      slot,
      imageUrl: text(formData, `look${slot}Url`),
      alt: text(formData, `look${slot}Alt`),
    };
  });

  const { ok, error } = await saveLookbookLooks(slots);

  if (!ok) {
    redirect(
      `/dashboard/lookbook?error=${encodeURIComponent(error ?? "Could not save the lookbook.")}`,
    );
  }

  revalidatePath("/");
  revalidatePath("/dashboard/lookbook");
  redirect("/dashboard/lookbook?saved=1");
}

export async function saveLookbookTextAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const content = Object.fromEntries(
    LOOKBOOK_TEXT_FIELDS.map(({ key }) => [key, text(formData, key)]),
  ) as LookbookText;

  const { ok, error } = await saveLookbookText(content);

  if (!ok) {
    redirect(
      `/dashboard/lookbook?error=${encodeURIComponent(error ?? "Could not save the text.")}`,
    );
  }

  revalidatePath("/");
  revalidatePath("/dashboard/lookbook");
  redirect("/dashboard/lookbook?saved=1");
}
