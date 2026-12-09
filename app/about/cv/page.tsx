import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Download, FileText } from "lucide-react";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import { getActiveCv } from "@/lib/cv";

export default async function AboutCvPage() {
  const cv = await getActiveCv();

  return (
    <>
      <Nav />
      <main className="min-h-screen bg-[#0c0908] px-6 pb-20 pt-32">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/about"
            className="mb-6 inline-flex items-center gap-2 text-sm text-[#f3ece4]/50 transition-colors hover:text-[#e7a08b]"
          >
            <ArrowLeft size={15} />
            Back to about
          </Link>

          {cv && (
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              {cv.title && (
                <h1 className="font-serif text-5xl italic text-[#f3ece4] md:text-6xl">
                  {cv.title}
                </h1>
              )}

              <div className="ml-auto flex items-center gap-2">
                <a
                  href={cv.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#e7a08b] px-4 py-2 text-xs font-semibold text-[#0B0908] transition-colors hover:bg-[#9cc163]"
                >
                  <Download size={13} />
                  Download PDF
                </a>
                <a
                  href={cv.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-white/10 px-4 py-2 text-xs text-[#f3ece4]/60 transition-colors hover:border-white/25 hover:text-[#f3ece4]"
                >
                  Open full size
                  <ArrowUpRight size={12} />
                </a>
              </div>
            </div>
          )}

          {cv ? (
            <div
              className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-2xl"
              style={{ aspectRatio: "210 / 297" }}
            >
              <iframe
                src={`${cv.fileUrl}#pagemode=none&view=Fit`}
                title={cv.title || "CV"}
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>
          ) : (
            <div className="rounded-2xl border border-white/10 bg-white/5 px-6 py-16 text-center">
              <FileText size={44} className="mx-auto text-[#f3ece4]/20" />
              <p className="mt-4 text-[#f3ece4]/70">No CV uploaded yet.</p>
              <p className="mt-2 text-sm text-[#f3ece4]/40">
                Upload a CV PDF from the dashboard and it will show up right
                here.
              </p>
              <Link
                href="/dashboard/about"
                className="mt-6 inline-flex rounded-full border border-[#e7a08b]/40 px-6 py-2.5 text-sm text-[#e7a08b] transition-colors hover:bg-[#e7a08b]/10"
              >
                Go to About Cards
              </Link>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
