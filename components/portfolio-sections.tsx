"use client";

import { useState } from "react";
import Image from "next/image";
import RunwayShowcase from "@/components/RunwayShowcase";
import Certifications from "@/components/Certifications";
import ContactSection from "@/components/Contact";
import HomeVideoSections, { type HomeVideoSection } from "@/components/HomeVideoSections";
import ImageGallerySystem from "@/components/ImageGallerySystem";
import PixelWarpGallery from "@/components/PixelWarpGallery";
import ProjectCard from "@/components/ProjectCard";
import Testimonials from "@/components/Testimonials";
import type { ShowcaseRingItem } from "@/data/showcase";
import type { Category, Project } from "@/lib/projects";
import type { GalleryFolder, GalleryImage } from "@/lib/gallery";
import type { ShowcaseVideoCard } from "@/lib/showcase";
import type { VideoProject } from "@/lib/video-projects";
import type { Certificate } from "@/lib/certificates";
import type { RunwayLook } from "@/lib/runway";
import type { SiteReview } from "@/lib/reviews";

interface ArchiveGroup {
  label: string;
  slug: string;
  cards: {
    id: string;
    title: string;
    cover: string;
    previewImages?: string[];
    href: string;
  }[];
}

export function PortfolioSections({
  runwayLooks,
  certificates,
  showcaseVideos,
  reviews,
  projectGroups,
  galleryFolders,
  galleryImages,
  videoSections,
  videoProjects,
}: {
  items: ShowcaseRingItem[];
  runwayLooks: RunwayLook[];
  categories: Category[];
  certificates: Certificate[];
  showcaseVideos: ShowcaseVideoCard[];
  reviews: SiteReview[];
  projectGroups: { label: string; slug: string; projects: Project[] }[];
  galleryFolders: GalleryFolder[];
  galleryImages: GalleryImage[];
  videoSections: HomeVideoSection[];
  videoProjects: VideoProject[];
}) {
  const archiveGroups: ArchiveGroup[] = [
    ...projectGroups.map((group) => ({
      label: group.label,
      slug: group.slug,
      cards: group.projects.map((p) => ({
        id: p.id,
        title: p.title,
        cover: p.cover,
        previewImages: p.previewImages,
        href: `/portfolio/${group.slug}/${p.slug}`,
      })),
    })),
    {
      label: "Video",
      slug: "video-projects",
      cards: videoProjects.map((p) => ({
        id: p.id,
        title: p.title,
        cover: p.cover,
        href: `/video/${p.slug}`,
      })),
    },
  ].filter((group) => group.cards.length > 0);

  const [visibleCounts, setVisibleCounts] = useState<Record<string, number>>({});
  const [galleryOpen, setGalleryOpen] = useState(false);

  return (
    <>
      <div id="films">
        <RunwayShowcase looks={runwayLooks} />
        {archiveGroups.length > 0 && (
          <section
            id="archive"
            className="relative bg-[#0c0908] px-6 py-20 md:px-10 md:py-28"
          >
            <div className="mx-auto max-w-7xl">
              <h2 className="mb-16 text-center text-4xl font-light tracking-tight text-[#f3ece4] md:text-6xl">
                The <span className="text-[#e7a08b]">Portfolio Archive</span>
              </h2>
              <div className="space-y-24">
                {archiveGroups.map((group) => {
                  const visible = visibleCounts[group.slug] ?? 12;
                  const shown = group.cards.slice(0, visible);
                  const hasMore = visible < group.cards.length;
                  return (
                    <div key={group.slug}>
                      <div className="mb-10 text-center">
                        <h3 className="text-3xl font-light tracking-tight text-[#f3ece4] md:text-5xl">
                          {group.label}
                        </h3>
                        <p className="mt-3 text-[11px] tracking-[0.28em] text-[#f3ece4]/45 uppercase">
                          {group.cards.length}{" "}
                          {group.cards.length === 1 ? "project" : "projects"}
                        </p>
                      </div>
                      <div className="flex flex-wrap justify-center gap-x-8 gap-y-12 px-2">
                        {shown.map((card) => (
                          <div
                            key={card.id}
                            className="w-full sm:w-[calc(50%-16px)] lg:w-[calc(25%-24px)]"
                          >
                            <ProjectCard
                              title={card.title}
                              cover={card.cover}
                              previewImages={card.previewImages}
                              href={card.href}
                              priority={false}
                            />
                          </div>
                        ))}
                      </div>
                      {hasMore && (
                        <div className="mt-8 flex justify-center">
                          <button
                            type="button"
                            onClick={() =>
                              setVisibleCounts((prev) => ({
                                ...prev,
                                [group.slug]: Math.min(
                                  (prev[group.slug] ?? 12) + 12,
                                  group.cards.length,
                                ),
                              }))
                            }
                            className="inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-2.5 text-sm text-[#f3ece4]/70 transition-colors hover:border-[#e7a08b]/50 hover:text-[#e7a08b]"
                          >
                            View more →
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}
        {showcaseVideos.length > 0 && (
          <PixelWarpGallery
            items={showcaseVideos.map((card) => ({
              label: card.label || undefined,
              video: card.videoUrl,
            }))}
          />
        )}

      </div>
        {galleryImages.length > 0 && (
          <section className="relative py-20 px-6 bg-[#0c0908] border-t border-white/5">
            <div className="max-w-6xl mx-auto">
              <div className="mb-8 text-center">
                <h2 className="font-light text-4xl md:text-6xl tracking-tight text-[#f3ece4]">
                  Gallery
                </h2>
              </div>
              {!galleryOpen ? (
                <div className="relative rounded-3xl border border-white/10 bg-white/5 p-4">
                  <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                    {galleryImages.slice(0, 12).map((img) => (
                      <div
                        key={img.id}
                        className="relative aspect-square rounded-xl overflow-hidden border border-white/10 bg-black/40"
                      >
                        <Image
                          src={img.imageUrl}
                          alt={img.title}
                          fill
                          sizes="(max-width:640px) 33vw, (max-width:1024px) 25vw, 16vw"
                          className="object-cover"
                          loading="lazy"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 rounded-b-3xl bg-gradient-to-t from-[#0c0908] via-[#0c0908]/85 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex justify-center pb-5">
                    <button
                      type="button"
                      onClick={() => setGalleryOpen(true)}
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0c0908]/80 px-6 py-2.5 text-sm text-[#f3ece4]/70 hover:text-[#e7a08b] hover:border-[#e7a08b]/50 transition-colors"
                    >
                      View more →
                    </button>
                  </div>
                </div>
              ) : (
                <ImageGallerySystem folders={galleryFolders} images={galleryImages} />
              )}
            </div>
          </section>
        )}
        <HomeVideoSections sections={videoSections} />
        <Certifications certificates={certificates} />
        <Testimonials reviews={reviews} />
        <ContactSection />
    </>
  );
}
