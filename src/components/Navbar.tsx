"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation"; // Added to handle active states
import { Search, ShoppingBag, X, User, ChevronDown, ArrowUpRight } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { toggleCart } from "@/lib/features/cartSlice";
import { motion, AnimatePresence, Variants } from "framer-motion";

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [photos, setPhotos] = useState<any[]>([]);
  
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const { items } = useAppSelector((state) => state.cart);

  const GALLERY_PATH = "/pages/gallery";

  useEffect(() => {
    setIsMounted(true);
    
    // Handle scroll state for a cleaner "fixed" look
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);

    const fetchNavData = async () => {
      try {
        const response = await fetch("https://api.isoi-photography.co.ke/photos");
        const data = await response.json();
        setPhotos(data);
      } catch (e) { console.error("Nav Load Error:", e); }
    };
    fetchNavData();
    return () => window.removeEventListener("scroll", handleScroll);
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

  return (
    <>
      {/* REMOVED: mix-blend-difference (This makes nav look messy on complex images)
          ADDED: Backdrop Blur and dynamic background opacity
      */}
      <nav 
        className={`fixed top-0 left-0 w-full z-[100] flex justify-between items-center px-6 md:px-20 py-5 md:py-8 transition-all duration-500 ${
          scrolled ? "bg-black/80 backdrop-blur-xl border-b border-white/5" : "bg-transparent"
        }`}
      >
        {/* Shadow Scrim for better readability on white sky images */}
        <div className={`absolute inset-0 bg-gradient-to-b from-black/80 to-transparent pointer-events-none -z-10 h-32 transition-opacity duration-700 ${scrolled ? 'opacity-0' : 'opacity-100'}`} />

        <Link href="/" className="relative z-50 group">
          <span className="font-serif text-white text-xl md:text-2xl tracking-tighter italic font-bold">
            Isoi Luseka.
          </span>
        </Link>

        {/* DESKTOP NAV - Simplified Spacing */}
        <div className="hidden lg:flex gap-10 text-[9px] uppercase tracking-[0.4em] font-black items-center text-white">
          <Link href={`${GALLERY_PATH}?category=Limited Edition`} className="hover:text-white/40 transition-colors">Featured</Link>
          
          <div className="relative group py-2">
            <div className="flex items-center gap-2 cursor-pointer hover:text-white/40 transition-colors">
              <span>Series</span>
              <ChevronDown size={10} className="group-hover:rotate-180 transition-transform duration-500 text-white/40" />
            </div>
            
            <div className="absolute top-full left-1/2 -translate-x-1/2 pt-6 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-500">
              <div className="bg-[#0c0c0c] border border-white/5 p-8 w-64 shadow-2xl backdrop-blur-2xl">
                <p className="text-[7px] text-white/20 mb-6 tracking-[0.4em] uppercase font-bold border-b border-white/5 pb-2">Collections</p>
                <div className="flex flex-col gap-4">
                  {categories.map((cat) => (
                    <Link 
                        key={cat} 
                        href={`${GALLERY_PATH}?category=${encodeURIComponent(cat)}`} 
                        className="text-[9px] tracking-[0.2em] hover:text-white text-white/40 transition-all block"
                    >
                      {cat.toUpperCase()}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <Link href={GALLERY_PATH} className="hover:text-white/40 transition-colors">Archive</Link>
          <Link href="/contact" className="hover:text-white/40 transition-colors">Inquiries</Link>
        </div>

        {/* UTILITIES - Better Alignment */}
        <div className="flex items-center gap-4 md:gap-8 text-white">
          <div className="flex items-center gap-4 md:gap-6 pr-4 md:pr-6 border-r border-white/10">
            <Search size={18} strokeWidth={1.5} className="cursor-pointer hover:opacity-50 transition-all" />
            <button onClick={() => dispatch(toggleCart())} className="relative p-1 hover:opacity-50 transition-all">
              <ShoppingBag size={18} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-white text-black text-[7px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          {/* Hamburger */}
          <button className="lg:hidden flex flex-col gap-1.5 group" onClick={() => setIsMenuOpen(true)}>
            <div className="w-6 h-[1px] bg-white group-hover:w-4 transition-all" />
            <div className="w-4 h-[1px] bg-white ml-auto group-hover:w-6 transition-all" />
          </button>

          <Link href="/login" className="hidden lg:flex items-center gap-3 border border-white/10 px-6 py-2.5 rounded-full hover:bg-white hover:text-black transition-all group">
             <User size={12} className="opacity-40 group-hover:opacity-100" />
             <span className="text-[8px] tracking-[0.3em] uppercase font-black">Client Access</span>
          </Link>
        </div>
      </nav>

      {/* MOBILE MENU - Full Screen Blur */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-2xl text-white p-8 md:p-16 flex flex-col"
          >
            <div className="flex justify-between items-center mb-20">
              <span className="font-serif text-2xl italic font-bold">Isoi Luseka.</span>
              <button onClick={() => setIsMenuOpen(false)} className="p-3 border border-white/10 rounded-full hover:bg-white hover:text-black transition-all">
                <X size={24} strokeWidth={1} />
              </button>
            </div>

            <div className="flex flex-col gap-6 flex-1 justify-center">
              {[
                { name: "Home", href: "/" },
                { name: "Featured", href: `${GALLERY_PATH}?category=Limited Edition` },
                { name: "Archive", href: GALLERY_PATH },
                { name: "Inquiries", href: "/contact" }
              ].map((link) => (
                <Link 
                    key={link.name}
                    href={link.href} 
                    onClick={() => setIsMenuOpen(false)} 
                    className="font-serif text-6xl italic font-light tracking-tighter flex items-center justify-between group py-2 border-b border-white/5"
                >
                    {link.name}
                    <ArrowUpRight size={32} className="opacity-10 group-hover:opacity-100 group-hover:translate-x-2 transition-all" />
                </Link>
              ))}
            </div>

            <div className="pt-12 border-t border-white/5 mt-auto flex justify-between items-end">
                <p className="text-[8px] tracking-[0.5em] uppercase text-white/20 font-bold">
                    Nairobi, Kenya <br /> 
                    <span className="text-white/10 font-medium">Archive 2026</span>
                </p>
                <Link href="/login" className="text-[10px] tracking-[0.2em] uppercase font-black border-b border-white pb-1">
                    Client Login
                </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;