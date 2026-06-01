"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Search, ShoppingBag, X, User, ChevronDown, ArrowUpRight } from "lucide-react";
import { useAppSelector } from "@/hooks/store";
import { fetchPhotos } from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";

interface NavPhoto {
  category?: string;
}

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [photos, setPhotos] = useState<NavPhoto[]>([]);
  
  const router = useRouter();
  const { items } = useAppSelector((state) => state.cart);

  const GALLERY_PATH = "/pages/gallery";

  useEffect(() => {
    const mountTimer = window.setTimeout(() => setIsMounted(true), 0);
    const handleScroll = () => setScrolled(window.scrollY > 20);
    const handleStorage = () => setIsAuthenticated(!!window.localStorage.getItem("authToken"));

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("storage", handleStorage);
    setIsAuthenticated(!!window.localStorage.getItem("authToken"));

    const fetchNavData = async () => {
      try {
        const data = await fetchPhotos() as NavPhoto[];
        setPhotos(data);
      } catch (e) { console.error("Nav Load Error:", e); }
    };
    fetchNavData();

    return () => {
      window.clearTimeout(mountTimer);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const categories = useMemo(() => {
    const categoryMap = new Map<string, string>();
    photos.forEach((p) => {
      if (p.category) {
        const normalized = p.category.toLowerCase().trim();
        const ignore = ["home page"];
        if (!ignore.includes(normalized) && !categoryMap.has(normalized)) {
          categoryMap.set(normalized, p.category.trim());
        }
      }
    });
    return Array.from(categoryMap.values());
  }, [photos]);

  const cartCount = isMounted ? items.length : 0;
  const handleBagClick = () => {
    const firstItem = items[0];
    if (firstItem?.id) {
      router.push(`/checkout?photo_id=${encodeURIComponent(String(firstItem.id))}`);
      return;
    }

    router.push(GALLERY_PATH);
  };

  return (
    <>
      <nav 
        className={`fixed top-0 left-0 w-full z-[100] flex justify-between items-center px-6 md:px-20 py-5 md:py-8 transition-all duration-500 ${
          scrolled ? "bg-black/80 backdrop-blur-xl border-b border-white/5" : "bg-transparent"
        }`}
      >
        {/* Shadow Scrim for better readability on light hero images */}
        <div className={`absolute inset-0 bg-gradient-to-b from-black/60 to-transparent pointer-events-none -z-10 h-32 transition-opacity duration-700 ${scrolled ? 'opacity-0' : 'opacity-100'}`} />

        {/* LOGO SECTION - Updated to use the transparent logo.png */}
        <Link href="/" className="relative z-50 group">
          <Image 
            src="/logo2.png" 
            alt="Isoi Luseka Logo" 
            width={180} 
            height={60} 
            className="h-auto w-auto max-h-12 md:max-h-16 object-contain" 
            priority
          />
        </Link>

        {/* DESKTOP NAV */}
        <div className="hidden lg:flex gap-10 text-[9px] uppercase tracking-[0.4em] font-black items-center text-white">
          <Link href={`${GALLERY_PATH}?category=Limited Edition`} className="hover:text-white/40 transition-colors">Limited Editions</Link>
          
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
          {isAuthenticated ? (
            <Link href="/account" className="hover:text-white/40 transition-colors">My Account</Link>
          ) : (
            <Link href="/register" className="hover:text-white/40 transition-colors">Register</Link>
          )}
          <Link href="/contact" className="hover:text-white/40 transition-colors">Inquiries</Link>
        </div>

        {/* UTILITIES */}
        <div className="flex items-center gap-4 md:gap-8 text-white">
          <div className="flex items-center gap-4 md:gap-6 pr-4 md:pr-6 border-r border-white/10">
            <Search size={18} strokeWidth={1.5} className="cursor-pointer hover:opacity-50 transition-all" />
            <button onClick={handleBagClick} className="relative p-1 hover:opacity-50 transition-all" aria-label={cartCount > 0 ? "Continue to checkout" : "Open gallery"}>
              <ShoppingBag size={18} strokeWidth={1.5} />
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

          <Link href={isAuthenticated ? "/account" : "/login"} className="hidden lg:flex items-center gap-3 border border-white/10 px-6 py-2.5 rounded-full hover:bg-white hover:text-black transition-all group">
             <User size={12} className="opacity-40 group-hover:opacity-100" />
             <span className="text-[8px] tracking-[0.3em] uppercase font-black">{isAuthenticated ? "My Account" : "Client Access"}</span>
          </Link>
        </div>
      </nav>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black text-white p-8 md:p-16 flex flex-col"
          >
            <div className="flex justify-between items-center mb-20">
              <Image 
                src="/logo2.png" 
                alt="Isoi Luseka Logo" 
                width={140} 
                height={45} 
                className="h-auto w-auto object-contain"
              />
              <button onClick={() => setIsMenuOpen(false)} className="p-3 border border-white/10 rounded-full hover:bg-white hover:text-black transition-all">
                <X size={24} strokeWidth={1} />
              </button>
            </div>

            <div className="flex flex-col gap-6 flex-1 justify-center">
              {[
                { name: "Home", href: "/" },
                { name: "Limited Editions", href: `${GALLERY_PATH}?category=Limited Edition` },
                { name: "Archive", href: GALLERY_PATH },
                isAuthenticated ? { name: "Account", href: "/account" } : { name: "Register", href: "/register" },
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
                <Link href={isAuthenticated ? "/account" : "/login"} className="text-[10px] tracking-[0.2em] uppercase font-black border-b border-white pb-1">
                    {isAuthenticated ? "My Account" : "Client Login"}
                </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
