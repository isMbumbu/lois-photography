"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import Image from "next/image";
import { ShoppingBag, ChevronLeft, Plus, Loader2 } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { setPhotos } from "@/lib/store";
import { Photo } from "@/types";

const FromTheField: React.FC = () => {
  const dispatch = useAppDispatch();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [scrollProgress, setScrollProgress] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  // Selector with fallback
  const reduxPhotos = useAppSelector((state) => state.gallery?.photos || []);

  const loadPhotos = useCallback(async () => {
    try {
      setLoading(true);
      // Using the direct Gallery endpoint that we know works
      const response = await fetch("https://api.isoi-photography.co.ke/photos");
      const data = await response.json();
      
      if (Array.isArray(data)) {
        const normalized: Photo[] = data
          .filter((photo: any) => {
            const category = (photo.category || "").toLowerCase();
            const url = photo.url || photo.image_url || "";
            // Logic: Only show Wildlife/In the Savannah, and exclude whatsapp assets
            return (
              (category === "wildlife" || category === "in the savannah") && 
              !url.toLowerCase().includes("whatsapp-image")
            );
          })
          .map((photo: any) => ({
            id: String(photo.id),
            src: photo.url || photo.image_url || "",
            title: photo.title || "Untitled Print",
            category: (photo.category || "Wildlife").toLowerCase(),
            description: photo.description || "",
          }));

        dispatch(setPhotos(normalized));
      }
    } catch (err) {
      console.error("Archive Sync Error:", err);
      setError("Archive connection interrupted.");
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    setIsMounted(true);
    loadPhotos();
  }, [loadPhotos]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      const progress = (scrollLeft / (scrollWidth - clientWidth)) * 100;
      setScrollProgress(progress || 0);
    }
  };

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === "left" ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  return (
    <section className="bg-[#F9F8F3] py-24 md:py-44 overflow-hidden print:hidden border-t border-black/5">
      <header className="max-w-screen-2xl mx-auto px-8 md:px-20 mb-12 md:mb-24 flex flex-col md:flex-row justify-between items-start md:items-end gap-10">
        <div className="space-y-6">
          <div className="flex items-center gap-3">
             <span className="w-10 h-[1px] bg-black/20"></span>
             <span className="text-[9px] tracking-[0.4em] uppercase font-bold text-black/40">The Collection</span>
          </div>
          <h2 className="font-serif text-4xl md:text-6xl tracking-tighter text-black leading-none">
            From <span className="italic font-light opacity-80">the</span> Field
          </h2>
        </div>
        <p className="hidden md:block text-[11px] md:text-xs leading-[2.2] opacity-50 max-w-sm font-medium text-black italic">
          Moments of stillness captured across the continent.
        </p>
      </header>

      {!isMounted || loading ? (
        <div className="h-[40vh] flex flex-col items-center justify-center gap-5 text-black/20">
          <Loader2 className="animate-spin" size={18} strokeWidth={1.5} />
          <span className="text-[9px] uppercase tracking-[0.4em] font-bold">Synchronizing Archive...</span>
        </div>
      ) : reduxPhotos.length === 0 ? (
        <div className="h-[40vh] flex items-center justify-center opacity-20">
          <p className="text-[10px] uppercase tracking-[0.4em] font-bold">No Wildlife Assets Found</p>
        </div>
      ) : (
        <div className="relative group/section">
          <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 z-30 flex justify-between px-10 pointer-events-none">
             <button onClick={() => scroll("left")} className="p-6 bg-white/60 backdrop-blur-xl border border-black/5 hover:bg-black hover:text-white transition-all rounded-full pointer-events-auto shadow-sm opacity-0 group-hover/section:opacity-100 hidden lg:flex">
               <ChevronLeft size={20} strokeWidth={1} />
             </button>
             <button onClick={() => scroll("right")} className="p-6 bg-white/60 backdrop-blur-xl border border-black/5 hover:bg-black hover:text-white transition-all rounded-full pointer-events-auto shadow-sm opacity-0 group-hover/section:opacity-100 hidden lg:flex">
               <Plus size={20} strokeWidth={1} className="rotate-45" /> 
             </button>
          </div>

          <div 
            ref={scrollRef}
            onScroll={handleScroll}
            className="flex overflow-x-auto gap-8 md:gap-20 px-8 md:px-20 no-scrollbar snap-x snap-mandatory pb-12 cursor-grab active:cursor-grabbing"
          >
            {reduxPhotos.map((photo, index) => (
              <article key={`${photo.id}-${index}`} className="min-w-[80vw] md:min-w-[42vw] lg:min-w-[38vw] flex-shrink-0 snap-center group/card">
                <div className="aspect-[4/5] md:aspect-[3/4] relative p-4 bg-white border border-black/[0.03] shadow-xl transition-transform duration-1000 group-hover/card:-translate-y-3">
                  <div className="relative w-full h-full overflow-hidden bg-zinc-50">
                    <Image 
                      src={photo.src} 
                      alt={photo.title} 
                      fill 
                      unoptimized
                      priority={index < 2}
                      className="object-cover transition-transform duration-[3s] group-hover/card:scale-110 saturate-[0.8] group-hover/card:saturate-100"
                    />
                    <div className="absolute inset-0 bg-black/10 opacity-0 group-hover/card:opacity-100 transition-opacity duration-1000 z-20" />
                    <div className="absolute bottom-10 left-0 right-0 z-30 px-10 translate-y-10 opacity-0 group-hover/card:translate-y-0 group-hover/card:opacity-100 transition-all duration-700">
                      <button className="w-full bg-black text-white text-[9px] tracking-[0.4em] uppercase py-5 flex items-center justify-center gap-4 hover:bg-white hover:text-black transition-colors">
                        Acquire Print <ShoppingBag size={12} />
                      </button>
                    </div>
                  </div>
                  <div className="absolute -left-5 top-12 rotate-180 [writing-mode:vertical-lr] text-[7px] tracking-[0.6em] text-black/10 font-bold uppercase">
                    Archive Ref. {String(photo.id).padStart(4, '0')}
                  </div>
                </div>
                <div className="mt-10 flex justify-between items-start px-2">
                  <div className="space-y-3">
                    <p className="text-[8px] uppercase tracking-[0.5em] text-black/30 font-bold">{photo.category}</p>
                    <h3 className="font-serif italic text-2xl md:text-3xl text-black/80">{photo.title}</h3>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      <div className="max-w-screen-2xl mx-auto px-8 md:px-20 mt-12 flex items-center gap-6">
         <div className="h-[1px] flex-1 bg-black/5 relative">
            <div 
              className="absolute inset-y-0 left-0 bg-black/40 transition-all duration-300 ease-out" 
              style={{ width: `${isMounted ? scrollProgress : 0}%` }}
            ></div>
         </div>
         <span className="text-[8px] tracking-[0.4em] opacity-40 uppercase font-bold">
           {isMounted ? Math.round(scrollProgress) : 0}%
         </span>
      </div>
    </section>
  );
};

export default FromTheField;