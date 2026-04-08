"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Search, ShoppingBag, X, User, ChevronDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { toggleCart } from "@/lib/features/cartSlice";
import { motion, AnimatePresence, Variants } from "framer-motion";

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [photos, setPhotos] = useState<any[]>([]);
  
  const dispatch = useAppDispatch();
  const { items } = useAppSelector((state) => state.cart);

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
        const ignore = ["limited edition", "home page", "signature", "featured"];
        if (!ignore.includes(normalized) && !categoryMap.has(normalized)) {
          categoryMap.set(normalized, p.category.trim());
        }
      }
    });
    return Array.from(categoryMap.values()).slice(0, 5);
  }, [photos]);

  const cartCount = isMounted ? items.length : 0;

  const menuVariants: Variants = {
    closed: { opacity: 0, transition: { duration: 0.4, staggerChildren: 0.05, staggerDirection: -1 } },
    open: { opacity: 1, transition: { duration: 0.4, staggerChildren: 0.1 } }
  };

  const linkVariants: Variants = {
    closed: { y: 30, opacity: 0 },
    open: { y: 0, opacity: 1, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } }
  };

  return (
    <>
      <nav className="fixed top-0 left-0 w-full z-[100] flex justify-between items-center px-6 md:px-20 py-6 md:py-10 text-white">
        <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/20 to-transparent pointer-events-none -z-10 h-40" />

        <Link href="/" className="group flex items-center gap-2 relative">
          <span className="font-serif text-xl md:text-2xl tracking-tighter italic font-bold">Isoi Luseka.</span>
        </Link>

        {/* DESKTOP NAV */}
        <div className="hidden lg:flex gap-12 text-[9px] uppercase tracking-[0.5em] font-bold items-center">
          <Link href="/gallery?category=Limited%20Edition" className="hover:opacity-50 transition-all">Featured</Link>
          
          <div className="relative group py-2">
            <div className="flex items-center gap-2 cursor-pointer hover:opacity-50 transition-all">
              <span>Series</span>
              <ChevronDown size={10} className="group-hover:rotate-180 transition-transform duration-500" />
            </div>
            
            <div className="absolute top-full left-1/2 -translate-x-1/2 pt-6 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-500">
              <div className="bg-[#0c0c0c] border border-white/10 p-8 w-64 shadow-2xl">
                <p className="text-[7px] text-white/20 mb-6 tracking-[0.4em] uppercase font-bold border-b border-white/5 pb-2">Archives</p>
                <div className="flex flex-col gap-5">
                  {categories.map((cat) => (
                    <Link key={cat} href={`/gallery?category=${encodeURIComponent(cat)}`} className="text-[10px] tracking-[0.1em] hover:translate-x-2 transition-transform duration-300 block">
                      {cat.toUpperCase()}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <Link href="/gallery" className="hover:opacity-50 transition-all">Archive</Link>
          <Link href="/contact" className="hover:opacity-50 transition-all">Contact</Link>
        </div>

        {/* UTILITIES */}
        <div className="flex items-center gap-4 md:gap-8">
          <div className="flex items-center gap-4 md:gap-6 pr-4 md:pr-6 border-r border-white/10">
            <Search size={18} strokeWidth={1.5} className="cursor-pointer hover:opacity-50 transition-all" />
            <button onClick={() => dispatch(toggleCart())} className="relative p-1 hover:opacity-50 transition-all">
              <ShoppingBag size={19} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-white text-black text-[7px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          {/* Hamburger Icon */}
          <button className="p-2 lg:hidden flex flex-col gap-1.5" onClick={() => setIsMenuOpen(true)}>
            <div className="w-6 h-[1px] bg-white" />
            <div className="w-4 h-[1px] bg-white ml-auto" />
          </button>

          <Link href="/login" className="hidden lg:flex items-center gap-3 border border-white/10 px-6 py-2.5 rounded-full hover:bg-white hover:text-black transition-all">
             <User size={13} />
             <span className="text-[8px] tracking-[0.2em] uppercase font-bold">Client Access</span>
          </Link>
        </div>
      </nav>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            variants={menuVariants} initial="closed" animate="open" exit="closed"
            className="fixed inset-0 z-[120] bg-[#080808] text-white p-8 md:p-16 flex flex-col"
          >
            {/* Header */}
            <div className="flex justify-between items-start mb-12">
              <span className="font-serif text-2xl italic font-bold">Isoi Luseka.</span>
              <button onClick={() => setIsMenuOpen(false)} className="p-2"><X size={36} strokeWidth={1} /></button>
            </div>

            {/* Main Nav */}
            <div className="flex flex-col gap-6 flex-1 justify-center">
              {[
                { name: "Home", href: "/" },
                { name: "Limited Editions", href: "/gallery?category=Limited%20Edition" },
                { name: "Collections", href: "/collections" },
                { name: "Archive", href: "/gallery" },
                { name: "Inquiries", href: "/contact" }
              ].map((link) => (
                <motion.div key={link.name} variants={linkVariants}>
                  <Link 
                    href={link.href} 
                    onClick={() => setIsMenuOpen(false)} 
                    className="font-serif text-5xl italic font-light tracking-tighter flex items-end gap-4 group"
                  >
                    {link.name}
                    <ArrowUpRight size={24} className="opacity-0 group-hover:opacity-30 transition-opacity mb-3" />
                  </Link>
                </motion.div>
              ))}
            </div>

            {/* Bottom Section with Sign In */}
            <div className="pt-8 border-t border-white/10 mt-auto">
              <motion.div variants={linkVariants} className="grid grid-cols-2 gap-8 mb-12">
                <div className="space-y-4">
                  <span className="text-[9px] uppercase tracking-[0.4em] text-white/20">The Series</span>
                  <div className="flex flex-col gap-2">
                    {categories.map((cat) => (
                      <Link key={cat} href={`/gallery?category=${encodeURIComponent(cat)}`} onClick={() => setIsMenuOpen(false)} className="text-[10px] uppercase tracking-widest opacity-50">
                        {cat}
                      </Link>
                    ))}
                  </div>
                </div>
                
                {/* SIGN IN INTEGRATED HERE */}
                <div className="flex flex-col justify-end items-end text-right">
                    <Link 
                        href="/login" 
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center gap-3 bg-white text-black px-6 py-4 rounded-full w-full justify-center mb-4"
                    >
                        <User size={16} />
                        <span className="text-[10px] tracking-[0.2em] uppercase font-bold">Sign In</span>
                    </Link>
                    <p className="text-[8px] tracking-[0.3em] uppercase text-white/20">Nairobi, Kenya</p>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;