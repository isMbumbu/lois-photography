"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { X, Check, Loader2, ArrowRight, ShieldCheck } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { addToCart } from "@/lib/features/cartSlice";
import { motion } from "framer-motion";

interface PhotoDetailOverlayProps {
  photo: any;
  onClose: () => void;
}

const PhotoDetailOverlay = ({ photo, onClose }: PhotoDetailOverlayProps) => {
  const [adding, setAdding] = useState(false);
  const dispatch = useAppDispatch();
  const { items: cartItems } = useAppSelector((state) => state.cart);

  const isAlreadyInCart = cartItems.some(item => item.id === String(photo.id));

  // Lock body scroll when overlay is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, []);

  const handleAddToCart = () => {
    setAdding(true);
    setTimeout(() => {
      dispatch(addToCart({
        id: String(photo.id),
        title: photo.title,
        price: 45000,
        src: photo.url,
        category: photo.category
      }));
      setAdding(false);
    }, 800);
  };

  return (
    <div className="fixed inset-0 z-[200] bg-[#050505] flex items-center justify-center overflow-hidden">
      
      {/* 1. SECURE EXIT CONTROL */}
      <nav className="absolute top-0 left-0 w-full p-8 md:p-12 flex justify-between items-center z-[250] pointer-events-none">
        <div className="flex items-center gap-4 opacity-20 pointer-events-none">
          <ShieldCheck size={12} strokeWidth={1} className="text-white" />
          <span className="text-[8px] uppercase tracking-[0.8em] text-white font-bold">Encrypted Archive</span>
        </div>
        <button 
          onClick={onClose}
          className="pointer-events-auto group flex items-center gap-6 text-white/30 hover:text-white transition-all duration-700"
        >
          <span className="text-[9px] uppercase tracking-[1em] opacity-0 group-hover:opacity-100 -translate-x-4 group-hover:translate-x-0 transition-all font-bold">Close</span>
          <div className="relative w-8 h-8 flex items-center justify-center">
             <X size={32} strokeWidth={1} className="transition-transform duration-700 group-hover:rotate-90" />
          </div>
        </button>
      </nav>

      <div className="flex flex-col lg:flex-row w-full h-full">
        
        {/* 2. VISUAL CANVAS (Left Side) */}
        <section className="relative w-full lg:w-[55%] h-[50vh] lg:h-full bg-[#080808] flex items-center justify-center p-4 lg:p-20 overflow-hidden">
          {/* Animated Background Text */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20vw] font-serif italic text-white/[0.02] whitespace-nowrap pointer-events-none">
            {photo.category}
          </div>

          <div className="relative w-full h-full max-w-4xl shadow-2xl">
            <Image
              src={photo.url}
              alt={photo.title}
              fill
              priority
              unoptimized
              className="object-contain lg:object-cover animate-imageReveal"
            />
            {/* Invisible Security Plate */}
            <div 
              className="absolute inset-0 z-30 cursor-crosshair" 
              onContextMenu={(e) => e.preventDefault()}
              onDragStart={(e) => e.preventDefault()}
            />
          </div>
          
          <div className="absolute bottom-12 left-12 z-40 hidden lg:block overflow-hidden">
            <p className="text-[9px] uppercase tracking-[1.2em] text-white/10 -rotate-90 origin-left whitespace-nowrap font-light">
              Isoi Luseka — Fine Art Photography
            </p>
          </div>
        </section>

        {/* 3. DOCUMENTATION (Right Side) */}
        <section className="w-full lg:w-[45%] h-full bg-[#050505] flex items-center justify-center p-8 md:p-16 lg:p-24 relative overflow-y-auto no-scrollbar border-l border-white/5">
          <div className="max-w-lg w-full space-y-20 animate-contentReveal py-12 lg:py-0">
            
            <header className="space-y-12">
              <div className="space-y-4">
                <p className="text-[10px] uppercase tracking-[1em] text-white/30 font-bold">
                  {photo.category} // Collection
                </p>
                <div className="w-16 h-[1px] bg-white/10" />
              </div>

              <div className="space-y-2">
                <h2 className="font-serif text-5xl md:text-7xl lg:text-8xl italic font-extralight tracking-tighter text-white leading-none">
                  {photo.title}
                </h2>
                <div className="flex justify-between items-center pt-6">
                   <span className="text-[8px] text-white/20 tracking-[0.5em] font-medium uppercase italic">Ref. {String(photo.id).padStart(4, '0')}</span>
                   <div className="h-[1px] w-24 bg-white/5" />
                </div>
              </div>
            </header>

            {/* Dynamic Manifesto */}
            {photo.description && (
              <div className="space-y-8 relative">
                <div className="absolute -left-8 top-0 h-full w-[1px] bg-gradient-to-b from-white/20 via-white/5 to-transparent" />
                <h4 className="text-[8px] uppercase tracking-[0.6em] text-white/20 font-black">Artist Statement</h4>
                <p className="font-serif text-xl md:text-2xl lg:text-3xl leading-snug text-white/80 italic font-extralight antialiased">
                  "{photo.description.trim()}"
                </p>
              </div>
            )}

            {/* Acquisition Interface */}
            <div className="pt-8 space-y-16">
              <div className="flex justify-between items-end border-b border-white/5 pb-10">
                <div className="space-y-3">
                  <span className="text-[8px] uppercase tracking-[0.8em] text-white/20 font-bold">Valuation</span>
                  <p className="font-serif text-4xl lg:text-5xl text-white font-light tracking-tighter">
                    KES 45,000
                  </p>
                </div>
                <div className="text-right space-y-1">
                    <p className="text-[9px] uppercase tracking-[0.4em] text-white/40">Museum Standard</p>
                    <p className="text-[8px] uppercase tracking-[0.3em] text-white/10 font-bold">Certificate Included</p>
                </div>
              </div>

              <button 
                onClick={handleAddToCart}
                disabled={isAlreadyInCart || adding}
                className={`w-full group py-10 transition-all duration-1000 relative overflow-hidden border ${
                  isAlreadyInCart 
                  ? "bg-white text-black border-white" 
                  : "bg-transparent text-white border-white/10 hover:border-white/60"
                }`}
              >
                <div className="relative z-10 flex items-center justify-center gap-10 text-[10px] font-black uppercase tracking-[0.8em]">
                  {adding ? (
                    <Loader2 size={18} className="animate-spin text-white/50" />
                  ) : isAlreadyInCart ? (
                    <div className="flex items-center gap-4">
                      <Check size={18} strokeWidth={1} />
                      <span>In Private Collection</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4 translate-x-4 group-hover:translate-x-0 transition-all duration-700">
                      <span>Acquire Work</span>
                      <ArrowRight size={18} strokeWidth={1} className="opacity-0 group-hover:opacity-100 -translate-x-10 group-hover:translate-x-0 transition-all duration-700" />
                    </div>
                  )}
                </div>
              </button>
            </div>
          </div>
        </section>
      </div>

      <style jsx global>{`
        @keyframes imageReveal {
          from { opacity: 0; filter: grayscale(100%) brightness(0.2); transform: scale(1.05); }
          to { opacity: 1; filter: grayscale(0%) brightness(1); transform: scale(1); }
        }
        @keyframes contentReveal {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-imageReveal { animation: imageReveal 3s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-contentReveal { animation: contentReveal 2.2s cubic-bezier(0.16, 1, 0.3, 1) 0.4s forwards; opacity: 0; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
};

export default PhotoDetailOverlay;