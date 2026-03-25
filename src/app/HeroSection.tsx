"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Search, ShoppingBag, Menu, X, User } from "lucide-react";

const HeroSection: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

  return (
    <section className="relative h-[100svh] w-full flex flex-col bg-[#050505] overflow-hidden">
      
      {/* 1. TEXTURE OVERLAY */}
      <div className="absolute inset-0 z-40 pointer-events-none opacity-[0.04] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* NAVBAR */}
      <nav className="relative z-50 flex justify-between items-center px-6 md:px-20 py-8 md:py-10 text-white">
        <div className="font-serif text-xl md:text-2xl tracking-tighter italic font-semibold cursor-pointer">
          Isoi Luseka.
        </div>

        <div className="hidden lg:flex gap-10 text-[9px] uppercase tracking-[0.4em] opacity-40 font-bold">
          {["Featured", "Wildlife", "Landscapes", "Prints", "Contact"].map((item) => (
            <a key={item} href="#" className="hover:opacity-100 transition-opacity underline-offset-8 hover:underline decoration-white/20">
              {item}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-4 md:gap-8">
          <div className="flex items-center gap-4 md:gap-6 md:pr-4 md:border-r border-white/10">
            <Search size={18} strokeWidth={1.5} className="opacity-50 hover:opacity-100 transition-opacity" />
            <ShoppingBag size={18} strokeWidth={1.5} className="opacity-50 hover:opacity-100 transition-opacity" />
          </div>
          
          <div className="hidden md:flex items-center gap-3 cursor-pointer group">
             <User size={18} strokeWidth={1.5} className="opacity-40 group-hover:opacity-100 transition-opacity" />
             <span className="text-[8px] tracking-[0.3em] uppercase font-bold opacity-30 group-hover:opacity-100 transition-all">
                Client Access
             </span>
          </div>

          <button className="lg:hidden opacity-70" onClick={() => setIsMenuOpen(true)}>
            <Menu size={24} strokeWidth={1.5} />
          </button>
        </div>
      </nav>

      {/* MOBILE MENU */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[70] bg-black flex flex-col text-white lg:hidden animate-fadeIn">
          <div className="flex justify-between items-center p-8">
            <div className="font-serif text-xl italic tracking-tighter">Isoi Luseka.</div>
            <button onClick={() => setIsMenuOpen(false)}>
              <X size={32} strokeWidth={1} />
            </button>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center gap-10 text-4xl font-serif italic tracking-tight">
            {["Featured", "Wildlife", "Landscapes", "Prints", "Contact"].map((link) => (
              <a key={link} href="#" onClick={() => setIsMenuOpen(false)} className="active:opacity-50">
                {link}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* BACKGROUND & DYNAMIC PANNING */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {/* The 'Pan' Wrapper: Now faster and smoother */}
        <div className="relative w-full h-full scale-[1.3] md:scale-100 animate-mobilePan transition-transform duration-1000">
            <Image
              src={`${IMAGE_BASE}/hero-safari.jpeg`}
              alt="Elephant Safari"
              fill
              priority
              quality={100}
              className="object-cover object-center saturate-[1.1] contrast-[1.05]"
            />
        </div>

        {/* Improved Masking: Lighter on top to show the sky, darker on left for text */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/30 z-10" />
      </div>

      {/* HERO CONTENT */}
      <div className="relative z-20 flex-1 flex flex-col justify-center px-8 md:px-24 pb-20">
        <div className="max-w-4xl space-y-10">
          <div className="space-y-4">
            <p className="text-white/40 uppercase tracking-[0.5em] text-[8px] md:text-[9px] font-bold animate-fadeIn">
              EST. 2025 — Nairobi, Kenya
            </p>
            <h1 className="font-serif text-white text-[10vw] sm:text-5xl md:text-7xl leading-[1.1] font-extralight tracking-tight drop-shadow-2xl">
              Capturing the <span className="italic font-normal">quiet power</span> <br />
              of the wild <span className="font-sans font-thin text-2xl md:text-5xl opacity-20 mx-1">&</span> <br />
              the depth of landscapes.
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 pt-4 md:pt-6">
            <button className="px-10 py-5 bg-white text-black text-[10px] tracking-[0.4em] font-bold uppercase transition-all active:scale-95 shadow-2xl">
               Explore Gallery
            </button>
            <button className="px-10 py-5 border border-white/20 text-white text-[10px] tracking-[0.4em] font-bold uppercase backdrop-blur-md hover:bg-white/10 active:scale-95 transition-all">
               Fine Art Prints
            </button>
          </div>
        </div>
      </div>

      {/* SCROLL INDICATOR / FOOTER DETAIL */}
      <div className="relative z-20 px-8 md:px-20 py-10 flex justify-between items-end border-t border-white/5">
          <div className="hidden md:block space-y-1">
             <p className="text-[7px] tracking-[0.4em] uppercase text-white/20 font-bold">Series 01</p>
             <p className="text-[9px] tracking-[0.2em] uppercase text-white/50 font-medium italic">Amboseli Horizons</p>
          </div>
          <div className="flex flex-col items-center gap-4 mx-auto md:mx-0">
             <div className="w-[1px] h-12 bg-gradient-to-b from-white/40 to-transparent"></div>
             <span className="text-[7px] tracking-[0.5em] uppercase text-white/30 font-bold rotate-180 [writing-mode:vertical-lr]">Scroll</span>
          </div>
      </div>

      {/* FASTER & SMOOTHER ANIMATION KEYFRAMES */}
      <style jsx global>{`
        @keyframes mobilePan {
          0% { transform: translateX(-8%) scale(1.3) translateZ(0); }
          50% { transform: translateX(8%) scale(1.4) translateZ(0); }
          100% { transform: translateX(-8%) scale(1.3) translateZ(0); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-mobilePan {
          /* Increased speed to 12s for a better feel on mobile */
          animation: mobilePan 12s ease-in-out infinite;
          will-change: transform;
        }

        .animate-fadeIn {
          animation: fadeIn 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
      `}</style>
    </section>
  );
};

export default HeroSection;