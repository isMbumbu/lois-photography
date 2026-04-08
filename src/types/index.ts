export interface Photo {
  id: string;
  src: string;
  title: string;
  category: string;
  description?: string;
  price?: number;
}

export interface GalleryState {
  photos: Photo[];
  selectedPhoto: Photo | null;
  loading: boolean;
  error: string | null;
}
