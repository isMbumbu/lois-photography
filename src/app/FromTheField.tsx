"use client";

import React, { useEffect, useRef } from "react";
import Image from "next/image";
import { ShoppingBag, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { setPhotos } from "@/lib/store";
import { Photo } from "@/types";

const FromTheField: React.FC = () => {
  const dispatch = useAppDispatch();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Access environment variable as a constant
  const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

  // Pulling photos from Redux
  const photos = useAppSelector((state) => state.gallery.photos);

  useEffect(() => {
    // IMAGE_BASE is a string constant from .env; it doesn't change, 
    // so we exclude it from the dependency array to prevent hook errors.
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

    const expandedMock = [
      ...basePhotos.map(p => ({ ...p, id: `${p.id}-1` })),
      ...basePhotos.map(p => ({ ...p, id: `${p.id}-2` })),
    ];

    dispatch(setPhotos(expandedMock));
    
    // dependency array is only dispatch now
  }, [dispatch]); 

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === "left" ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  return (
    <section className="bg-[#F9F8F3] py-24 md:py-40">
      <div className="max-w-7xl mx-auto px-6 md:px-10 mb-16">
        <h2 className="font-serif text-4xl md:text-5xl mb-6 italic">From the Field</h2>
        <p className="text-[13px] md:text-sm leading-[2] opacity-70 max-w-3xl font-light">
          A selection of images that represent some of the most memorable moments from my journeys — 
          moments where light, wildlife, and landscape came together in perfect silence.
        </p>
      </div>
      
      <div className="relative flex items-center group">
        <button 
          onClick={() => scroll("left")} 
          type="button"
          className="absolute left-4 z-20 p-4 bg-white/80 backdrop-blur-md border border-black/5 hover:bg-black hover:text-white transition-all rounded-full hidden md:flex"
        >
          <ChevronLeft size={24} strokeWidth={1} />
        </button>

        <div 
          ref={scrollRef}
          className="flex overflow-x-auto gap-8 px-6 md:px-20 no-scrollbar snap-x snap-mandatory pb-10"
          style={{ scrollbarWidth: 'none' }}
        >
          {photos.map((photo) => (
            <div key={photo.id} className="min-w-full md:min-w-[calc(50%-16px)] snap-start group/card">
              <div className="aspect-[3/2] relative overflow-hidden bg-zinc-200">
                <Image 
                  src={photo.src} 
                  alt={photo.title} 
                  fill 
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition-transform duration-1000 group-hover/card:scale-105 select-none" // 'select-none' prevents highlighting
                  onContextMenu={(e) => e.preventDefault()} // Disables Right-Click
                  onDragStart={(e) => e.preventDefault()}  // Disables Dragging
                />
                
                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 flex items-center justify-center">
                  <button className="bg-white text-black text-[9px] tracking-[0.4em] uppercase py-4 px-8 flex items-center gap-4 hover:bg-black hover:text-white transition-all">
                    Checkout Print <ShoppingBag size={14} />
                  </button>
                </div>
              </div>
              
              <div className="mt-10 flex justify-between items-end border-b border-black/5 pb-4">
                <div className="space-y-2">
                  <p className="font-serif italic text-2xl opacity-90 uppercase tracking-widest">{photo.title}</p>
                  <p className="text-[9px] uppercase tracking-[0.3em] opacity-40">Photography</p>
                </div>
                <button className="text-[9px] uppercase tracking-[0.4em] flex items-center gap-3 hover:gap-6 transition-all duration-500">
                  Full Details <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        <button 
          onClick={() => scroll("right")} 
          type="button"
          className="absolute right-4 z-20 p-4 bg-white/80 backdrop-blur-md border border-black/5 hover:bg-black hover:text-white transition-all rounded-full hidden md:flex"
        >
          <ChevronRight size={24} strokeWidth={1} />
        </button>
      </div>
    </section>
  );
};

export default FromTheField;