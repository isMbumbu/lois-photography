"use client";

import React, { useState } from "react";
import Image from "next/image";
import { X, ShoppingCart, Check, Loader2, ArrowRight } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { addToCart } from "@/lib/features/cartSlice";

interface PhotoDetailOverlayProps {
  photo: any;
  onClose: () => void;
}

const PhotoDetailOverlay = ({ photo, onClose }: PhotoDetailOverlayProps) => {
  const [adding, setAdding] = useState(false);
  const dispatch = useAppDispatch();
  const { items: cartItems } = useAppSelector((state) => state.cart);

  const isAlreadyInCart = cartItems.some(item => item.id === String(photo.id));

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
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-[100] bg-[#050505] flex items-center justify-center overflow-hidden animate-in fade-in duration-700">
      {/* Exit Control */}
      <button 
        onClick={onClose}
        className="absolute top-10 right-10 z-[120] text-white/30 hover:text-white transition-all duration-500 group flex items-center gap-6"
      >
        <span className="text-[8px] uppercase tracking-[0.8em] opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">Exit Archive</span>
        <X size={28} strokeWidth={1} />
      </button>

      <div className="flex flex-col lg:flex-row w-full h-full">
        
        {/* Visual Canvas */}
        <div className="relative w-full lg:w-1/2 h-[45vh] lg:h-full bg-[#080808] overflow-hidden">
          <Image
            src={photo.url}
            alt={photo.title}
            fill
            priority
            unoptimized
            draggable={false}
            className="object-cover transition-transform duration-[3s] hover:scale-105 animate-imageReveal"
          />
          <div className="absolute inset-0 z-10" onContextMenu={(e) => e.preventDefault()} />
          
          <div className="absolute bottom-16 left-12 z-20 hidden lg:block">
            <p className="text-[9px] uppercase tracking-[1.2em] text-white/20 -rotate-90 origin-left whitespace-nowrap font-light">
              © ISOI LUSEKA — NAIROBI, KENYA
            </p>
          </div>
        </div>

        {/* Documentation & Acquisition */}
        <div className="w-full lg:w-1/2 h-full bg-[#050505] flex items-center justify-center p-8 md:p-16 lg:p-28 relative overflow-y-auto no-scrollbar">
          <div className="max-w-xl w-full space-y-16 animate-contentReveal py-20 lg:py-0">
            
            <header className="space-y-10">
              <div className="space-y-3">
                {/* Dynamically fetching category with a cleaner lead-in */}
                <p className="text-[10px] uppercase tracking-[0.8em] text-white/50 font-semibold italic">
                  Series: {photo.category}
                </p>
                <div className="w-12 h-[1px] bg-white/20" />
              </div>

              <h2 className="font-serif text-5xl md:text-8xl italic font-extralight tracking-tighter text-white leading-[0.8] py-2">
                {photo.title}
              </h2>
              
              <div className="flex items-center gap-8">
                 <span className="text-[9px] text-white/20 tracking-[0.6em] font-mono uppercase">Catalogue Reference #{String(photo.id).padStart(4, '0')}</span>
                 <div className="h-[1px] flex-1 bg-white/5" />
              </div>
            </header>

            {/* Dynamically fetching description - no hardcoded fallbacks */}
            {photo.description && (
              <section className="space-y-6">
                <h4 className="text-[9px] uppercase tracking-[0.5em] text-white/30 font-bold border-l border-white/20 pl-4">
                  Manifesto
                </h4>
                <p className="font-serif text-xl md:text-2xl leading-relaxed text-white/70 italic font-extralight antialiased">
                  {photo.description}
                </p>
              </section>
            )}

            <div className="pt-10 space-y-12">
              <div className="flex justify-between items-end border-b border-white/5 pb-8">
                <div className="space-y-2">
                  <span className="text-[8px] uppercase tracking-[0.6em] text-white/20 font-bold">Collector's Valuation</span>
                  <p className="font-serif text-4xl text-white font-light tracking-tight">KES 45,000</p>
                </div>
                <div className="text-right">
                    <p className="text-[9px] uppercase tracking-[0.3em] text-white/40">Museum Grade</p>
                    <p className="text-[9px] uppercase tracking-[0.2em] text-white/20 italic font-serif">Ltd. Edition Archive</p>
                </div>
              </div>

              <button 
                onClick={handleAddToCart}
                disabled={isAlreadyInCart || adding}
                className={`w-full group py-8 transition-all duration-1000 overflow-hidden relative border ${
                  isAlreadyInCart 
                  ? "bg-white text-black border-white" 
                  : "bg-transparent text-white border-white/10 hover:border-white/60"
                }`}
              >
                <div className="relative z-10 flex items-center justify-center gap-8 text-[10px] font-bold uppercase tracking-[0.7em]">
                  {adding ? (
                    <Loader2 size={18} className="animate-spin text-white/50" />
                  ) : isAlreadyInCart ? (
                    <>
                      <Check size={18} strokeWidth={1} />
                      <span>Secured in Vault</span>
                    </>
                  ) : (
                    <>
                      <span>Acquire Limited Work</span>
                      <ArrowRight size={16} strokeWidth={1} className="group-hover:translate-x-4 transition-transform duration-700" />
                    </>
                  )}
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes imageReveal {
          from { opacity: 0; filter: grayscale(100%) brightness(0); transform: scale(1.08); }
          to { opacity: 1; filter: grayscale(0%) brightness(1); transform: scale(1); }
        }
        @keyframes contentReveal {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-imageReveal { animation: imageReveal 2.5s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-contentReveal { animation: contentReveal 1.8s cubic-bezier(0.16, 1, 0.3, 1) 0.5s forwards; opacity: 0; }
        .no-select { -webkit-touch-callout: none; -webkit-user-select: none; user-select: none; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  );
};

export default PhotoDetailOverlay;