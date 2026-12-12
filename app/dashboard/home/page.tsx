import { Film, Images } from "lucide-react";
import { getHeroContent, HERO_FIELD_GROUPS, HERO_MIGRATION } from "@/lib/hero";
import { getHomePageHero } from "@/lib/video";
import DirectFileInput from "@/components/dashboard/DirectFileInput";
import UploadSubmit, { UploadProgress } from "@/components/dashboard/UploadSubmit";
import { saveHeroMediaAction, saveHeroTextAction } from "./actions";

const fieldClass =
  "w-full rounded-lg border border-cream/10 bg-bg/60 px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/30 outline-none transition-colors focus:border-[#e7a08b]";

const labelClass =
  "mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-cream/45";

const buttonClass =
  "inline-flex items-center gap-2 rounded-full bg-[#e7a08b] px-6 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-[#9cc163]";

export default async function HomeManagementPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { saved, error } = await searchParams;
  const [content, hero] = await Promise.all([
    getHeroContent(),
    getHomePageHero(),
  ]);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="font-serif text-2xl font-semibold text-cream">
        Home Page
      </h1>
      <p className="mt-1.5 text-sm text-cream/45">
        Everything in the homepage hero section. Clear a text field to hide it
        on the site.
      </p>
      <p className="mt-2 text-xs text-cream/30">
        If saving text fails, run the SQL in{" "}
        <code className="text-[#e7a08b]">{HERO_MIGRATION}</code> in your
        Supabase project first.
      </p>

      {saved && (
        <p className="mt-6 rounded-lg border border-[#e7a08b]/30 bg-[#e7a08b]/10 px-3 py-2 text-sm text-[#e7a08b]">
          Saved. The change is live.
        </p>
      )}

      {error && (
        <p className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
          {error}
        </p>
      )}

      <form action={saveHeroTextAction} className="mt-8 space-y-4">
        {HERO_FIELD_GROUPS.map((group) => (
          <section
            key={group.title}
            className="rounded-xl border border-cream/10 bg-card p-5"
          >
            <h2 className="text-sm font-semibold text-cream">{group.title}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {group.fields.map((field) => {
                const multiline = "multiline" in field;
                return (
                  <div
                    key={field.key}
                    className={multiline ? "sm:col-span-2" : undefined}
                  >
                    <label className={labelClass} htmlFor={field.key}>
                      {field.label}
                    </label>
                    {multiline ? (
                      <textarea
                        id={field.key}
                        name={field.key}
                        rows={4}
                        defaultValue={content[field.key]}
                        className={fieldClass}
                      />
                    ) : (
                      <input
                        id={field.key}
                        name={field.key}
                        defaultValue={content[field.key]}
                        className={fieldClass}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        <UploadSubmit
          idleLabel="Save text"
          pendingLabel="Saving…"
          className={buttonClass}
        />
      </form>

      <form
        action={saveHeroMediaAction}
        className="mt-10 space-y-6 rounded-xl border border-cream/10 bg-card p-5"
      >
        <input type="hidden" name="currentVideoUrl" value={hero.videoUrl} />
        <h2 className="text-sm font-semibold text-cream">
          Background video & portrait
        </h2>

        <div className="flex items-center gap-4">
          <video
            src={hero.videoUrl}
            preload="metadata"
            muted
            className="h-20 w-32 shrink-0 rounded-lg border border-cream/10 object-cover"
          />
          <span className="text-xs text-cream/40">
            Current homepage video. Upload a file to replace it.
          </span>
        </div>

        <div>
          <span className={labelClass}>
            New video (leave empty to keep current)
          </span>
          <DirectFileInput
            urlName="videoUrl"
            accept="video/*"
            kind="video"
            folder="page-videos"
            label="Choose video file"
            icon={<Film size={16} />}
            placeholder="https://.../video.mp4"
          />
        </div>

        <div className="flex items-center gap-4 border-t border-cream/10 pt-6">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={hero.portraitUrl}
            alt="Current hero portrait"
            className="h-24 w-20 shrink-0 rounded-lg border border-cream/10 object-cover"
          />
          <span className="text-xs text-cream/40">
            Current portrait (the photo card on the right side of the hero).
          </span>
        </div>

        <div>
          <span className={labelClass}>
            New portrait image (leave empty to keep current)
          </span>
          <DirectFileInput
            urlName="coverUrl"
            accept="image/*"
            kind="cover"
            folder="page-videos"
            label="Choose portrait image"
            icon={<Images size={16} />}
          />
        </div>

        <UploadProgress label="Saving…" />

        <div className="border-t border-cream/10 pt-5">
          <UploadSubmit
            idleLabel="Save video & portrait"
            pendingLabel="Saving…"
            className={buttonClass}
          />
        </div>
      </form>
    </div>
  );
}
