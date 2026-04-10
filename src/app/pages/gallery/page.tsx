"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, Check, ArrowLeft, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { addToCart } from "@/lib/features/cartSlice";

const GalleryPage = () => {
  const [photos, setPhotos] = useState<any[]>([]);
  const [filter, setFilter] = useState("All");
  const [likedItems, setLikedItems] = useState<Set<string>>(new Set());
  const [addingId, setAddingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  
  const dispatch = useAppDispatch();
  const { items: cartItems } = useAppSelector((state) => state.cart);

  useEffect(() => {
    setIsMounted(true);
    const fetchGallery = async () => {
      try {
        setLoading(true);
        const response = await fetch("https://api.isoi-photography.co.ke/photos");
        const data = await response.json();
        setPhotos(data);
      } catch (error) {
        console.error("Archive Sync Error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchGallery();

    // Disable Right-Click globally on this page
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    document.addEventListener("contextmenu", handleContextMenu);
    return () => document.removeEventListener("contextmenu", handleContextMenu);
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(photos.map((p) => p.category)))
      .filter(cat => cat && cat.toLowerCase() !== "all");
    return unique;
  }, [photos]);

  const toggleLike = (id: string) => {
    setLikedItems(prev => {
      const newSet = new Set(prev);
      newSet.has(id) ? newSet.delete(id) : newSet.add(id);
      return newSet;
    });
  };

  const handleAddToCart = (photo: any) => {
    setAddingId(photo.id);
    setTimeout(() => {
      dispatch(addToCart({
        id: String(photo.id),
        title: photo.title,
        price: 45000,
        src: photo.url,
        category: photo.category
      }));
      setAddingId(null);
    }, 600);
  };

  return (
    <>
      <Navbar />
      
      <main className="min-h-screen bg-[#050505] text-white pt-32 pb-20 px-6 md:px-20 select-none">
        
        <Link href="/" className="inline-flex items-center gap-3 text-[9px] uppercase tracking-[0.5em] text-white/30 hover:text-white transition-all mb-12 group">
          <ArrowLeft size={12} className="group-hover:-translate-x-2 transition-transform" />
          Back to Home Page
        </Link>

        <header className="mb-20 flex flex-col md:flex-row md:items-end justify-between gap-10">
          <div className="space-y-4">
            <h2 className="text-[8px] tracking-[0.6em] uppercase text-white/20 font-bold">Catalogue Raisonné</h2>
            <h1 className="font-serif text-5xl md:text-8xl font-extralight tracking-tighter italic">
              Selected <span className="not-italic">Works.</span>
            </h1>
          </div>
          
          <div className="flex gap-8 text-[9px] uppercase tracking-[0.4em] font-bold overflow-x-auto no-scrollbar pb-2 min-h-[40px]">
            <button 
              onClick={() => setFilter("All")}
              className={`transition-all whitespace-nowrap border-b-2 pb-2 ${
                filter === "All" ? "text-white border-white" : "text-white/20 border-transparent hover:text-white"
              }`}
            >
              All
            </button>

            {isMounted && categories.map((cat) => (
              <button 
                key={cat}
                onClick={() => setFilter(cat)}
                className={`transition-all whitespace-nowrap border-b-2 pb-2 ${
                  filter === cat ? "text-white border-white" : "text-white/20 border-transparent hover:text-white"
                }`}
              >
                {cat}
              </button>
            ))}

            {!isMounted && (
              <>
                <div className="w-20 h-[1px] bg-white/10 mt-4 animate-pulse" />
                <div className="w-16 h-[1px] bg-white/10 mt-4 animate-pulse" />
              </>
            )}
          </div>
        </header>

        {(!isMounted || loading) ? (
          <div className="h-[40vh] flex flex-col items-center justify-center gap-4 opacity-30">
            <Loader2 className="animate-spin" size={24} />
            <p className="text-[10px] tracking-[0.5em] uppercase">Opening Digital Vault</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-32">
            {photos
              .filter(p => filter === "All" || p.category === filter)
              .map((photo, index) => {
                const isAlreadyInCart = cartItems.some(item => item.id === String(photo.id));
                
                return (
                  <article key={photo.id} className="group relative flex flex-col space-y-6 animate-slideUp" style={{ animationDelay: `${index * 0.05}s` }}>
                    {/* Image Container */}
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#111] pointer-events-none sm:pointer-events-auto">
                      <Image
                        src={photo.url}
                        alt={photo.description || photo.title}
                        fill
                        unoptimized
                        draggable={false}
                        className="object-cover transition-transform duration-[1.5s] group-hover:scale-105 saturate-[0.8] group-hover:saturate-100 no-select"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      
                      {/* 1. PROTECTION LAYER: Transparent div covering the image to prevent direct "Save Image As" */}
                      <div className="absolute inset-0 z-10 bg-transparent" />

                      {/* Overlay Actions (Higher Z-index to remain clickable) */}
                      <div className="absolute inset-0 z-20 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-8 pointer-events-auto">
                        <div className="flex justify-between items-center translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                          <button 
                            onClick={() => toggleLike(photo.id)} 
                            className={`p-4 rounded-full transition-all ${likedItems.has(photo.id) ? "bg-white text-black" : "bg-white/10 backdrop-blur-md text-white hover:bg-white hover:text-black"}`}
                          >
                            <Heart size={18} fill={likedItems.has(photo.id) ? "currentColor" : "none"} strokeWidth={1.5} />
                          </button>
                          
                          <button 
                            onClick={() => !isAlreadyInCart && handleAddToCart(photo)}
                            disabled={isAlreadyInCart || addingId === photo.id}
                            className={`flex items-center gap-3 px-8 py-4 text-[10px] font-bold uppercase tracking-[0.2em] transition-all active:scale-95 ${
                              isAlreadyInCart 
                              ? "bg-green-600 text-white cursor-default" 
                              : "bg-white text-black hover:bg-neutral-200"
                            }`}
                          >
                            {addingId === photo.id ? (
                              <Loader2 size={16} className="animate-spin" />
                            ) : isAlreadyInCart ? (
                              <Check size={16} />
                            ) : (
                              <ShoppingCart size={16} />
                            )}
                            {addingId === photo.id ? "Adding..." : isAlreadyInCart ? "In Collection" : "Acquire Print"}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Metadata Section */}
                    <div className="flex flex-col space-y-4 px-1">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <h3 className="font-serif text-2xl font-light tracking-tight group-hover:italic transition-all duration-700">
                            {photo.title}
                          </h3>
                          <p className="text-[8px] uppercase tracking-[0.4em] text-white/30 font-bold">
                            {photo.category}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-sans text-[11px] tracking-widest text-white/60 font-medium">
                            REF #{String(photo.id).padStart(3, '0')}
                          </p>
                        </div>
                      </div>

                      {photo.description && (
                        <div className="pt-4 border-t border-white/5">
                          <p className="text-[12px] leading-relaxed text-white/50 font-light max-w-[95%] tracking-wide italic font-serif">
                            {photo.description}
                          </p>
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
          </div>
        )}

        <footer className="mt-52 pt-32 border-t border-white/5 flex flex-col items-center text-center">
          <p className="text-white/10 text-[10px] tracking-[0.8em] uppercase mb-12">Limited Editions Only</p>
          <button className="group flex flex-col items-center gap-8">
            <span className="font-serif text-5xl md:text-7xl italic font-extralight opacity-30 group-hover:opacity-100 transition-opacity">Contact Curator</span>
            <div className="w-16 h-[1px] bg-white/20 group-hover:w-48 transition-all duration-1000"></div>
          </button>
        </footer>
      </main>

      <style jsx global>{`
        /* Prevent selection of text/images */
        .no-select {
          -webkit-touch-callout: none;
          -webkit-user-select: none;
          -khtml-user-select: none;
          -moz-user-select: none;
          -ms-user-select: none;
          user-select: none;
        }
        
        /* 2. ANTI-SCREENSHOT (Experimental) */
        /* This hides content when people try to print the page */
        @media print {
          body { display: none !important; }
        }

        @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slideUp { animation: slideUp 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; opacity: 0; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
    </>
  );
};

export default GalleryPage;