"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Search, ShoppingBag, X, User, ChevronDown, ArrowUpRight } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { toggleCart } from "@/lib/features/cartSlice";
import { motion, AnimatePresence, Variants } from "framer-motion";

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [photos, setPhotos] = useState<any[]>([]);
  
  const dispatch = useAppDispatch();
  const { items } = useAppSelector((state) => state.cart);

  // BASE PATH: Change this to "/gallery" if you move the file out of the pages folder
  const GALLERY_PATH = "/pages/gallery";

  useEffect(() => {
    setIsMounted(true);
    const fetchNavData = async () => {
      try {
        const response = await fetch("https://api.isoi-photography.co.ke/photos");
        const data = await response.json();
        setPhotos(data);
      } catch (e) { console.error("Nav Load Error:", e); }
    };
    fetchNavData();
  }, []);

  const categories = useMemo(() => {
    const categoryMap = new Map();
    photos.forEach((p: any) => {
      if (p.category) {
        const normalized = p.category.toLowerCase().trim();
        const ignore = ["home page", "signature", "featured"];
        if (!ignore.includes(normalized) && !categoryMap.has(normalized)) {
          categoryMap.set(normalized, p.category.trim());
        }
      }
    });
    return Array.from(categoryMap.values());
  }, [photos]);

  const cartCount = isMounted ? items.length : 0;

  const menuVariants: Variants = {
    closed: { x: "100%", transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
    open: { x: 0, transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1], staggerChildren: 0.1 } }
  };

  const linkVariants: Variants = {
    closed: { y: 20, opacity: 0 },
    open: { y: 0, opacity: 1, transition: { duration: 0.5 } }
  };

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-[100] flex justify-between items-center px-6 md:px-20 py-6 md:py-10 text-white mix-blend-difference">
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 to-transparent pointer-events-none -z-10 h-32 opacity-50" />

        <Link href="/" className="group flex items-center gap-2 relative">
          <span className="font-serif text-xl md:text-2xl tracking-tighter italic font-bold">Isoi Luseka.</span>
        </Link>

        {/* DESKTOP NAV */}
        <div className="hidden lg:flex gap-12 text-[9px] uppercase tracking-[0.5em] font-bold items-center">
          <Link href={`${GALLERY_PATH}?category=Limited Edition`} className="hover:opacity-40 transition-all">Featured</Link>
          
          <div className="relative group py-2">
            <div className="flex items-center gap-2 cursor-pointer hover:opacity-40 transition-all">
              <span>Series</span>
              <ChevronDown size={10} className="group-hover:rotate-180 transition-transform duration-500" />
            </div>
            
            <div className="absolute top-full left-1/2 -translate-x-1/2 pt-6 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-500">
              <div className="bg-[#0c0c0c] border border-white/5 p-8 w-72 shadow-2xl backdrop-blur-xl">
                <p className="text-[7px] text-white/20 mb-6 tracking-[0.4em] uppercase font-bold border-b border-white/5 pb-2">The Collections</p>
                <div className="flex flex-col gap-5">
                  {categories.map((cat) => (
                    <Link 
                        key={cat} 
                        href={`${GALLERY_PATH}?category=${encodeURIComponent(cat)}`} 
                        className="text-[10px] tracking-[0.15em] hover:translate-x-2 hover:text-white text-white/50 transition-all duration-300 block"
                    >
                      {cat.toUpperCase()}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <Link href={GALLERY_PATH} className="hover:opacity-40 transition-all">Archive</Link>
          <Link href="/contact" className="hover:opacity-40 transition-all">Inquiries</Link>
        </div>

        {/* UTILITIES */}
        <div className="flex items-center gap-4 md:gap-8">
          <div className="flex items-center gap-4 md:gap-6 pr-4 md:pr-6 border-r border-white/10">
            <Search size={18} strokeWidth={1} className="cursor-pointer hover:opacity-50 transition-all" />
            <button onClick={() => dispatch(toggleCart())} className="relative p-1 hover:opacity-50 transition-all">
              <ShoppingBag size={19} strokeWidth={1} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-white text-black text-[7px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          <button className="lg:hidden flex flex-col gap-1.5 group" onClick={() => setIsMenuOpen(true)}>
            <div className="w-6 h-[1px] bg-white group-hover:w-4 transition-all" />
            <div className="w-4 h-[1px] bg-white ml-auto group-hover:w-6 transition-all" />
          </button>

          <Link href="/login" className="hidden lg:flex items-center gap-3 border border-white/10 px-8 py-3 rounded-full hover:bg-white hover:text-black transition-all group">
             <User size={12} className="opacity-40 group-hover:opacity-100" />
             <span className="text-[8px] tracking-[0.3em] uppercase font-bold">Client Access</span>
          </Link>
        </div>
      </nav>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            variants={menuVariants} initial="closed" animate="open" exit="closed"
            className="fixed inset-0 z-[120] bg-[#050505] text-white p-8 md:p-16 flex flex-col"
          >
            <div className="flex justify-between items-center mb-20">
              <span className="font-serif text-2xl italic font-bold">Isoi Luseka.</span>
              <button onClick={() => setIsMenuOpen(false)} className="p-2 border border-white/10 rounded-full"><X size={24} strokeWidth={1} /></button>
            </div>

            <div className="flex flex-col gap-8 flex-1 justify-center">
              {[
                { name: "Home", href: "/" },
                { name: "Featured", href: `${GALLERY_PATH}?category=Limited Edition` },
                { name: "Archive", href: GALLERY_PATH },
                { name: "Contact", href: "/contact" }
              ].map((link) => (
                <motion.div key={link.name} variants={linkVariants}>
                  <Link 
                    href={link.href} 
                    onClick={() => setIsMenuOpen(false)} 
                    className="font-serif text-5xl italic font-light tracking-tighter flex items-center gap-4 group"
                  >
                    {link.name}
                    <ArrowUpRight size={28} className="opacity-10 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </motion.div>
              ))}
            </div>

            <div className="pt-12 border-t border-white/5 mt-auto">
              <div className="grid grid-cols-2 gap-10 mb-12">
                <div className="space-y-6">
                  <span className="text-[8px] uppercase tracking-[0.5em] text-white/20 font-bold">Series</span>
                  <div className="flex flex-col gap-4">
                    {categories.slice(0, 4).map((cat) => (
                      <Link 
                        key={cat} 
                        href={`${GALLERY_PATH}?category=${encodeURIComponent(cat)}`} 
                        onClick={() => setIsMenuOpen(false)} 
                        className="text-[9px] uppercase tracking-[0.2em] text-white/40 hover:text-white transition-colors"
                      >
                        {cat}
                      </Link>
                    ))}
                  </div>
                </div>
                
                <div className="flex flex-col justify-end items-end text-right">
                    <Link 
                        href="/login" 
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-4 bg-white text-black px-8 py-5 rounded-full w-full justify-center mb-6"
                    >
                        <User size={14} />
                        <span className="text-[9px] tracking-[0.3em] uppercase font-black">Sign In</span>
                    </Link>
                    <p className="text-[7px] tracking-[0.4em] uppercase text-white/10 italic font-serif">Nairobi, KE</p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;