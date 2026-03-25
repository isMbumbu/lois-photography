"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { Heart, ShoppingCart, Check, ArrowLeft, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { addToCart, toggleCart } from "@/lib/features/cartSlice";

const GalleryPage = () => {
  const [photos, setPhotos] = useState<any[]>([]);
  const [filter, setFilter] = useState("All");
  const [likedItems, setLikedItems] = useState<Set<string>>(new Set());
  const [addingId, setAddingId] = useState<string | null>(null);
  
  const dispatch = useAppDispatch();
  const { items: cartItems } = useAppSelector((state) => state.cart);
  const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || "";

  useEffect(() => {
    const mockData = [
      { id: "1", url: "/lion_mane.png", title: "His Mane", category: "Wildlife", price: 45000 },
      { id: "2", url: "/elephant_horizon.jpeg", title: "Elephant Horizon", category: "Wildlife", price: 38000 },
      { id: "3", url: "/white_bird_river.jpeg", title: "Quiet Flight", category: "Birds", price: 22000 },
      { id: "4", url: "/ocean_landscape.jpeg", title: "Coastal Silence", category: "Landscape", price: 31000 },
      { id: "5", url: "/lioness_cub.jpeg", title: "Lioness & Cub", category: "Wildlife", price: 40000 },
      { id: "6", url: "/girraffe_savannah.jpeg", title: "Savannah Giants", category: "Wildlife", price: 35000 },
      { id: "7", url: "/buffallo.jpeg", title: "The Buffalo", category: "Wildlife", price: 29000 },
      { id: "8", url: "/yawning_lioness.jpeg", title: "The Yawn", category: "Wildlife", price: 42000 },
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

  const handleAddToCart = (photo: any) => {
    setAddingId(photo.id);
    
    // Aesthetic delay to simulate "adding to collection"
    setTimeout(() => {
      dispatch(addToCart({
        id: photo.id,
        title: photo.title,
        price: photo.price,
        src: photo.url,
        category: photo.category
      }));
      setAddingId(null);
      // Optional: Automatically open sidebar to show the item
      // dispatch(toggleCart()); 
    }, 600);
  };

  return (
    <>
      {/* 1. FIXED: Removed cartCount prop to resolve build error */}
      <Navbar />
      
      <main className="min-h-screen bg-[#050505] text-white pt-32 pb-20 px-6 md:px-20">
        
        {/* BREADCRUMB */}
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
                className={`transition-all whitespace-nowrap border-b-2 pb-2 ${filter === cat ? "text-white border-white" : "text-white/20 border-transparent hover:text-white"}`}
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
            .map((photo, index) => {
              const isAlreadyInCart = cartItems.some(item => item.id === photo.id);
              
              return (
                <div key={photo.id} className="group relative flex flex-col space-y-6 animate-slideUp" style={{ animationDelay: `${index * 0.1}s` }}>
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#111]">
                    <Image
                      src={`${IMAGE_BASE}${photo.url}`}
                      alt={photo.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-[1.5s] group-hover:scale-110 saturate-[0.8] group-hover:saturate-100"
                    />
                    
                    {/* HOVER ACTIONS */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex flex-col justify-end p-8">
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

                  <div className="flex justify-between items-start px-1">
                    <div className="space-y-1">
                      <h3 className="font-serif text-2xl font-light tracking-tight group-hover:italic transition-all duration-700">{photo.title}</h3>
                      <p className="text-[8px] uppercase tracking-[0.4em] text-white/30 font-bold">{photo.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-sans text-[11px] tracking-widest text-white/60 font-medium">
                        KES {photo.price.toLocaleString()}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>

        {/* FOOTER */}
        <footer className="mt-52 pt-32 border-t border-white/5 flex flex-col items-center text-center">
          <p className="text-white/10 text-[10px] tracking-[0.8em] uppercase mb-12">Limited Editions Only</p>
          <button className="group flex flex-col items-center gap-8">
            <span className="font-serif text-5xl md:text-7xl italic font-extralight opacity-30 group-hover:opacity-100 transition-opacity">Contact Curator</span>
            <div className="w-16 h-[1px] bg-white/20 group-hover:w-48 transition-all duration-1000"></div>
          </button>
        </footer>
      </main>

      <style jsx global>{`
        @keyframes slideUp { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        .animate-slideUp { animation: slideUp 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; opacity: 0; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
      `}</style>
    </>
  );
};

export default GalleryPage;