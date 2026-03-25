"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Search, ShoppingBag, Menu, X, User } from "lucide-react";

const HeroSection: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

  return (
    <section className="relative h-screen w-full flex flex-col bg-[#050505] overflow-hidden">
      
      {/* 1. GLOBAL FILM GRAIN OVERLAY (Optional but adds 'Texture') */}
      <div className="absolute inset-0 z-40 pointer-events-none opacity-[0.03] bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      {/* NAVBAR */}
      <nav className="relative z-50 flex justify-between items-center px-8 md:px-20 py-10 text-white">
        <div className="font-serif text-2xl tracking-tighter italic font-semibold hover:opacity-70 transition-opacity cursor-pointer">
          Isoi Luseka.
        </div>

        <div className="hidden lg:flex gap-10 text-[10px] uppercase tracking-[0.3em] opacity-50 font-medium">
          {["Featured", "Wildlife", "Landscapes", "Prints", "Contact"].map((item) => (
            <a key={item} href="#" className="hover:opacity-100 hover:text-white transition-all">
              {item}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-8">
          <div className="flex items-center gap-6 pr-4 border-r border-white/10">
            <Search size={18} strokeWidth={1} className="cursor-pointer opacity-50 hover:opacity-100 transition-opacity" />
            <ShoppingBag size={18} strokeWidth={1} className="cursor-pointer opacity-50 hover:opacity-100 transition-opacity" />
          </div>
          
          {/* LOGIN ACTION */}
          <div className="flex items-center gap-3 cursor-pointer group">
             <User size={18} strokeWidth={1} className="opacity-50 group-hover:opacity-100 transition-opacity" />
             <span className="hidden sm:block text-[9px] tracking-[0.2em] uppercase font-bold opacity-40 group-hover:opacity-100 transition-all">
                Client Access
             </span>
          </div>

          <button
            className="lg:hidden opacity-50 hover:opacity-100"
            onClick={() => setIsMenuOpen(true)}
          >
            <Menu size={26} strokeWidth={1} />
          </button>
        </div>
      </nav>

      {/* MOBILE MENU */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[70] bg-[#0a0a0a] flex flex-col text-white lg:hidden">
          <div className="flex justify-between items-center p-8 border-b border-white/5">
            <div className="font-serif text-xl italic">Isoi Luseka.</div>
            <button onClick={() => setIsMenuOpen(false)}>
              <X size={32} strokeWidth={1} />
            </button>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center gap-8 text-3xl font-serif italic">
            {["Featured", "Wildlife", "Landscapes", "Archive", "Contact"].map((link) => (
              <a key={link} href="#" className="hover:text-gray-400" onClick={() => setIsMenuOpen(false)}>
                {link}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* BACKGROUND & MASKING */}
      <div className="absolute inset-0 z-0">
        {/* Animated Wrapper for Mobile */}
        <div className="relative w-full h-full scale-125 sm:scale-100 animate-mobilePan sm:animate-none">
            <Image
              src={`${IMAGE_BASE}/hero-safari.jpeg`}
              alt="Elephant Safari"
              fill
              priority
              quality={95}
              sizes="100vw"
              className="object-cover object-center grayscale-[20%] brightness-90"
            />
        </div>

        {/* 10/10 Editorial Gradient Mask */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/20 z-10" />

        {/* Anti-Theft Layer */}
        <div className="absolute inset-0 z-30" onContextMenu={(e) => e.preventDefault()} />
      </div>

      {/* CONTENT LAYOUT */}
      <div className="relative z-20 flex-1 flex flex-col justify-center px-8 md:px-24">
        <div className="max-w-4xl space-y-8">
          
          <div className="space-y-2">
            <p className="text-white/40 uppercase tracking-[0.5em] text-[9px] font-bold animate-fadeIn">
              EST. 2025 — Nairobi, Kenya
            </p>
            <h1 className="font-serif text-white text-4xl sm:text-5xl md:text-7xl leading-[1.1] font-extralight tracking-tight">
              Capturing the <span className="italic font-normal">quiet power</span> <br />
              of the wild <span className="font-sans font-thin text-2xl md:text-5xl opacity-30 mx-2">&</span> <br />
              the depth of landscapes.
            </h1>
          </div>

          <div className="flex flex-col sm:flex-row gap-6 pt-6">
            <button className="relative group px-10 py-4 bg-white text-black text-[10px] tracking-[0.3em] font-bold uppercase transition-all hover:bg-transparent hover:text-white border border-white">
               Explore Gallery
            </button>
            <button className="px-10 py-4 border border-white/20 text-white text-[10px] tracking-[0.3em] font-bold uppercase backdrop-blur-sm hover:bg-white/10 transition-all">
               Fine Art Prints
            </button>
          </div>

        </div>
      </div>

      {/* FOOTER DETAIL */}
      <div className="relative z-20 p-8 md:p-16 flex justify-between items-end">
          <div className="hidden md:block space-y-1">
             <p className="text-[8px] uppercase tracking-widest text-white/30">Current Series</p>
             <p className="text-[10px] uppercase tracking-widest text-white/60 font-medium italic">The Dust of Amboseli</p>
          </div>
          <div className="text-[9px] uppercase tracking-[0.4em] text-white/20">
             © 2026 ISOI LUSEKA
          </div>
      </div>

      {/* SCOPED ANIMATIONS */}
      <style jsx global>{`
        @keyframes mobilePan {
          0% { transform: translateX(-10%) scale(1.25); }
          50% { transform: translateX(10%) scale(1.25); }
          100% { transform: translateX(-10%) scale(1.25); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @media (max-width: 640px) {
          .animate-mobilePan {
            animation: mobilePan 40s ease-in-out infinite;
          }
        }
        .animate-fadeIn {
          animation: fadeIn 1.5s ease-out forwards;
        }
      `}</style>
    </section>
  );
};

export default HeroSection;