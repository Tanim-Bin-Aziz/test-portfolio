"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { HERO_KEYS, saveHeroContent, type HeroContent } from "@/lib/hero";
import { saveHomePageVideo } from "@/lib/video";

const text = (formData: FormData, key: string) =>
  String(formData.get(key) || "").trim();

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");
}

function finish(error: string | null): never {
  if (error) redirect(`/dashboard/home?error=${encodeURIComponent(error)}`);

  revalidatePath("/");
  revalidatePath("/dashboard/home");
  redirect("/dashboard/home?saved=1");
}

export async function saveHeroTextAction(formData: FormData) {
  await requireUser();

  const content = Object.fromEntries(
    HERO_KEYS.map((key) => [key, text(formData, key)]),
  ) as HeroContent;

  const { ok, error } = await saveHeroContent(content);
  finish(ok ? null : (error ?? "Could not save the hero text."));
}

export async function saveHeroMediaAction(formData: FormData) {
  await requireUser();

  const videoUrl =
    text(formData, "videoUrl") || text(formData, "currentVideoUrl");
  const coverUrl = text(formData, "coverUrl");

  if (!videoUrl) finish("Upload a video or provide a URL.");

  const { ok, error } = await saveHomePageVideo(
    videoUrl,
    coverUrl || undefined,
  );
  finish(ok ? null : (error ?? "Could not save the video."));
}
