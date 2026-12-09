import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { getRunwayLooks, RUNWAY_MIGRATION, type RunwayLook } from "@/lib/runway";
import { removeRunwayLook } from "./actions";
import ConfirmSubmit from "@/components/dashboard/ConfirmSubmit";

export default async function RunwayManagementPage() {
  const looks = await getRunwayLooks();

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-cream">
            Runway Showcase
          </h1>
          <p className="mt-1.5 text-sm text-cream/45">
            {looks.length} look{looks.length === 1 ? "" : "s"}. Each look has
            one big display image and three detail images for the right column.
          </p>
        </div>

        <Link
          href="/dashboard/runway/new"
          className="inline-flex items-center gap-2 rounded-full bg-[#e7a08b] px-5 py-2.5 text-sm font-semibold text-bg transition-colors hover:bg-[#9cc163]"
        >
          <Plus size={16} />
          Add look
        </Link>
      </div>

      {looks.length === 0 ? (
        <div className="mt-10 rounded-xl border border-cream/10 bg-card px-5 py-6 text-sm text-cream/50">
          <p>
            No looks yet. Until you add one, the homepage shows the default
            runway.
          </p>
          <p className="mt-3">
            If saving fails, run the SQL in{" "}
            <code className="text-[#e7a08b]">{RUNWAY_MIGRATION}</code> in your
            Supabase project first.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {looks.map((look, index) => (
            <LookCard key={look.id} look={look} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}

function LookCard({ look, index }: { look: RunwayLook; index: number }) {
  return (
    <div className="overflow-hidden rounded-xl border border-cream/10 bg-card">
      <div className="flex gap-1.5 bg-[#eef3f8] p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={look.mainImageUrl}
          alt={look.title || `Look ${index + 1}`}
          className="h-40 w-1/2 object-contain object-bottom"
        />
        <div className="flex w-1/2 flex-col gap-1">
          {look.pieces.map((piece, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={i}
              src={piece.imageUrl}
              alt={piece.name}
              className="h-[3.1rem] w-full rounded bg-white object-contain"
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <div className="min-w-0">
          <p className="truncate text-sm text-cream">
            {look.title || `Look ${index + 1}`}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-cream/35">
            Order {look.sortOrder}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Link
            href={`/dashboard/runway/${look.id}`}
            title="Edit look"
            className="inline-flex items-center rounded-full bg-[#e7a08b] p-1.5 text-bg transition-colors hover:bg-[#9cc163]"
          >
            <Pencil size={13} />
          </Link>
          <form action={removeRunwayLook}>
            <input type="hidden" name="lookId" value={look.id} />
            <ConfirmSubmit
              message={`Delete “${look.title || `Look ${index + 1}`}”? This cannot be undone.`}
              title="Delete look"
              className="inline-flex items-center rounded-full bg-black/60 p-1.5 text-cream/80 transition-colors hover:bg-red-500 hover:text-white"
            >
              <Trash2 size={13} />
            </ConfirmSubmit>
          </form>
        </div>
      </div>
    </div>
  );
}
