"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft, ImagePlus, Loader2 } from "lucide-react";
import {
  addRunwayLook,
  editRunwayLook,
  type RunwayFormState,
} from "@/app/dashboard/runway/actions";
import DirectFileInput from "@/components/dashboard/DirectFileInput";
import type { RunwayLook } from "@/lib/runway";

const fieldClass =
  "w-full rounded-lg border border-cream/10 bg-bg/60 px-3.5 py-2.5 text-sm text-cream placeholder:text-cream/30 outline-none transition-colors focus:border-[#e7a08b]";

const labelClass =
  "mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-cream/45";

export default function RunwayLookForm({ look }: { look?: RunwayLook }) {
  const isEdit = Boolean(look);

  const [state, formAction, isPending] = useActionState<
    RunwayFormState,
    FormData
  >(isEdit ? editRunwayLook : addRunwayLook, { error: null });

  return (
    <div className="mx-auto max-w-2xl">
      <Link
        href="/dashboard/runway"
        className="mb-6 inline-flex items-center gap-2 text-sm text-cream/50 transition-colors hover:text-[#e7a08b]"
      >
        <ArrowLeft size={15} />
        Back to runway
      </Link>

      <h1 className="font-serif text-2xl font-semibold text-cream">
        {isEdit ? "Edit look" : "Add look"}
      </h1>
      <p className="mt-1.5 text-sm text-cream/45">
        One big display image for the runway, plus three detail images for the
        right-hand column.
      </p>

      {state.error && (
        <p className="mt-6 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {state.error}
        </p>
      )}

      <form action={formAction} className="mt-8 space-y-8">
        {isEdit && <input type="hidden" name="lookId" value={look?.id} />}

        <div className="grid gap-6 sm:grid-cols-[1fr_8rem]">
          <div>
            <label className={labelClass} htmlFor="title">
              Look title (optional)
            </label>
            <input
              id="title"
              name="title"
              defaultValue={look?.title ?? ""}
              placeholder="Look 15"
              className={fieldClass}
            />
          </div>
          <div>
            <label className={labelClass} htmlFor="sortOrder">
              Sort order
            </label>
            <input
              id="sortOrder"
              name="sortOrder"
              type="number"
              defaultValue={look?.sortOrder ?? 0}
              className={fieldClass}
            />
          </div>
        </div>

        <section>
          <span className={labelClass}>Big display image</span>
          <DirectFileInput
            urlName="mainImageUrl"
            accept="image/png,image/webp,image/jpeg"
            kind="image"
            folder="runway"
            existingUrl={look?.mainImageUrl ?? ""}
            label="Choose the big image"
            icon={<ImagePlus size={16} />}
            hint={
              <p className="mt-2 text-xs text-cream/30">
                Best as a full-length PNG or WebP with a transparent
                background, so the model stands cleanly on the runway.
              </p>
            }
          />
        </section>

        {[0, 1, 2].map((i) => {
          const n = i + 1;
          const piece = look?.pieces[i];
          return (
            <section
              key={n}
              className="rounded-xl border border-cream/10 bg-card/50 p-5"
            >
              <span className={labelClass}>Detail image {n}</span>
              <DirectFileInput
                urlName={`piece${n}Url`}
                accept="image/png,image/webp,image/jpeg"
                kind="image"
                folder="runway"
                existingUrl={piece?.imageUrl ?? ""}
                label={`Choose detail image ${n}`}
                icon={<ImagePlus size={16} />}
              />
              <div className="mt-4 grid gap-4 sm:grid-cols-[1fr_9rem]">
                <div>
                  <label className={labelClass} htmlFor={`piece${n}Name`}>
                    Name (optional)
                  </label>
                  <input
                    id={`piece${n}Name`}
                    name={`piece${n}Name`}
                    defaultValue={piece?.name ?? ""}
                    placeholder="Feather Jacket"
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label className={labelClass} htmlFor={`piece${n}Price`}>
                    Price (optional)
                  </label>
                  <input
                    id={`piece${n}Price`}
                    name={`piece${n}Price`}
                    defaultValue={piece?.price ?? ""}
                    placeholder="$2,900"
                    className={fieldClass}
                  />
                </div>
              </div>
            </section>
          );
        })}

        <div className="flex items-center gap-3 border-t border-cream/10 pt-6">
          <button
            type="submit"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-full bg-[#e7a08b] px-6 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-[#9cc163] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending && <Loader2 size={15} className="animate-spin" />}
            {isEdit ? "Save changes" : "Add look"}
          </button>

          <Link
            href="/dashboard/runway"
            className="rounded-full border border-cream/10 px-6 py-2.5 text-sm text-cream/60 transition-colors hover:border-cream/25 hover:text-cream"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
