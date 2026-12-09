// @/data/gallery.ts

export interface GalleryImage {
  id: string;
  title: string;
  src: string;
  date: string; // YYYY-MM-DD
  folderId: string;
}

export interface Folder {
  id: string;
  name: string;
  icon?: string;
}

export const GALLERY_FOLDERS: Folder[] = [{ id: "all", name: "All Photos" }];

export const GALLERY_IMAGES: GalleryImage[] = [];
