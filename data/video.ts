export interface VideoItem {
  id: string;
  slug: string;
  title: string;
  cover: string;
  videoSrc: string; // .mp4 path
  description: string;
  mode: "autoplay" | "click-fullscreen"; // autoplay = loop-e cholte thakbe, click-fullscreen = click korle fullscreen player khulbe
}

// TODO: cover image, videoSrc ar description real content diye replace koro
export const VIDEO_ITEMS: VideoItem[] = [
  {
    id: "final-collection",
    slug: "final-collection",
    title: "Final Collection",
    cover: "/media/hero-poster.jpg",
    videoSrc: "",
    description: "Final collection film.",
    mode: "autoplay",
  },
  {
    id: "drapping-final-dress",
    slug: "drapping-final-dress",
    title: "Drapping Final Dress",
    cover: "/media/hero-poster.jpg",
    videoSrc: "",
    description: "Draping process film.",
    mode: "autoplay",
  },
  {
    id: "studio-collection",
    slug: "studio-collection",
    title: "Studio Collection",
    cover: "/media/hero-poster.jpg",
    videoSrc: "",
    description: "Studio collection film.",
    mode: "click-fullscreen",
  },
];

/* ---------------------------------------------------------
   CLO 3D ar Additional Work — video gallery (sort/search/folder)
--------------------------------------------------------- */
export interface VideoFolder {
  id: string;
  name: string;
}

export interface VideoGalleryItem {
  id: string;
  title: string;
  src: string; // video path
  date: string; // YYYY-MM-DD, sort-er jonno
  folderId: string;
}

export const CLO3D_FOLDERS: VideoFolder[] = [
  { id: "all", name: "All Videos" },
  { id: "garments", name: "Garment Simulations" },
  { id: "fabric", name: "Fabric Tests" },
];

// TODO: real CLO 3D render video-gula diye replace koro
export const CLO3D_VIDEOS: VideoGalleryItem[] = [];

export const ADDITIONAL_WORK_FOLDERS: VideoFolder[] = [
  { id: "all", name: "All Videos" },
  { id: "misc", name: "Miscellaneous" },
];

// TODO: real additional-work video-gula diye replace koro
export const ADDITIONAL_WORK_VIDEOS: VideoGalleryItem[] = [];
