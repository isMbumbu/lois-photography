"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ShoppingBag, ChevronLeft, ChevronRight, ArrowRight, Plus } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { setPhotos } from "@/lib/store";
import { Photo } from "@/types";

const FromTheField: React.FC = () => {
  const dispatch = useAppDispatch();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;
  const photos = useAppSelector((state) => state.gallery.photos);

  useEffect(() => {
    const basePhotos: Photo[] = [
      { id: "1", src: `${IMAGE_BASE}/lion_mane.png`, title: "His Mane", category: "wildlife" },
      { id: "2", src: `${IMAGE_BASE}/elephant_horizon.jpeg`, title: "Elephant Horizon", category: "wildlife" },
      { id: "3", src: `${IMAGE_BASE}/white_bird_river.jpeg`, title: "Quiet Flight", category: "birds" },
      { id: "4", src: `${IMAGE_BASE}/ocean_landscape.jpeg`, title: "Coastal Silence", category: "landscape" },
      { id: "5", src: `${IMAGE_BASE}/lioness_cub.jpeg`, title: "Lioness & Cub", category: "wildlife" },
      { id: "6", src: `${IMAGE_BASE}/girraffe_savannah.jpeg`, title: "Savannah Giants", category: "wildlife" },
      { id: "7", src: `${IMAGE_BASE}/buffallo.jpeg`, title: "The Buffalo", category: "wildlife" },
      { id: "8", src: `${IMAGE_BASE}/yawning_lioness.jpeg`, title: "The Yawn", category: "wildlife" },
    ];
    dispatch(setPhotos(basePhotos));
  }, [dispatch, IMAGE_BASE]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      const progress = (scrollLeft / (scrollWidth - clientWidth)) * 100;
      setScrollProgress(progress);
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
      
      {/* SECTION HEADER */}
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
        
        <div className="flex lg:hidden items-center gap-2 opacity-40 animate-pulse">
          <span className="text-[9px] uppercase tracking-widest font-bold">Swipe to explore</span>
          <ArrowRight size={12} />
        </div>

        <p className="hidden md:block text-[11px] md:text-xs leading-[2.2] opacity-50 max-w-sm font-medium text-black italic">
          Moments of stillness captured across the continent. Each piece is available as a limited edition archival print.
        </p>
      </header>
      
      <div className="relative group/section">
        
        {/* DESKTOP NAVIGATION */}
        <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 z-30 flex justify-between px-10 pointer-events-none">
           <button 
             onClick={() => scroll("left")} 
             className="p-6 bg-white/40 backdrop-blur-xl border border-white/20 hover:bg-black hover:text-white transition-all rounded-full pointer-events-auto shadow-sm opacity-0 group-hover/section:opacity-100 hidden lg:flex"
           >
             <ChevronLeft size={20} strokeWidth={1} />
           </button>
           <button 
             onClick={() => scroll("right")} 
             className="p-6 bg-white/40 backdrop-blur-xl border border-white/20 hover:bg-black hover:text-white transition-all rounded-full pointer-events-auto shadow-sm opacity-0 group-hover/section:opacity-100 hidden lg:flex"
           >
             <ChevronRight size={20} strokeWidth={1} />
           </button>
        </div>

        <div 
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto gap-8 md:gap-20 px-8 md:px-20 no-scrollbar snap-x snap-mandatory pb-12 cursor-grab active:cursor-grabbing"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {photos.map((photo, index) => (
            <article 
              key={photo.id} 
              className="min-w-[75vw] md:min-w-[40vw] lg:min-w-[38vw] flex-shrink-0 snap-center group/card"
            >
              <div className="aspect-[4/5] md:aspect-[3/4] relative p-3 bg-white border border-black/[0.03] shadow-lg transition-transform duration-700 group-hover/card:-translate-y-2">
                <div className="relative w-full h-full overflow-hidden bg-zinc-100">
                  <Image 
                    src={photo.src} 
                    alt={photo.title} 
                    fill 
                    sizes="(max-width: 768px) 75vw, 40vw"
                    className="object-cover transition-transform duration-[2000ms] group-hover/card:scale-110"
                    // Lazy Loading implementation:
                    // Priority for above-the-fold content (first 2 images)
                    priority={index < 2}
                    // Explicit lazy loading for images further down the horizontal scroll
                    loading={index < 2 ? undefined : "lazy"}
                  />
                  
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/card:opacity-100 transition-opacity duration-700 z-20" />
                  
                  <button className="absolute top-6 right-6 z-30 bg-white/90 backdrop-blur-md p-4 rounded-full scale-0 group-hover/card:scale-100 transition-transform duration-500 hover:bg-black hover:text-white">
                    <Plus size={16} strokeWidth={1} />
                  </button>

                  <div className="absolute bottom-10 left-0 right-0 z-30 px-10 translate-y-10 opacity-0 group-hover/card:translate-y-0 group-hover/card:opacity-100 transition-all duration-700">
                    <button className="w-full bg-white text-black text-[9px] tracking-[0.4em] uppercase py-5 flex items-center justify-center gap-4 hover:bg-black hover:text-white transition-colors">
                      Acquire Print <ShoppingBag size={12} />
                    </button>
                  </div>
                </div>

                <div className="absolute -left-4 top-10 rotate-180 [writing-mode:vertical-lr] text-[8px] tracking-[0.5em] text-black/20 font-bold uppercase">
                  No. 00{index + 1} // Archive
                </div>
              </div>
              
              <div className="mt-10 flex justify-between items-start">
                <div className="space-y-3">
                  <p className="text-[8px] uppercase tracking-[0.5em] text-black/40 font-bold">
                    {photo.category} // Edition 01
                  </p>
                  <h3 className="font-serif italic text-2xl md:text-3xl text-black/90">
                    {photo.title}
                  </h3>
                </div>
                
                <button className="group/btn flex flex-col items-end gap-2">
                  <span className="text-[8px] uppercase tracking-[0.4em] text-black/30 group-hover/btn:text-black transition-colors">View Details</span>
                  <div className="w-8 h-[1px] bg-black/10 group-hover/btn:w-16 group-hover/btn:bg-black transition-all duration-700"></div>
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* DYNAMIC PROGRESS INDICATOR */}
      <div className="max-w-7xl mx-auto px-8 md:px-20 mt-10 flex items-center gap-4">
         <span className="text-[8px] tracking-[0.3em] opacity-30 uppercase font-bold">
            {scrollProgress > 95 ? "End of Field" : "Scroll"}
         </span>
         <div className="h-[1px] flex-1 bg-black/5 relative">
            <div 
              className="absolute inset-y-0 left-0 bg-black/20 transition-all duration-200 ease-out" 
              style={{ width: `${scrollProgress}%` }}
            ></div>
         </div>
         <span className="text-[8px] tracking-[0.3em] opacity-30 uppercase font-bold">
            {Math.round(scrollProgress)}%
         </span>
      </div>
    </section>
  );
};

export default FromTheField;