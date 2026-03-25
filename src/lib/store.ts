import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { GalleryState, Photo } from '@/types';
import cartReducer from './features/cartSlice'; // Import the new reducer

const initialState: GalleryState = {
  photos: [],
  selectedPhoto: null,
  loading: false,
  error: null,
};

const gallerySlice = createSlice({
  name: 'gallery',
  initialState,
  reducers: {
    setPhotos: (state, action: PayloadAction<Photo[]>) => {
      state.photos = action.payload;
    },
    selectPhoto: (state, action: PayloadAction<Photo | null>) => {
      state.selectedPhoto = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
});

export const { setPhotos, selectPhoto, setLoading } = gallerySlice.actions;

export const makeStore = () => {
  return configureStore({
    reducer: {
      gallery: gallerySlice.reducer,
      cart: cartReducer, // <--- THE FIX: Add the cart reducer here
    },
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];