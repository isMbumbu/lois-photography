"use client";

import React, { useEffect, useCallback, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { X, ArrowRight, ShieldCheck, Lock, ScanEye, CloudOff } from "lucide-react";

interface PhotoDetailOverlayProps {
  photo: {
    id: string | number;
    url: string;
    title: string;
    category?: string;
    description?: string;
    price?: string | number;
    amount?: string | number;
    currency?: string;
  };
  onClose: () => void;
}

const parseMoney = (value: string | number | undefined) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount : null;
};

const PhotoDetailOverlay = ({ photo, onClose }: PhotoDetailOverlayProps) => {
  const router = useRouter();
  const [isLoaded, setIsLoaded] = useState(false);
  
  const currency = photo.currency || "KES";
  const basePrice = parseMoney(photo.price ?? photo.amount);
  const formattedBasePrice = basePrice === null
    ? "Price unavailable"
    : `${currency} ${basePrice.toLocaleString()}`;

  // 1. SECURITY HANDLERS
  const blockEvents = useCallback((e: any) => {
    e.preventDefault();
    return false;
  }, []);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    // Block context menu, copy, and drag
    document.addEventListener("contextmenu", blockEvents);
    document.addEventListener("copy", blockEvents);
    document.addEventListener("dragstart", blockEvents);

    return () => {
      document.body.style.overflow = "unset";
      document.removeEventListener("contextmenu", blockEvents);
      document.removeEventListener("copy", blockEvents);
      document.removeEventListener("dragstart", blockEvents);
    };
  }, [blockEvents]);

  const handleCheckout = () => {
    router.push(`/checkout?photo_id=${encodeURIComponent(String(photo.id))}`);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-[#050505] flex items-center justify-center overflow-hidden selection:none">
      
      {/* BACKGROUND AMBIENCE */}
      <div className="absolute inset-0 opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-white/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-white/5 blur-[120px] rounded-full" />
      </div>

      {/* TOP NAVIGATION */}
      <nav className="absolute top-0 left-0 w-full p-6 md:p-10 flex justify-between items-center z-[250]">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-3 px-4 py-2 bg-white/5 backdrop-blur-md border border-white/10 rounded-full">
            <Lock size={10} className="text-white/40" />
            <span className="text-[7px] uppercase tracking-[0.6em] text-white/60 font-bold whitespace-nowrap">Protected Preview Mode</span>
          </div>
          <div className="hidden md:flex items-center gap-2 text-white/20">
             <CloudOff size={12} />
             <span className="text-[7px] uppercase tracking-[0.4em]">Downloads Disabled</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="group relative flex items-center gap-4 text-white/40 hover:text-white transition-all duration-500"
        >
          <span className="text-[8px] uppercase tracking-[1em] opacity-0 group-hover:opacity-100 translate-x-4 group-hover:translate-x-0 transition-all font-bold">Exit Gallery</span>
          <div className="w-10 h-10 flex items-center justify-center border border-white/10 group-hover:border-white/40 rounded-full transition-colors">
             <X size={20} strokeWidth={1} className="group-hover:rotate-90 transition-transform duration-500" />
          </div>
        </button>
      </nav>

      <div className="flex flex-col lg:flex-row w-full h-full">
        
        {/* LEFT: VISUAL ASSET SECTION */}
        <section className="relative w-full lg:w-[60%] h-[45vh] lg:h-full bg-[#080808] flex items-center justify-center p-6 lg:p-24 overflow-hidden border-b lg:border-b-0 lg:border-r border-white/5">
          
          {/* Subtle Watermark Mesh */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none overflow-hidden flex flex-wrap gap-20 p-10">
             {Array.from({ length: 12 }).map((_, i) => (
               <span key={i} className="text-[10px] uppercase tracking-[1.5em] -rotate-45 whitespace-nowrap font-bold">Authentic Archive</span>
             ))}
          </div>

          <div className="relative w-full h-full max-w-6xl transition-transform duration-1000 ease-out">
            <Image
              src={photo.url}
              alt={photo.title}
              fill
              priority
              unoptimized
              onLoadingComplete={() => setIsLoaded(true)}
              className={`object-contain transition-all duration-1000 ease-in-out select-none
                ${isLoaded ? 'opacity-100 scale-100 blur-0' : 'opacity-0 scale-105 blur-2xl'}
              `}
              draggable={false}
            />
            
            {/* The Guard Layer - Invisible overlay to prevent interaction */}
            <div className="absolute inset-0 z-50 cursor-crosshair select-none" />
            
            {/* Glossy Reflection Overlay */}
            <div className="absolute inset-0 z-40 pointer-events-none bg-gradient-to-tr from-transparent via-white/[0.02] to-transparent opacity-50" />
          </div>

          {/* Side Branding */}
          <div className="absolute bottom-10 left-10 z-40 hidden lg:flex items-center gap-4">
             <div className="h-[1px] w-8 bg-white/20" />
             <p className="text-[7px] uppercase tracking-[1em] text-white/20 font-light">Fine Art Digital Proof</p>
          </div>
        </section>

        {/* RIGHT: CURATED INFO SECTION */}
        <section className="w-full lg:w-[40%] h-full bg-[#050505] flex flex-col justify-between p-8 md:p-16 lg:p-20 relative overflow-y-auto no-scrollbar">
          
          <div className="space-y-12 animate-fadeInUp">
            <header className="space-y-6">
              <div className="flex items-center gap-3">
                <ScanEye size={14} className="text-white/20" />
                <span className="text-[9px] uppercase tracking-[0.8em] text-white/30 font-black">
                  {photo.category || "General Collection"}
                </span>
              </div>
              <h2 className="font-serif text-5xl md:text-7xl lg:text-8xl italic font-extralight tracking-tight text-white leading-[0.9]">
                {photo.title}
              </h2>
            </header>

            {photo.description && (
              <div className="space-y-6 pt-4 border-t border-white/5">
                <h4 className="text-[8px] uppercase tracking-[0.5em] text-white/20 font-bold italic">Curator's Note</h4>
                <p className="font-serif text-lg md:text-xl leading-relaxed text-white/70 italic font-extralight antialiased">
                  &ldquo;{photo.description.trim()}&rdquo;
                </p>
              </div>
            )}

            <div className="space-y-10 pt-8">
              <div className="flex justify-between items-end border-b border-white/10 pb-8">
                <div className="space-y-3">
                  <span className="text-[8px] uppercase tracking-[0.8em] text-white/40 font-bold">Acquisition Value</span>
                  <p className="font-serif text-4xl text-white font-light tracking-tighter">
                    {formattedBasePrice}
                  </p>
                </div>
                <div className="text-right hidden sm:block">
                  <p className="text-[8px] uppercase tracking-[0.3em] text-white/30 font-bold leading-loose">Serial No.</p>
                  <p className="text-[10px] font-mono text-white/60">#{String(photo.id).padStart(6, "0")}</p>
                </div>
              </div>

              {/* ACTION AREA */}
              <div className="space-y-6">
                <div className="p-6 bg-white/[0.02] border border-white/5 rounded-sm">
                   <p className="text-[9px] text-white/40 leading-relaxed uppercase tracking-widest">
                     Prints are produced on museum-grade archival paper. Hand-signed certificates included.
                   </p>
                </div>
                
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full group py-8 transition-all duration-700 relative overflow-hidden bg-white text-black hover:bg-transparent hover:text-white border border-white"
                >
                  <div className="relative z-10 flex items-center justify-center gap-4 text-[10px] font-black uppercase tracking-[0.8em]">
                    <span>Secure Checkout</span>
                    <ArrowRight size={16} className="transition-transform duration-500 group-hover:translate-x-2" />
                  </div>
                </button>
              </div>
            </div>
          </div>

          <footer className="mt-20 pt-10 border-t border-white/5 flex justify-between items-center opacity-30">
             <ShieldCheck size={16} strokeWidth={1} />
             <span className="text-[7px] uppercase tracking-[0.5em]">ISOI LUSEKA — ALL RIGHTS RESERVED</span>
          </footer>
        </section>
      </div>

      <style jsx global>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeInUp { animation: fadeInUp 1.8s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        
        /* Disable text selection across the whole overlay */
        .selection-none {
          -webkit-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
          user-select: none;
        }

        @media print {
          body { display: none !important; }
        }
      `}</style>
    </div>
  );
};

export default PhotoDetailOverlay;