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

    // Removed the 'expandedMock' logic that was doubling the photos
    dispatch(setPhotos(basePhotos));
  }, [dispatch, IMAGE_BASE]);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === "left" ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  return (
    <section className="bg-[#F9F8F3] py-20 md:py-40 overflow-hidden print:hidden">
      <header className="max-w-7xl mx-auto px-6 md:px-10 mb-10 md:mb-16">
        <h2 className="font-serif text-3xl md:text-5xl mb-6 italic tracking-tight text-black">
          From the Field
        </h2>
        <p className="text-[12px] md:text-sm leading-[2] opacity-70 max-w-2xl font-light text-black">
          A selection of images that represent some of the most memorable moments from my journeys.
        </p>
      </header>
      
      <div className="relative group">
        <button 
          onClick={() => scroll("left")} 
          aria-label="Scroll Left"
          className="absolute left-8 top-[35%] z-30 p-5 bg-white/90 backdrop-blur-md border border-black/5 hover:bg-black hover:text-white transition-all rounded-full hidden lg:flex shadow-xl"
        >
          <ChevronLeft size={24} strokeWidth={1} />
        </button>

        <div 
          ref={scrollRef}
          className="flex overflow-x-auto gap-6 md:gap-10 px-6 md:px-20 no-scrollbar snap-x snap-mandatory pb-10 cursor-grab active:cursor-grabbing"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {photos.map((photo, index) => (
            <article 
              key={photo.id} 
              /* FIX: added 'flex-shrink-0'. 
                This prevents the browser from squishing images to 0px width in a flex row.
              */
              className="min-w-[85vw] md:min-w-[45vw] lg:min-w-[40vw] flex-shrink-0 snap-start group/card"
            >
              <div className="aspect-[3/2] relative overflow-hidden bg-zinc-200">
                <Image 
                  src={photo.src} 
                  alt={`${photo.title} - ${photo.category} photography`} 
                  fill 
                  /* FIX: Improved sizes for better CDN delivery. 
                  */
                  sizes="(max-width: 768px) 85vw, (max-width: 1200px) 45vw, 40vw"
                  className="object-cover transition-transform duration-1000 group-hover/card:scale-105"
                  /* FIX: Only use priority for images visible on page load (first 2).
                  */
                  priority={index < 2}
                />
                
                <div 
                  className="absolute inset-0 z-10"
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                />

                <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/card:opacity-100 transition-opacity duration-500 flex items-center justify-center z-20">
                  <button className="bg-white text-black text-[9px] tracking-[0.4em] uppercase py-4 px-8 flex items-center gap-4 hover:bg-black hover:text-white transition-all">
                    Checkout Print <ShoppingBag size={14} />
                  </button>
                </div>
              </div>
              
              <div className="mt-8 md:mt-10 flex justify-between items-end border-b border-black/10 pb-4">
                <div className="space-y-1">
                  <h3 className="font-serif italic text-xl md:text-2xl opacity-90 uppercase tracking-widest text-black">
                    {photo.title}
                  </h3>
                  <p className="text-[9px] uppercase tracking-[0.3em] opacity-40 text-black">
                    {photo.category} / Photography
                  </p>
                </div>
                <button className="text-[9px] uppercase tracking-[0.4em] flex items-center gap-3 hover:gap-6 transition-all duration-500 text-black">
                  Details <ArrowRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>

        <button 
          onClick={() => scroll("right")} 
          aria-label="Scroll Right"
          className="absolute right-8 top-[35%] z-30 p-5 bg-white/90 backdrop-blur-md border border-black/5 hover:bg-black hover:text-white transition-all rounded-full hidden lg:flex shadow-xl"
        >
          <ChevronRight size={24} strokeWidth={1} />
        </button>
      </div>

      <div className="flex justify-center gap-2 mt-4 lg:hidden">
        <div className="w-8 h-[1px] bg-black/40"></div>
        <div className="w-4 h-[1px] bg-black/10"></div>
      </div>
    </section>
  );
};

export default FromTheField;