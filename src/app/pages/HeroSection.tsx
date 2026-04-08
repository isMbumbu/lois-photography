"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { getImageUrl } from "@/services/api";

const HeroSection: React.FC = () => {

  return (
    <section className="relative min-h-[100svh] w-full flex flex-col bg-[#050505] overflow-hidden">
      
      {/* 1. TEXTURE & GRAIN */}
      <div className="absolute inset-0 z-40 pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* 2. TOP GRADIENT (The Shelf) - This makes white text pop against light skies */}
      <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-black/60 via-black/20 to-transparent z-10 pointer-events-none" />

      {/* 3. BACKGROUND */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="relative w-full h-full animate-mobilePan transition-transform">
            <Image
              src={getImageUrl("hero-safari-1775630296.jpeg")}
              alt="Elephant Safari"
              fill
              unoptimized
              priority
              quality={100}
              className="object-cover object-[98%_center] md:object-center saturate-[1.05] contrast-[1.02]"
            />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/30 to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent z-10" />
      </div>

      {/* 4. HERO CONTENT - Increased pt-40 to give the Nav breathing room */}
      <div className="relative z-20 flex-1 flex flex-col justify-center px-8 md:px-24 pt-40 pb-12">
        <div className="max-w-4xl space-y-12 md:space-y-16">
          <div className="space-y-6">
            <p className="text-white/30 uppercase tracking-[0.6em] text-[8px] md:text-[9px] font-bold animate-fadeIn">
              EST. 2025 — Nairobi, Kenya
            </p>
            <h1 className="font-serif text-white text-[10vw] sm:text-5xl md:text-7xl leading-[1.15] font-extralight tracking-tight drop-shadow-2xl">
              Capturing the <span className="italic font-normal">quiet power</span> <br />
              of the wild <span className="font-sans font-thin text-2xl md:text-5xl opacity-20 mx-2">&</span> <br />
              the depth of landscapes.
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row gap-6">
            <Link 
              href="/pages/gallery" 
              className="px-12 py-5 bg-white text-black text-[10px] tracking-[0.4em] font-bold uppercase transition-all hover:bg-neutral-200 active:scale-95 shadow-2xl text-center"
            >
               Explore Gallery
            </Link>
            <button className="px-12 py-5 border border-white/20 text-white text-[10px] tracking-[0.4em] font-bold uppercase backdrop-blur-md hover:bg-white/10 active:scale-95 transition-all">
               Fine Art Prints
            </button>
          </div>
        </div>
      </div>

      {/* 5. FOOTER DETAIL */}
      <div className="relative z-20 px-8 md:px-20 py-12 flex justify-between items-end border-t border-white/5 shrink-0">
          <div className="hidden md:block space-y-2">
             <p className="text-[7px] tracking-[0.5em] uppercase text-white/20 font-bold">Series 01</p>
             <p className="text-[10px] tracking-[0.2em] uppercase text-white/40 font-medium italic">Amboseli Horizons</p>
          </div>
          <div className="flex flex-col items-center gap-6 mx-auto md:mx-0">
             <div className="w-[1px] h-16 bg-gradient-to-b from-white/30 to-transparent"></div>
             <span className="text-[7px] tracking-[0.6em] uppercase text-white/20 font-bold rotate-180 [writing-mode:vertical-lr]">Scroll</span>
          </div>
      </div>

      <style jsx global>{`
        @keyframes mobilePan {
          0% { transform: scale(1) translateX(0); }
          50% { transform: scale(1.05) translateX(-2%); }
          100% { transform: scale(1) translateX(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-mobilePan { animation: mobilePan 40s ease-in-out infinite; will-change: transform; }
        .animate-fadeIn { animation: fadeIn 1.5s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
      `}</style>
    </section>
  );
};

export default HeroSection;