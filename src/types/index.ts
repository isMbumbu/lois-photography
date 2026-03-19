export interface Photo {
  id: string;
  src: string;
  title: string;
  category: 'wildlife' | 'landscape' | 'birds';
  description?: string;
}

export interface GalleryState {
  photos: Photo[];
  selectedPhoto: Photo | null;
  loading: boolean;
  error: string | null;
}
