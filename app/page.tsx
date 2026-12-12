import { Hero } from "@/components/hero";
import { Lookbook } from "@/components/lookbook";
import { PortfolioSections } from "@/components/portfolio-sections";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getShowcaseItems, getShowcaseVideoCards } from "@/lib/showcase";
import { getRunwayLooks } from "@/lib/runway";
import { getLookbookLooks, getLookbookText } from "@/lib/lookbook";
import { getHeroContent } from "@/lib/hero";
import { getCertificates } from "@/lib/certificates";
import {
  getAdditionalWorkVideos,
  getHomePageHero,
  getPageVideos,
} from "@/lib/video";
import { getClo3dGallery } from "@/lib/clo3d";
import { getHomeReviews } from "@/lib/reviews";
import { getCategories, getProjectsByCategory } from "@/lib/projects";
import { getGalleryFolders, getGalleryImages } from "@/lib/gallery";
import { getAllVideoProjectVideos, getVideoProjects } from "@/lib/video-projects";
import type { HomeVideoSection } from "@/components/HomeVideoSections";
import type { VideoCardItem } from "@/components/HomeVideoMerge";

const COLLECTION_SLUGS = [
  "final-collection",
  "drapping-final-dress",
  "studio-collection",
];

export default async function Home() {
  const [items, certificates, showcaseVideos, reviews, academicProjects, professionalProjects, additionalProjects, galleryFolders, galleryImages, pageVideos, clo3dGallery, additionalWorkVideos, videoProjectVideos, runwayLooks, categories, hero, videoProjects, lookbookLooks, heroContent, lookbookText] =
    await Promise.all([
      getShowcaseItems(),
      getCertificates(),
      getShowcaseVideoCards(),
      getHomeReviews(),
      getProjectsByCategory("academic-hons"),
      getProjectsByCategory("professional"),
      getProjectsByCategory("additional-work"),
      getGalleryFolders(),
      getGalleryImages(),
      getPageVideos(),
      getClo3dGallery(),
      getAdditionalWorkVideos(),
      getAllVideoProjectVideos(),
      getRunwayLooks(),
      getCategories(),
      getHomePageHero(),
      getVideoProjects(),
      getLookbookLooks(),
      getHeroContent(),
      getLookbookText(),
    ]);

  const pageVideoSection = (label: string, slug: string): HomeVideoSection => {
    const video = pageVideos.find((item) => item.slug === slug);
    return {
      label,
      slug,
      videos: video?.videoUrl
        ? [{ id: video.id, title: video.title, src: video.videoUrl }]
        : [],
    };
  };

  const videoSections: HomeVideoSection[] = [
    pageVideoSection("Final Collection", "final-collection"),
    pageVideoSection("Drapping Final Dress", "drapping-final-dress"),
    pageVideoSection("Studio Collection", "studio-collection"),
    {
      label: "CLO 3D",
      slug: "clo-3d",
      videos: clo3dGallery.items.map((video) => ({
        id: video.id,
        title: video.title,
        src: video.src,
      })),
    },
    {
      label: "Additional Videos",
      slug: "additional-work",
      videos: additionalWorkVideos.map((video) => ({
        id: video.id,
        title: video.title,
        src: video.videoUrl,
      })),
    },
  ].filter((section) => section.videos.length > 0);

  const collectionCards: VideoCardItem[] = videoSections
    .filter((section) => COLLECTION_SLUGS.includes(section.slug))
    .flatMap((section) =>
      section.videos[0]
        ? [
            {
              id: `collection-${section.slug}`,
              src: section.videos[0].src,
              title: section.label,
              caption: section.label,
            },
          ]
        : [],
    );

  const additionalCards: VideoCardItem[] =
    videoSections
      .find((section) => section.slug === "additional-work")
      ?.videos.map((video) => ({
        id: video.id,
        src: video.src,
        title: video.title,
        caption: video.title,
      })) ?? [];

  const projectCards: VideoCardItem[] = videoProjectVideos.map((video) => ({
    id: video.id,
    src: video.videoUrl,
    title: video.title,
    caption: video.title,
  }));

  const videoCards: VideoCardItem[] = [
    ...collectionCards,
    ...additionalCards,
    ...projectCards,
  ];

  const remainingVideoSections = videoSections.filter(
    (section) => section.slug === "clo-3d",
  );

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        <Hero
          videoSrc={hero.videoUrl}
          portraitSrc={hero.portraitUrl}
          content={heroContent}
        />
        <Lookbook looks={lookbookLooks} text={lookbookText} />
        <PortfolioSections
        items={items}
        runwayLooks={runwayLooks}
        categories={categories}
        certificates={certificates}
        showcaseVideos={showcaseVideos}
        reviews={reviews}
        projectGroups={[
          { label: "Academic Hons", slug: "academic-hons", projects: academicProjects },
          { label: "Professional", slug: "professional", projects: professionalProjects },
          { label: "Additional Work", slug: "additional-work", projects: additionalProjects },
        ]}
        galleryFolders={galleryFolders}
        galleryImages={galleryImages}
        videoSections={remainingVideoSections}
        videoProjects={videoProjects}
        />
      </main>
      <SiteFooter />
    </>
  );
}
