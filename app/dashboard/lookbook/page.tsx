import { ImagePlus } from "lucide-react";
import {
  getLookbookLooks,
  getLookbookText,
  LOOKBOOK_MIGRATION,
  LOOKBOOK_TEXT_FIELDS,
} from "@/lib/lookbook";
import { HERO_MIGRATION } from "@/lib/hero";
import DirectFileInput from "@/components/dashboard/DirectFileInput";
import UploadSubmit from "@/components/dashboard/UploadSubmit";
import { saveLookbookAction, saveLookbookTextAction } from "./actions";

const fieldClass =
  "w-full rounded-lg border border-cream/10 bg-bg/60 px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/30 outline-none transition-colors focus:border-[#e7a08b]";

const labelClass =
  "mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-cream/45";

const SLOT_NAMES = ["Far left", "Inner left", "Centre", "Inner right", "Far right"];

export default async function LookbookManagementPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { saved, error } = await searchParams;
  const [looks, content] = await Promise.all([
    getLookbookLooks(),
    getLookbookText(),
  ]);

  return (
    <div className="mx-auto max-w-5xl">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-cream">
          Lookbook
        </h1>
        <p className="mt-1.5 text-sm text-cream/45">
          The title, text and five fanned cards of the homepage lookbook
          section. Clear a text field to hide it. Upload a new image to replace a card, or
          clear its URL to go back to the default image. Portrait (3:4) images
          fit best.
        </p>
        <p className="mt-2 text-xs text-cream/30">
          If saving fails, run the SQL in{" "}
          <code className="text-[#e7a08b]">{LOOKBOOK_MIGRATION}</code> in your
          Supabase project first.
        </p>
      </div>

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

      <form
        action={saveLookbookTextAction}
        className="mt-8 rounded-xl border border-cream/10 bg-card p-5"
      >
        <h2 className="text-sm font-semibold text-cream">Title & text</h2>
        <p className="mt-1 text-xs text-cream/30">
          If saving text fails, run the SQL in{" "}
          <code className="text-[#e7a08b]">{HERO_MIGRATION}</code> first.
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {LOOKBOOK_TEXT_FIELDS.map((field) => (
            <div
              key={field.key}
              className={"multiline" in field ? "sm:col-span-2" : undefined}
            >
              <label className={labelClass} htmlFor={field.key}>
                {field.label}
              </label>
              {"multiline" in field ? (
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
          ))}
        </div>
        <div className="mt-5">
          <UploadSubmit
            idleLabel="Save text"
            pendingLabel="Saving…"
            className="inline-flex items-center gap-2 rounded-full bg-[#e7a08b] px-6 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-[#9cc163]"
          />
        </div>
      </form>

      <form action={saveLookbookAction} className="mt-8 space-y-4">
        {looks.map((look) => (
          <section
            key={look.slot}
            className="flex flex-col gap-5 rounded-xl border border-cream/10 bg-card p-5 sm:flex-row"
          >
            <div className="shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={look.src}
                alt={look.alt}
                className="aspect-[3/4] w-28 rounded-lg border border-cream/10 object-cover"
              />
              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.2em] text-cream/40">
                Look 0{look.slot}
              </p>
              <p className="text-[11px] text-cream/30">
                {SLOT_NAMES[look.slot - 1]}
                {look.customUrl ? "" : " · default"}
              </p>
            </div>

            <div className="min-w-0 flex-1 space-y-4">
              <div>
                <span className={labelClass}>Image</span>
                <DirectFileInput
                  urlName={`look${look.slot}Url`}
                  accept="image/png,image/webp,image/jpeg,image/avif"
                  kind="image"
                  folder="lookbook"
                  existingUrl={look.customUrl}
                  label={`Choose image for look 0${look.slot}`}
                  icon={<ImagePlus size={16} />}
                  placeholder="Empty = default image"
                />
              </div>
              <div>
                <label className={labelClass} htmlFor={`look${look.slot}Alt`}>
                  Description (alt text)
                </label>
                <input
                  id={`look${look.slot}Alt`}
                  name={`look${look.slot}Alt`}
                  defaultValue={look.customUrl ? look.alt : ""}
                  placeholder={`Look 0${look.slot} — describe the outfit`}
                  className={fieldClass}
                />
              </div>
            </div>
          </section>
        ))}

        <div className="border-t border-cream/10 pt-6">
          <UploadSubmit
            idleLabel="Save lookbook"
            pendingLabel="Saving…"
            className="inline-flex items-center gap-2 rounded-full bg-[#e7a08b] px-6 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-[#9cc163]"
          />
        </div>
      </form>
    </div>
  );
}
