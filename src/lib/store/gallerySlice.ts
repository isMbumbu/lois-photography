import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { Photo, GalleryState } from '@/types';

const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || 'https://api.isoi-photography.co.ke/uploads';

const initialState: GalleryState = {
  photos: [],
  selectedPhoto: null,
  loading: false,
  error: null,
};

export const gallerySlice = createSlice({
  name: 'gallery',
  initialState,
  reducers: {
    setPhotos: (state, action: PayloadAction<Photo[]>) => {
      state.photos = action.payload.map(photo => ({
        ...photo,
        src: photo.src
          ? photo.src.startsWith('http')
            ? photo.src
            : `${IMAGE_BASE}/${photo.src}`
          : '',
      }));
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    }
  },
});

export const { setPhotos, setLoading, setError } = gallerySlice.actions;
export default gallerySlice.reducer;