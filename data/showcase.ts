export interface ShowcaseCategory {
  id: string;
  label: string;
  title: string;
  images: { src: string; alt: string }[];
  details: string[];
  pptxHref?: string;
  pdfHref?: string;
}


export interface ShowcaseRingItem {
  src: string;
  thumbnail?: string; // image used for the fixed-size ring card (chosen crop)
  cardOffsetX?: number;
  cardOffsetY?: number;
  cardScale?: number;
  title: string;
  category: string;
  location: string;
  videoUrl?: string; // optional looping background video
}

export const SHOWCASE_RING: ShowcaseRingItem[] = [
  { src: "/lookbook/01.png", title: "Look 01", category: "COLLECTION", location: "DHAKA" },
  { src: "/lookbook/02.png", title: "Look 02", category: "COLLECTION", location: "DHAKA" },
  { src: "/lookbook/03.png", title: "Look 03", category: "COLLECTION", location: "DHAKA" },
  { src: "/lookbook/04.png", title: "Look 04", category: "COLLECTION", location: "DHAKA" },
  { src: "/lookbook/05.png", title: "Look 05", category: "COLLECTION", location: "DHAKA" },
];
