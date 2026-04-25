"use client";

import React, { useState, useEffect, useMemo, Suspense, memo } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Loader2, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import PhotoDetailOverlay from "@/components/PhotoDetailOverlay";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { addToCart } from "@/lib/features/cartSlice";

const shimmerBlurData = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

const GalleryContent = () => {
  const searchParams = useSearchParams();
  const categoryQuery = searchParams.get("category");

  const [photos, setPhotos] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<any>(null);
  
  const dispatch = useAppDispatch();

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    document.addEventListener("contextmenu", handleContextMenu);
    return () => document.removeEventListener("contextmenu", handleContextMenu);
  }, []);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const response = await fetch("https://api.isoi-photography.co.ke/photos");
        const data = await response.json();
        // Normalize categories immediately on fetch
        const validPhotos = data
          .filter((p: any) => p.category)
          .map((p: any) => ({ ...p, category: p.category.trim().toLowerCase() }));
        
        setPhotos(validPhotos);

        if (categoryQuery) {
            setFilter(categoryQuery.toLowerCase());
        } else if (validPhotos.length > 0) {
            setFilter(validPhotos[0].category);
        }
      } catch (error) {
        console.error("Gallery Sync Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, [categoryQuery]);

  const categories = useMemo(() => {
    return Array.from(new Set(photos.map((p) => p.category))).filter(Boolean);
  }, [photos]);

  const activePhotos = useMemo(() => {
    return photos.filter(p => p.category === filter);
  }, [photos, filter]);

  return (
    <main className="min-h-screen bg-[#050505] text-white pt-24 md:pt-32 pb-40 px-6 md:px-12 lg:px-24 select-none">
      <header className="mb-20 md:mb-32 space-y-10 max-w-screen-2xl mx-auto">
        <div className="flex justify-between items-center border-b border-white/5 pb-6">
            <div className="flex items-center gap-2 opacity-10 hidden sm:flex">
                <Shield size={10} />
                <span className="text-[8px] tracking-[0.5em] uppercase font-bold">Protected Portfolio</span>
            </div>
        </div>

        <div className="flex flex-col gap-8">
            <motion.h1 
                key={filter}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="font-serif text-5xl md:text-8xl lg:text-9xl italic tracking-tighter capitalize"
            >
                {filter}
            </motion.h1>

            <nav className="flex gap-8 md:gap-12 text-[10px] uppercase tracking-[0.4em] font-bold overflow-x-auto no-scrollbar border-b border-white/5 pb-4">
                {categories.map((cat: string) => (
                <button 
                    key={cat}
                    onClick={() => setFilter(cat)}
                    className={`transition-all whitespace-nowrap relative py-2 ${
                    filter === cat ? "text-white" : "text-white/20 hover:text-white"
                    }`}
                >
                    {cat}
                    {filter === cat && (
                      <motion.div layoutId="nav-line" className="absolute bottom-0 left-0 right-0 h-[2px] bg-white" />
                    )}
                </button>
                ))}
            </nav>
        </div>
      </header>

      {loading ? (
        <div className="h-[40vh] flex items-center justify-center">
            <Loader2 className="animate-spin text-white/10" size={32} strokeWidth={1} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 lg:gap-x-20 gap-y-24 md:gap-y-40 max-w-screen-2xl mx-auto">
          {activePhotos.map((photo) => (
            <PhotoCard 
              key={photo.id} 
              photo={photo} 
              onSelect={() => setSelectedPhoto(photo)} 
              dispatch={dispatch}
            />
          ))}
        </div>
      )}

      {/* Footer and Overlay remain the same... */}
      <AnimatePresence>
        {selectedPhoto && <PhotoDetailOverlay photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />}
      </AnimatePresence>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        body { background-color: #050505; overscroll-behavior: none; }
        img { -webkit-user-drag: none; user-drag: none; }
      `}</style>
    </main>
  );
};

// Optimized PhotoCard with Memoization to prevent unnecessary re-renders
const PhotoCard = memo(({ photo, onSelect, dispatch }: any) => {
  const [isReady, setIsReady] = useState(false);
  const { items: cartItems } = useAppSelector((state) => state.cart);
  const isAlreadyInCart = cartItems.some(item => item.id === String(photo.id));

  return (
    <motion.article 
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10%" }}
      transition={{ duration: 0.8, ease: [0.215, 0.61, 0.355, 1] }}
      className="group flex flex-col space-y-6 md:space-y-8 will-change-transform"
    >
      <div 
        onClick={onSelect}
        className="relative aspect-[4/5] overflow-hidden bg-[#0A0A0A] cursor-pointer"
      >
        <Image
          src={photo.url}
          alt={photo.title}
          fill
          sizes="(max-width: 768px) 100vw, 50vw"
          unoptimized={true} // CRITICAL: Fixes the 500/Timeout error
          priority={false}
          loading="lazy"
          placeholder="blur"
          blurDataURL={shimmerBlurData}
          onLoad={() => setIsReady(true)}
          className={`
            object-cover transition-all duration-[1.5s] cubic-bezier(0.4, 0, 0.2, 1)
            group-hover:scale-[1.03] saturate-[0.8] group-hover:saturate-100
            ${isReady ? 'opacity-100 blur-0' : 'opacity-0 blur-2xl'}
          `}
        />
        
        {/* CSS-only shimmer for less JS overhead */}
        {!isReady && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
        )}

        <div className="absolute bottom-4 left-4 text-[7px] tracking-[0.4em] text-white/10 uppercase pointer-events-none">
           © ISOI LUSEKA
        </div>

        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-700 hidden md:flex items-center justify-center z-20">
          <button 
              onClick={(e) => {
                  e.stopPropagation();
                  dispatch(addToCart({
                    id: String(photo.id),
                    title: photo.title,
                    price: 45000,
                    src: photo.url,
                    category: photo.category
                  }));
              }}
              className="bg-white text-black px-10 py-5 text-[9px] font-bold uppercase tracking-[0.5em] hover:bg-neutral-100 transition-colors active:scale-95"
          >
              {isAlreadyInCart ? "In Collection" : "Acquire"}
          </button>
        </div>
      </div>

      <div className="flex flex-col space-y-4 px-1">
          <div className="flex justify-between items-baseline gap-4">
              <h3 className="font-serif text-3xl md:text-4xl font-extralight tracking-tight group-hover:italic transition-all duration-500">
                  {photo.title}
              </h3>
              <span className="text-[9px] tabular-nums text-white/10 tracking-[0.2em] uppercase shrink-0">
                  #{String(photo.id).padStart(3, '0')}
              </span>
          </div>
          
          <div className="space-y-6">
              {photo.description && (
                <p className="text-[11px] md:text-[12px] leading-relaxed text-white/40 italic font-light max-w-md border-l border-white/10 pl-4">
                   {photo.description}
                </p>
              )}
              
              <div className="flex items-center justify-between pt-2">
                  <div className="flex gap-4 items-center">
                      <span className="text-[8px] tracking-[0.3em] uppercase text-white/20 font-bold">Limited Edition</span>
                      <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            dispatch(addToCart({
                              id: String(photo.id),
                              title: photo.title,
                              price: 45000,
                              src: photo.url,
                              category: photo.category
                            }));
                        }}
                        className="md:hidden text-[8px] uppercase tracking-[0.3em] font-bold text-white border border-white/20 px-3 py-1 active:bg-white active:text-black"
                      >
                        {isAlreadyInCart ? "Added" : "Acquire"}
                      </button>
                  </div>
                  <button onClick={onSelect} className="text-[9px] uppercase tracking-[0.3em] text-white/60 hover:text-white transition-all border-b border-white/20 pb-1">
                      View Work
                  </button>
              </div>
          </div>
      </div>
    </motion.article>
  );
});

PhotoCard.displayName = "PhotoCard";

const GalleryPage = () => (
  <>
    <Navbar />
    <Suspense fallback={<div className="bg-[#050505] min-h-screen" />}>
      <GalleryContent />
    </Suspense>
  </>
);

export default GalleryPage;