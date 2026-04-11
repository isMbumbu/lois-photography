"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Check, ArrowLeft, Loader2, Plus, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import PhotoDetailOverlay from "@/components/PhotoDetailOverlay";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { addToCart } from "@/lib/features/cartSlice";

const GalleryContent = () => {
  const searchParams = useSearchParams();
  const categoryQuery = searchParams.get("category");

  const [photos, setPhotos] = useState<any[]>([]);
  const [filter, setFilter] = useState<string>("");
  const [addingId, setAddingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<any>(null);
  
  const dispatch = useAppDispatch();
  const { items: cartItems } = useAppSelector((state) => state.cart);

  // Security: Global Right-Click Protection
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    document.addEventListener("contextmenu", handleContextMenu);
    return () => document.removeEventListener("contextmenu", handleContextMenu);
  }, []);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        setLoading(true);
        const response = await fetch("https://api.isoi-photography.co.ke/photos");
        const data = await response.json();
        const validPhotos = data.filter((p: any) => p.category && p.category !== "");
        setPhotos(validPhotos);

        if (categoryQuery) setFilter(categoryQuery);
        else if (validPhotos.length > 0) setFilter(validPhotos[0].category);
      } catch (error) {
        console.error("Gallery Sync Error:", error);
      } finally {
        setTimeout(() => setLoading(false), 600);
      }
    };
    fetchGallery();
  }, [categoryQuery]);

  const categories = useMemo(() => {
    return Array.from(new Set(photos.map((p) => p.category))).filter(Boolean);
  }, [photos]);

  const activePhotos = useMemo(() => {
    return photos.filter(p => p.category.toLowerCase() === filter.toLowerCase());
  }, [photos, filter]);

  return (
    <main className="min-h-screen bg-[#050505] text-white pt-24 md:pt-32 pb-40 px-6 md:px-12 lg:px-24 select-none">
      
      {/* 1. HEADER SECTION */}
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
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="font-serif text-5xl md:text-8xl lg:text-9xl italic tracking-tighter capitalize"
            >
                {filter}
            </motion.h1>

            <nav className="flex gap-8 md:gap-12 text-[10px] uppercase tracking-[0.4em] font-bold overflow-x-auto no-scrollbar border-b border-white/5 pb-4">
                {categories.map((cat: any) => (
                <button 
                    key={cat}
                    onClick={() => setFilter(cat)}
                    className={`transition-all whitespace-nowrap relative ${
                    filter.toLowerCase() === cat.toLowerCase() ? "text-white" : "text-white/20 hover:text-white"
                    }`}
                >
                    {cat}
                    {filter.toLowerCase() === cat.toLowerCase() && (
                      <motion.div layoutId="nav-line" className="absolute -bottom-4 left-0 right-0 h-[2px] bg-white" />
                    )}
                </button>
                ))}
            </nav>
        </div>
      </header>

      {/* 2. RESPONSIVE GRID */}
      {loading ? (
        <div className="h-[40vh] flex items-center justify-center">
            <Loader2 className="animate-spin text-white/10" size={32} strokeWidth={1} />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 lg:gap-x-20 gap-y-24 md:gap-y-40 max-w-screen-2xl mx-auto">
          {activePhotos.map((photo, index) => {
            const isAlreadyInCart = cartItems.some(item => item.id === String(photo.id));

            return (
              <motion.article 
                key={photo.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="group flex flex-col space-y-6 md:space-y-8"
              >
                {/* Secure Image Frame */}
                <div 
                  onClick={() => setSelectedPhoto(photo)}
                  className="relative aspect-[4/5] overflow-hidden bg-[#0A0A0A] cursor-pointer touch-none"
                  onDragStart={(e) => e.preventDefault()}
                >
                  <Image
                    src={photo.url}
                    alt={photo.title}
                    fill
                    unoptimized
                    draggable={false}
                    className="object-cover transition-transform duration-[4s] ease-out group-hover:scale-105 saturate-[0.6] group-hover:saturate-100 opacity-80 group-hover:opacity-100 pointer-events-none"
                  />
                  
                  <div className="absolute bottom-4 left-4 text-[7px] tracking-[0.4em] text-white/10 uppercase pointer-events-none">
                     © ISOI LUSEKA
                  </div>

                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-all duration-500 hidden md:flex items-center justify-center z-20">
                    <button 
                        onClick={(e) => {
                            e.stopPropagation();
                            setAddingId(photo.id);
                            dispatch(addToCart({...photo, price: 45000}));
                            setTimeout(() => setAddingId(null), 600);
                        }}
                        className="bg-white text-black px-10 py-5 text-[9px] font-bold uppercase tracking-[0.5em] hover:bg-neutral-200 transition-colors"
                    >
                        {addingId === photo.id ? <Loader2 className="animate-spin" size={14} /> : isAlreadyInCart ? "In Collection" : "Acquire"}
                    </button>
                  </div>
                </div>

                {/* Content Details */}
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
                                      dispatch(addToCart({...photo, price: 45000}));
                                  }}
                                  className="md:hidden text-[8px] uppercase tracking-[0.3em] font-bold text-white border border-white/20 px-3 py-1"
                                >
                                  {isAlreadyInCart ? "Added" : "Acquire"}
                                </button>
                            </div>
                            <button 
                                onClick={() => setSelectedPhoto(photo)}
                                className="text-[9px] uppercase tracking-[0.3em] text-white/60 hover:text-white transition-all border-b border-white/20 pb-1"
                            >
                                View Work
                            </button>
                        </div>
                    </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Footer */}
      <footer className="mt-60 py-20 border-t border-white/5 text-center flex flex-col items-center gap-8">
        <p className="text-[9px] tracking-[1.5em] uppercase text-white/10">End of Series</p>
        <div className="h-20 w-[1px] bg-gradient-to-b from-white/10 to-transparent" />
      </footer>

      <AnimatePresence>
        {selectedPhoto && <PhotoDetailOverlay photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />}
      </AnimatePresence>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar { display: none; }
        body { 
          background-color: #050505; 
          -webkit-touch-callout: none;
          -webkit-user-select: none;
          user-select: none;
        }
        button, a, .cursor-pointer {
          user-select: auto;
        }
        img {
          -webkit-user-drag: none;
          -khtml-user-drag: none;
          -moz-user-drag: none;
          -o-user-drag: none;
          user-drag: none;
        }
      `}</style>
    </main>
  );
};

const GalleryPage = () => (
  <>
    <Navbar />
    <Suspense fallback={<div className="bg-[#050505] min-h-screen" />}>
      <GalleryContent />
    </Suspense>
  </>
);

export default GalleryPage;