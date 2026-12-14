"use client";

import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";
import { Download, ExternalLink, Loader2, ZoomIn, ZoomOut } from "lucide-react";

const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.25;
// Widest a page gets at 100%, so a CV stays readable on large screens.
const MAX_PAGE_WIDTH = 850;
// iOS Safari draws a blank canvas above roughly 16.7 million pixels.
const MAX_CANVAS_PIXELS = 16_000_000;

interface ViewerTheme {
  border: string;
  foreground: string;
  mutedForeground: string;
  secondary: string;
}

function CvPage({
  pdf,
  pageNumber,
  width,
}: {
  pdf: PDFDocumentProxy;
  pageNumber: number;
  width: number;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  // height / width; A4 until the real page is known
  const [ratio, setRatio] = useState(Math.SQRT2);

  useEffect(() => {
    let cancelled = false;
    let task: RenderTask | null = null;

    (async () => {
      const page = await pdf.getPage(pageNumber);
      if (cancelled) return;

      const base = page.getViewport({ scale: 1 });
      const scale = width / base.width;
      const height = base.height * scale;
      const density = Math.min(
        window.devicePixelRatio || 1,
        2,
        Math.sqrt(MAX_CANVAS_PIXELS / (width * height)),
      );
      const viewport = page.getViewport({ scale: scale * density });

      // A fresh canvas per render: the old one stays on screen until the new one
      // is ready, and two renders never share a canvas.
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `CV page ${pageNumber}`);

      task = page.render({ canvas, viewport });
      await task.promise;
      if (cancelled) return;

      setRatio(base.height / base.width);
      hostRef.current?.replaceChildren(canvas);
    })().catch((error) => {
      if (!cancelled) console.error("CV page render failed:", error);
    });

    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [pdf, pageNumber, width]);

  return (
    <div
      ref={hostRef}
      className="mx-auto shrink-0 overflow-hidden rounded-sm bg-white shadow-lg"
      style={{ width, height: width * ratio }}
    />
  );
}

export default function CvViewer({
  url,
  fileName,
  theme,
}: {
  url: string;
  fileName: string;
  theme: ViewerTheme;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [failed, setFailed] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    let cancelled = false;
    let destroy: (() => void) | undefined;
    (async () => {
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      if (cancelled) return;
      pdfjs.GlobalWorkerOptions.workerSrc = "/pdf-worker/pdf.worker.min.mjs";
      const loading = pdfjs.getDocument({ url });
      destroy = () => void loading.destroy();
      const document = await loading.promise;
      if (!cancelled) setPdf(document);
    })().catch((error) => {
      if (cancelled) return;
      console.error("CV load failed:", error);
      setFailed(true);
    });

    return () => {
      cancelled = true;
      destroy?.();
    };
  }, [url]);

  useEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const pageWidth = Math.floor(Math.min(containerWidth, MAX_PAGE_WIDTH) * zoom);

  const download = async () => {
    if (!pdf) return;
    // The download attribute is ignored for files on another host (R2), so the
    // already-loaded bytes are saved through a local blob URL instead.
    const bytes = await pdf.getData();
    const href = URL.createObjectURL(
      new Blob([bytes as BlobPart], { type: "application/pdf" }),
    );
    const link = document.createElement("a");
    link.href = href;
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  };

  const buttonClass =
    "flex h-9 min-w-9 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-medium disabled:opacity-40";
  const buttonStyle = {
    backgroundColor: theme.secondary,
    color: theme.foreground,
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Zoom out"
            disabled={!pdf || zoom <= MIN_ZOOM}
            onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - ZOOM_STEP))}
            className={buttonClass}
            style={buttonStyle}
          >
            <ZoomOut size={15} />
          </button>
          <button
            type="button"
            title="Fit to width"
            disabled={!pdf}
            onClick={() => setZoom(1)}
            className={`${buttonClass} w-14 tabular-nums`}
            style={buttonStyle}
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            aria-label="Zoom in"
            disabled={!pdf || zoom >= MAX_ZOOM}
            onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + ZOOM_STEP))}
            className={buttonClass}
            style={buttonStyle}
          >
            <ZoomIn size={15} />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass}
            style={buttonStyle}
          >
            <ExternalLink size={15} /> Open
          </a>
          <button
            type="button"
            disabled={!pdf}
            onClick={() => void download()}
            className={buttonClass}
            style={buttonStyle}
          >
            <Download size={15} /> Download
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        tabIndex={0}
        aria-label="CV document"
        className="max-h-[75svh] overflow-auto rounded-lg p-2 sm:p-4"
        style={{
          backgroundColor: theme.secondary,
          border: `1px solid ${theme.border}`,
          // keeps the width steady when the scrollbar appears
          scrollbarGutter: "stable",
        }}
      >
        {failed ? (
          <p
            className="py-12 text-center text-sm"
            style={{ color: theme.mutedForeground }}
          >
            The preview could not be loaded. Use “Open” to view the PDF.
          </p>
        ) : !pdf || pageWidth === 0 ? (
          <div
            role="status"
            className="flex items-center justify-center gap-2 py-24 text-sm"
            style={{ color: theme.mutedForeground }}
          >
            <Loader2 size={16} className="animate-spin" /> Loading CV…
          </div>
        ) : (
          // w-max + min-w-full: centred when it fits, fully scrollable when zoomed
          <div className="flex w-max min-w-full flex-col gap-3 sm:gap-4">
            {Array.from({ length: pdf.numPages }, (_, i) => (
              <CvPage key={i} pdf={pdf} pageNumber={i + 1} width={pageWidth} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
