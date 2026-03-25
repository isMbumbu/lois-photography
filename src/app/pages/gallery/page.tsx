"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, ArrowRight, Check, ArrowLeft } from "lucide-react";
import Navbar from "@/components/Navbar";

const GalleryPage = () => {
  const [photos, setPhotos] = useState<any[]>([]);
  const [filter, setFilter] = useState("All");
  const [likedItems, setLikedItems] = useState<Set<string>>(new Set());
  const [cartItems, setCartItems] = useState<string[]>([]); // Tracks all IDs in cart
  
  const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

  useEffect(() => {
    const mockData = [
      { id: "1", url: "/lion_mane.png", title: "His Mane", category: "Wildlife", price: 450, likes: 124 },
      { id: "2", url: "/elephant_horizon.jpeg", title: "Elephant Horizon", category: "Wildlife", price: 380, likes: 89 },
      { id: "3", url: "/white_bird_river.jpeg", title: "Quiet Flight", category: "Birds", price: 220, likes: 45 },
      { id: "4", url: "/ocean_landscape.jpeg", title: "Coastal Silence", category: "Landscape", price: 310, likes: 67 },
      { id: "5", url: "/lioness_cub.jpeg", title: "Lioness & Cub", category: "Wildlife", price: 400, likes: 210 },
      { id: "6", url: "/girraffe_savannah.jpeg", title: "Savannah Giants", category: "Wildlife", price: 350, likes: 54 },
      { id: "7", url: "/buffallo.jpeg", title: "The Buffalo", category: "Wildlife", price: 290, likes: 33 },
      { id: "8", url: "/yawning_lioness.jpeg", title: "The Yawn", category: "Wildlife", price: 420, likes: 156 },
    ];
    setPhotos(mockData);
  }, []);

  const toggleLike = (id: string) => {
    setLikedItems(prev => {
      const newSet = new Set(prev);
      newSet.has(id) ? newSet.delete(id) : newSet.add(id);
      return newSet;
    });
  };

  const handleAddToCart = (id: string) => {
    setCartItems(prev => [...prev, id]);
  };

  return (
    <>
      <Navbar cartCount={cartItems.length} />
      
      <main className="min-h-screen bg-[#050505] text-white pt-32 pb-20 px-6 md:px-20">
        
        {/* 10/10 UX: BREADCRUMB / BACK LINK */}
        <Link href="/" className="inline-flex items-center gap-3 text-[9px] uppercase tracking-[0.5em] text-white/30 hover:text-white transition-all mb-12 group">
          <ArrowLeft size={12} className="group-hover:-translate-x-2 transition-transform" />
          Back to Home Page
        </Link>

        {/* HEADER */}
        <header className="mb-20 flex flex-col md:flex-row md:items-end justify-between gap-10">
          <div className="space-y-4">
            <h2 className="text-[8px] tracking-[0.6em] uppercase text-white/20 font-bold">Catalogue Raisonné</h2>
            <h1 className="font-serif text-5xl md:text-8xl font-extralight tracking-tighter italic">
              Selected <span className="not-italic">Works.</span>
            </h1>
          </div>
          
          <div className="flex gap-8 text-[9px] uppercase tracking-[0.4em] font-bold overflow-x-auto no-scrollbar pb-2">
            {["All", "Wildlife", "Landscape", "Birds"].map((cat) => (
              <button 
                key={cat}
                onClick={() => setFilter(cat)}
                className={`transition-all whitespace-nowrap ${filter === cat ? "text-white underline underline-offset-8" : "text-white/20 hover:text-white"}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </header>

        {/* GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-24">
          {photos
            .filter(p => filter === "All" || p.category === filter)
            .map((photo, index) => (
            <div key={photo.id} className="group relative flex flex-col space-y-6 animate-slideUp" style={{ animationDelay: `${index * 0.1}s` }}>
              <div className="relative aspect-[4/5] overflow-hidden bg-white/5">
                <Image
                  src={`${IMAGE_BASE}${photo.url}`}
                  alt={photo.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-1000 group-hover:scale-110 saturate-[0.6] group-hover:saturate-100"
                />
                
                {/* HOVER ACTIONS */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-10">
                  <div className="flex justify-between items-center translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                    <button onClick={() => toggleLike(photo.id)} className={`p-4 rounded-full transition-all ${likedItems.has(photo.id) ? "bg-red-500 text-white" : "bg-white/10 backdrop-blur-md text-white hover:bg-white hover:text-black"}`}>
                      <Heart size={20} fill={likedItems.has(photo.id) ? "currentColor" : "none"} />
                    </button>
                    
                    <button 
                      onClick={() => handleAddToCart(photo.id)}
                      className="flex items-center gap-3 px-8 py-4 bg-white text-black text-[10px] font-bold uppercase tracking-[0.2em] active:scale-95 transition-all"
                    >
                      <ShoppingCart size={16} /> Add to Cart
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-serif text-3xl font-light tracking-tight group-hover:italic transition-all duration-700">{photo.title}</h3>
                  <p className="text-[8px] uppercase tracking-[0.4em] text-white/20 mt-2 font-bold">{photo.category}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-xs text-white/40">${photo.price}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* FOOTER */}
        <footer className="mt-52 pt-32 border-t border-white/5 flex flex-col items-center">
          <p className="text-white/10 text-[10px] tracking-[0.8em] uppercase mb-12">Limited Editions Available</p>
          <button className="group flex flex-col items-center gap-8">
            <span className="font-serif text-5xl md:text-7xl italic font-extralight opacity-30 group-hover:opacity-100 transition-opacity">Contact Curator</span>
            <div className="w-16 h-[1px] bg-white/20 group-hover:w-32 transition-all duration-700"></div>
          </button>
        </footer>
      </main>

      <style jsx global>{`
        @keyframes slideUp { from { opacity: 0; transform: translateY(30px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slideUp { animation: slideUp 1s ease-out forwards; opacity: 0; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
    </>
  );
};

export default GalleryPage;