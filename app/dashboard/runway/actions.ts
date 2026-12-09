"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import {
  createRunwayLook,
  deleteRunwayLook,
  updateRunwayLook,
  type RunwayLookValues,
} from "@/lib/runway";

export type RunwayFormState = {
  error: string | null;
};

const text = (formData: FormData, key: string) =>
  String(formData.get(key) || "").trim();

function readValues(
  formData: FormData,
): { values: RunwayLookValues } | { error: string } {
  const sortOrder = Number.parseInt(text(formData, "sortOrder") || "0", 10);
  const mainImageUrl = text(formData, "mainImageUrl");

  if (!mainImageUrl) {
    return { error: "Please upload the big display image." };
  }

  const piece = (n: number) => ({
    imageUrl: text(formData, `piece${n}Url`),
    name: text(formData, `piece${n}Name`),
    price: text(formData, `piece${n}Price`),
  });
  const pieces: RunwayLookValues["pieces"] = [piece(1), piece(2), piece(3)];

  const missing = pieces.findIndex((p) => !p.imageUrl);
  if (missing !== -1) {
    return { error: `Please upload detail image ${missing + 1}.` };
  }

  return {
    values: {
      title: text(formData, "title"),
      mainImageUrl,
      pieces,
      sortOrder: Number.isNaN(sortOrder) ? 0 : sortOrder,
    },
  };
}

async function signedIn() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return Boolean(user);
}

export async function addRunwayLook(
  _prevState: RunwayFormState,
  formData: FormData,
): Promise<RunwayFormState> {
  if (!(await signedIn())) return { error: "You are not signed in." };

  const parsed = readValues(formData);
  if ("error" in parsed) return { error: parsed.error };

  const { id, error } = await createRunwayLook(parsed.values);
  if (!id) return { error: error ?? "Could not save the look." };

  revalidatePath("/");
  revalidatePath("/dashboard/runway");
  redirect("/dashboard/runway");
}

export async function editRunwayLook(
  _prevState: RunwayFormState,
  formData: FormData,
): Promise<RunwayFormState> {
  if (!(await signedIn())) return { error: "You are not signed in." };

  const lookId = text(formData, "lookId");
  if (!lookId) return { error: "Missing look id." };

  const parsed = readValues(formData);
  if ("error" in parsed) return { error: parsed.error };

  const { ok, error } = await updateRunwayLook(lookId, parsed.values);
  if (!ok) return { error: error ?? "Could not update the look." };

  revalidatePath("/");
  revalidatePath("/dashboard/runway");
  redirect("/dashboard/runway");
}

export async function removeRunwayLook(formData: FormData) {
  if (!(await signedIn())) return;

  const lookId = text(formData, "lookId");
  if (!lookId) return;

  await deleteRunwayLook(lookId);

  revalidatePath("/");
  revalidatePath("/dashboard/runway");
}
