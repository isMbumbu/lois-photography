"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Search, User, ShoppingBag, Instagram, ChevronLeft, ChevronRight, ArrowRight } from "lucide-react";

// Redux Integration
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { setPhotos } from "@/lib/store";
import { Photo } from "@/types";

export default function Home() {
  const dispatch = useAppDispatch();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // Pulling photos from Redux (Dynamic data source)
  const photos = useAppSelector((state) => state.gallery.photos);

  useEffect(() => {
    /** * MOCK DATA HYDRATION 
     * I have repeated the specific images you requested to ensure the slider is full.
     */
    const basePhotos: Photo[] = [
      { id: "1", src: "/images/gallery/lion_mane.png", title: "His Mane", category: "wildlife" },
      { id: "2", src: "/images/gallery/elephant_sunset.png", title: "Elephant Horizon", category: "wildlife" },
      { id: "3", src: "/images/gallery/birds.jpeg", title: "Quiet Flight", category: "birds" },
      { id: "4", src: "/images/gallery/coast.png", title: "Coastal Silence", category: "landscape" },
    ];

    // Repeating the set 3 times to create a deep horizontal gallery
    const expandedMock = [
      ...basePhotos.map(p => ({ ...p, id: `${p.id}-1` })),
      ...basePhotos.map(p => ({ ...p, id: `${p.id}-2` })),
      ...basePhotos.map(p => ({ ...p, id: `${p.id}-3` })),
    ];

    dispatch(setPhotos(expandedMock));
  }, [dispatch]);

  // Scroll Guidance Logic
  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollTo = direction === "left" ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      scrollRef.current.scrollTo({ left: scrollTo, behavior: "smooth" });
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#F9F8F3] text-[#1A1A1A] antialiased selection:bg-[#4D463F] selection:text-white">
      
      {/* 1. HERO SECTION */}
      <section className="relative h-screen w-full flex flex-col overflow-hidden bg-black">
        <nav className="relative z-30 flex justify-between items-center p-6 md:p-10 text-white">
          <div className="font-serif text-xl md:text-2xl uppercase tracking-tighter italic font-bold">
            Isoi Luseka.
          </div>
          
          <div className="hidden lg:flex gap-8 text-[9px] uppercase tracking-[0.2em] opacity-70 font-light">
            <a href="#" className="hover:opacity-100 transition-opacity">Featured</a>
            <a href="#" className="hover:opacity-100 transition-opacity">About</a>
            <a href="#" className="hover:opacity-100 transition-opacity">Wildlife</a>
            <a href="#" className="hover:opacity-100 transition-opacity">Landscapes</a>
            <a href="#" className="hover:opacity-100 transition-opacity">Birds</a>
            <a href="#" className="hover:opacity-100 transition-opacity">Prints</a>
            <a href="#" className="hover:opacity-100 transition-opacity">Contact</a>
          </div>

          <div className="flex items-center gap-6">
            <Search size={18} strokeWidth={1} className="cursor-pointer opacity-70 hover:opacity-100" />
            <User size={18} strokeWidth={1} className="cursor-pointer opacity-70 hover:opacity-100" />
            <ShoppingBag size={18} strokeWidth={1} className="cursor-pointer opacity-70 hover:opacity-100" />
          </div>
        </nav>

        <div className="absolute inset-0 z-0">
          <Image
            src="/images/gallery/hero-safari.jpeg" 
            alt="Elephant Safari"
            fill
            className="object-cover opacity-20"
            priority
          />
        </div>

        <div className="relative z-10 flex-1 flex flex-col justify-between px-10 pb-20">
          <div className="flex justify-start pt-12 md:pt-16 md:pl-20 lg:pl-32">
            <h1 className="font-serif text-white text-2xl md:text-3xl lg:text-4xl uppercase tracking-[0.05em] leading-[1.4] max-w-2xl">
              Capturing the quiet power <br/>
              of the wild <span className="italic font-light lowercase text-xl md:text-3xl">&</span> <br/>
              the depth of landscapes.
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 md:pl-20 lg:pl-32">
            <button className="border border-white/30 bg-white/5 backdrop-blur-sm text-white px-8 py-4 text-[9px] tracking-[0.3em] uppercase font-bold hover:bg-white hover:text-black transition-all">
              Explore the Gallery
            </button>
            <button className="border border-white/30 bg-white/5 backdrop-blur-sm text-white px-8 py-4 text-[9px] tracking-[0.3em] uppercase font-bold hover:bg-white hover:text-black transition-all">
              Collect Fine Art Prints
            </button>
          </div>
        </div>
      </section>

      {/* 2. SIGNATURE WORKS */}
      <section className="bg-[#0D0D0D] py-24 md:py-32 px-10 md:px-20 text-white w-full">
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-0">
          <div className="w-full lg:w-1/2 md:pl-20 lg:pl-32 flex flex-col pt-0">
            <h2 className="font-serif text-3xl md:text-4xl italic tracking-wide leading-none">
              Signature Works
            </h2>
            
            <div className="mt-16 space-y-12">
              <p className="text-[12px] md:text-sm leading-[2.5] max-w-sm opacity-50 font-light">
                A curated selection of photographs captured across Africa’s landscapes — from quiet wildlife
                encounters to vast horizons beneath Mount Kilimanjaro.
              </p>
              
              <div className="flex items-center gap-6 group cursor-pointer pt-4">
                <span className="text-[10px] tracking-[0.4em] uppercase opacity-70 group-hover:opacity-100 transition-opacity">
                  View the Collection
                </span>
                <div className="h-[1px] w-16 bg-white/10 group-hover:w-24 group-hover:bg-white/40 transition-all duration-700"></div>
              </div>

              <div className="pt-12 hidden md:block">
                 <div className="relative w-44 h-60 md:w-52 md:h-72 rounded-t-full overflow-hidden border border-white/5 ring-1 ring-white/10">
                    <Image 
                      src="/images/gallery/birds.jpeg" 
                      alt="Bird" 
                      fill 
                      className="object-cover grayscale hover:grayscale-0 transition-all duration-1000 opacity-80" 
                    />
                 </div>
              </div>
            </div>
          </div>

          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end lg:pr-10">
            <div className="relative aspect-[4/5] w-full max-w-[500px] rounded-t-full overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] ring-1 ring-white/10">
              <Image 
                src="/images/gallery/coast.png" 
                alt="Coastal" 
                fill 
                className="object-cover opacity-90 hover:opacity-100 transition-opacity duration-700" 
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3. FROM THE FIELD (HORIZONTAL SLIDER) */}
      <section className="bg-[#F9F8F3] py-24 md:py-40">
        <div className="max-w-7xl mx-auto px-6 md:px-10 mb-16">
          <h2 className="font-serif text-4xl md:text-5xl mb-6 italic">From the Field</h2>
          <p className="text-[13px] md:text-sm leading-[2] opacity-70 max-w-3xl font-light">
            A selection of images that represent some of the most memorable moments from my journeys — 
            moments where light, wildlife, and landscape came together in perfect silence.
          </p>
        </div>
        
        <div className="relative flex items-center group">
          {/* Scroll Navigation Icons flanking the cards */}
          <button 
            onClick={() => scroll("left")} 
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
                    className="object-cover transition-transform duration-1000 group-hover/card:scale-105" 
                  />
                  
                  {/* Checkout Button on Hover */}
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
            className="absolute right-4 z-20 p-4 bg-white/80 backdrop-blur-md border border-black/5 hover:bg-black hover:text-white transition-all rounded-full hidden md:flex"
          >
            <ChevronRight size={24} strokeWidth={1} />
          </button>
        </div>
      </section>

      {/* 4. THE JOURNEY */}
      <section className="bg-white py-24 md:py-40 px-6 md:px-16 border-y border-zinc-100">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <div className="relative aspect-[3/4] overflow-hidden">
            <Image src="/images/gallery/journey.jpeg" alt="The Journey" fill className="object-cover" />
          </div>
          <div className="max-w-md space-y-8">
            <span className="text-[10px] uppercase tracking-[0.5em] text-zinc-400 font-medium">The Journey</span>
            <h3 className="font-serif text-4xl md:text-5xl italic leading-[1.15]">My work is inspired by the quiet presence of nature.</h3>
            <div className="space-y-6 text-[14px] leading-[2.2] text-zinc-500 font-light">
              <p>From the plains beneath Mount Kilimanjaro to distant coastlines, I photograph moments where the wild does not perform — it simply exists.</p>
              <p className="text-zinc-800 font-normal italic">Each photograph is a reminder of the beauty, strength, and quiet power of the natural world.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FINE ART PRINTS */}
      <section className="bg-[#1A1A1A] py-24 md:py-40 px-6 text-[#F9F8F3]">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-16 md:gap-24">
          <div className="w-full lg:w-3/5 bg-white p-8 md:p-14">
            <div className="relative aspect-[3/2] shadow-2xl">
              <Image src="/images/gallery/kilimanjaro.png" alt="Kilimanjaro Silence" fill className="object-cover" />
            </div>
          </div>
          <div className="w-full lg:w-2/5 space-y-10">
            <h2 className="font-serif text-4xl md:text-5xl italic">Fine Art Prints</h2>
            <div className="space-y-6 text-[15px] leading-loose opacity-70 font-light">
              <p>Each photograph is available as a carefully produced fine art print.</p>
              <p>Printed on museum-quality paper and available in limited editions, these pieces are created for collectors who wish to bring a piece of the wild into their space.</p>
            </div>
            <button className="border border-white/20 px-12 py-5 text-[9px] uppercase tracking-[0.4em] hover:bg-white hover:text-black transition-all duration-500">
              Collect a Print
            </button>
          </div>
        </div>
      </section>

      {/* 6. FINAL SECTION - Balanced & Airy */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden text-center px-8">
        <Image 
          src="/images/gallery/elephants_walking.png" 
          alt="Final Scene" 
          fill 
          className="object-cover brightness-[0.5]" 
          priority
        />
        
        {/* max-w-4xl gives the text room to breathe without being too wide */}
        <div className="relative z-10 max-w-4xl space-y-10 text-white flex flex-col items-center">
           
           {/* Heading scaled back to match Hero/Signature levels */}
           <h2 className="font-serif text-3xl md:text-5xl italic leading-tight tracking-wide">
             Bring the Wild Into Your Space
           </h2>
           
           {/* Body text returned to a clean 14px-15px range for a lighter feel */}
           <p className="text-[14px] md:text-[15px] leading-[2.2] opacity-80 max-w-xl mx-auto font-light tracking-[0.02em]">
             Photography has the power to transport us — to a distant horizon, a quiet moment with wildlife, 
             or the feeling of standing beneath a vast sky. My hope is that these images bring that same 
             sense of wonder into your home.
           </p>
           
           {/* Button with clear separation but standard sizing */}
           <div className="pt-4">
             <button className="bg-white text-black px-12 py-5 text-[10px] uppercase tracking-[0.5em] font-bold hover:bg-[#F9F8F3] transition-all duration-500 shadow-xl">
               Explore the Gallery
             </button>
           </div>
        </div>
      </section>

      {/* FOOTER (RESTORING EXACT LINKS AND ICON) */}
      <footer className="bg-[#0D0D0D] py-24 text-[#F9F8F3] px-6">
         <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
            <div className="font-serif text-3xl uppercase tracking-widest font-bold mb-4">ISOI LUSEKA</div>
            <p className="text-[10px] uppercase tracking-[0.4em] opacity-40 mb-2 font-medium">Wildlife & Landscape Photographer</p>
            <p className="text-[10px] uppercase tracking-[0.4em] opacity-40 mb-12">Guernsey | Kenya</p>
            
            <div className="flex flex-wrap justify-center gap-8 text-[10px] uppercase tracking-[0.3em] font-light opacity-60 mb-12">
               <a href="#" className="hover:opacity-100 transition-opacity">Gallery</a>
               <a href="#" className="hover:opacity-100 transition-opacity">Fine Art Prints</a>
               <a href="#" className="hover:opacity-100 transition-opacity">About</a>
               <a href="#" className="hover:opacity-100 transition-opacity">Contact</a>
               <a href="#" className="flex items-center gap-2 hover:opacity-100 transition-opacity"><Instagram size={14} /> Instagram</a>
            </div>
            
            <div className="text-[8px] opacity-10 tracking-[0.2em] uppercase">© 2026 ISOI LUSEKA. ALL RIGHTS RESERVED.</div>
         </div>
      </footer>
    </div>
  );
}