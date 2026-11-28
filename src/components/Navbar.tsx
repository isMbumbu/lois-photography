"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Search, ShoppingBag, X, User, ChevronDown, ArrowRight, Sun, Moon } from "lucide-react";
import { useAppSelector } from "@/hooks/store";
import { fetchPhotos } from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/lib/theme";

interface NavPhoto {
  category?: string;
}

const Navbar: React.FC = () => {
  // The menu remembers which page it was opened on, so navigating closes it automatically
  const [menuOpenedOn, setMenuOpenedOn] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [photos, setPhotos] = useState<NavPhoto[]>([]);
  
  const router = useRouter();
  const pathname = usePathname();
  const { toggleTheme } = useTheme();
  const { items } = useAppSelector((state) => state.cart);
  const isMenuOpen = menuOpenedOn !== null && menuOpenedOn === pathname;
  const openMenu = () => setMenuOpenedOn(pathname);
  const closeMenu = () => setMenuOpenedOn(null);
  const menuCloseRef = useRef<HTMLButtonElement | null>(null);

  // While the menu is open: no background scrolling, Escape closes it, focus starts inside
  useEffect(() => {
    if (!isMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuCloseRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpenedOn(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [isMenuOpen]);

  const GALLERY_PATH = "/pages/gallery";

  useEffect(() => {
    const mountTimer = window.setTimeout(() => {
      setIsMounted(true);
      setIsAuthenticated(!!window.localStorage.getItem("authToken"));
    }, 0);
    const handleScroll = () => setScrolled(window.scrollY > 20);
    const handleStorage = () => setIsAuthenticated(!!window.localStorage.getItem("authToken"));

    window.addEventListener("scroll", handleScroll);
    window.addEventListener("storage", handleStorage);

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

  // Over the home hero photo the bar is always light-on-dark; everywhere
  // else it follows the active theme via `dark:` utilities (no JS flash).
  const overHero = pathname === "/" && !scrolled;
  const ink = overHero ? "text-white" : "text-[#1A1A1A] dark:text-white";
  const inkHover = overHero ? "hover:text-white/40" : "hover:text-black/40 dark:hover:text-white/40";
  const inkMuted = overHero ? "text-white/40" : "text-black/40 dark:text-white/40";
  const line = overHero ? "border-white/10" : "border-black/10 dark:border-white/10";
  const solidInvert = overHero
    ? "hover:bg-white hover:text-black"
    : "hover:bg-[#1A1A1A] hover:text-white dark:hover:bg-white dark:hover:text-black";

  return (
    <>
      <nav 
        className={`fixed top-0 left-0 w-full z-[100] flex justify-between items-center px-6 md:px-20 py-5 md:py-8 transition-all duration-500 ${
          scrolled
            ? "bg-[#F9F8F3]/85 border-b border-black/5 dark:bg-black/80 dark:border-white/5 backdrop-blur-xl"
            : "bg-transparent"
        }`}
      >
        {/* Shadow Scrim for better readability on light hero images */}
        <div className={`absolute inset-0 bg-gradient-to-b from-black/60 to-transparent pointer-events-none -z-10 h-32 transition-opacity duration-700 ${
          scrolled ? "opacity-0" : overHero ? "opacity-100" : "opacity-0 dark:opacity-100"
        }`} />

        {/* LOGO SECTION - white mark on dark, gold mark on light */}
        <Link href="/" className="relative z-50 group">
          <Image 
            src="/logo2.png" 
            alt="Isoi Luseka Logo" 
            width={180} 
            height={60} 
            className={`h-auto w-auto max-h-12 md:max-h-16 object-contain ${overHero ? "" : "hidden dark:block"}`}
            priority
          />
          {!overHero && (
            <Image 
              src="/logo.png" 
              alt="Isoi Luseka Logo" 
              width={180} 
              height={60} 
              className="h-auto w-auto max-h-12 md:max-h-16 object-contain dark:hidden" 
              priority
            />
          )}
        </Link>

        {/* DESKTOP NAV */}
        <div className={`hidden lg:flex gap-10 text-[9px] uppercase tracking-[0.4em] font-black items-center ${ink}`}>
          <Link href={`${GALLERY_PATH}?category=Limited Edition`} className={`${inkHover} transition-colors`}>Limited Editions</Link>
          
          <div className="relative group py-2">
            <div className={`flex items-center gap-2 cursor-pointer ${inkHover} transition-colors`}>
              <span>Series</span>
              <ChevronDown size={10} className={`group-hover:rotate-180 transition-transform duration-500 ${inkMuted}`} />
            </div>
            
            <div className="absolute top-full left-1/2 -translate-x-1/2 pt-6 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-500">
              <div className="bg-[#F9F8F3] border border-black/5 dark:bg-[#0c0c0c] dark:border-white/5 p-8 w-64 shadow-2xl backdrop-blur-2xl">
                <p className="text-[7px] text-black/30 dark:text-white/20 mb-6 tracking-[0.4em] uppercase font-bold border-b border-black/5 dark:border-white/5 pb-2">Collections</p>
                <div className="flex flex-col gap-4">
                  {categories.map((cat) => (
                    <Link 
                        key={cat} 
                        href={`${GALLERY_PATH}?category=${encodeURIComponent(cat)}`} 
                        className="text-[9px] tracking-[0.2em] text-black/50 hover:text-black dark:text-white/40 dark:hover:text-white transition-all block"
                    >
                      {cat.toUpperCase()}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <Link href={GALLERY_PATH} className={`${inkHover} transition-colors`}>Archive</Link>
          {isAuthenticated ? (
            <Link href="/account" className={`${inkHover} transition-colors`}>My Account</Link>
          ) : (
            <Link href="/register" className={`${inkHover} transition-colors`}>Register</Link>
          )}
          <Link href="/contact" className={`${inkHover} transition-colors`}>Inquiries</Link>
        </div>

        {/* UTILITIES */}
        <div className={`flex items-center gap-4 md:gap-8 ${ink}`}>
          <div className={`flex items-center gap-4 md:gap-6 pr-4 md:pr-6 border-r ${line}`}>
            <Link href={GALLERY_PATH} className="hidden sm:block p-1 hover:opacity-50 transition-all" aria-label="Search the gallery">
              <Search size={18} strokeWidth={1.5} />
            </Link>
            <button
              onClick={toggleTheme}
              className="p-1 hover:opacity-50 transition-all"
              aria-label="Toggle light and dark mode"
              title="Toggle light and dark mode"
            >
              <Sun size={18} strokeWidth={1.5} className="hidden dark:block" />
              <Moon size={18} strokeWidth={1.5} className="dark:hidden" />
            </button>
            <button onClick={handleBagClick} className="relative p-1 hover:opacity-50 transition-all" aria-label={cartCount > 0 ? "Continue to checkout" : "Open gallery"}>
              <ShoppingBag size={18} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span className={`absolute -top-1 -right-1 text-[7px] font-black w-4 h-4 rounded-full flex items-center justify-center ${
                  overHero ? "bg-white text-black" : "bg-[#1A1A1A] text-white dark:bg-white dark:text-black"
                }`}>
                  {cartCount}
                </span>
              )}
            </button>
          </div>

          <button
            className="lg:hidden flex h-11 w-11 -mr-2 flex-col items-center justify-center gap-1.5 group"
            onClick={openMenu}
            aria-label="Open menu"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
          >
            <div className="w-6 h-[1px] bg-current group-hover:w-4 transition-all" />
            <div className="w-4 h-[1px] bg-current ml-auto group-hover:w-6 transition-all" />
          </button>

          <Link href={isAuthenticated ? "/account" : "/login"} className={`hidden lg:flex items-center gap-3 border ${line} px-6 py-2.5 rounded-full ${solidInvert} transition-all group`}>
             <User size={12} className="opacity-40 group-hover:opacity-100" />
             <span className="text-[8px] tracking-[0.3em] uppercase font-black">{isAuthenticated ? "My Account" : "Client Access"}</span>
          </Link>
        </div>
      </nav>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[120] flex flex-col bg-[#F9F8F3] text-[#1A1A1A] dark:bg-[#0A0A0A] dark:text-white lg:hidden"
          >
            {/* Header: same height as the nav bar so nothing jumps */}
            <div className="flex shrink-0 items-center justify-between border-b border-black/10 px-6 py-4 dark:border-white/10">
              <Link href="/" onClick={closeMenu} aria-label="Home">
                <Image src="/logo2.png" alt="Isoi Luseka" width={120} height={40} className="hidden h-10 w-auto object-contain dark:block" />
                <Image src="/logo.png" alt="Isoi Luseka" width={120} height={40} className="h-10 w-auto object-contain dark:hidden" />
              </Link>
              <button
                ref={menuCloseRef}
                onClick={closeMenu}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-black/10 transition hover:bg-black/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a96e] dark:border-white/15 dark:hover:bg-white/10"
                aria-label="Close menu"
              >
                <X size={20} strokeWidth={1.5} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-8">
              <nav aria-label="Main">
                <ul className="divide-y divide-black/10 dark:divide-white/10">
                  {[
                    { name: "Home", href: "/" },
                    { name: "Gallery", href: GALLERY_PATH },
                    { name: "Limited Editions", href: `${GALLERY_PATH}?category=Limited Edition` },
                    { name: "Inquiries", href: "/contact" },
                  ].map((link) => {
                    const current = link.href === pathname;
                    return (
                      <li key={link.name}>
                        <Link
                          href={link.href}
                          onClick={closeMenu}
                          aria-current={current ? "page" : undefined}
                          className={`flex items-center justify-between py-5 font-serif text-[1.9rem] leading-none tracking-tight transition-colors ${
                            current ? "text-[#9A7A45] dark:text-[#c9a96e]" : "hover:text-black/60 dark:hover:text-white/60"
                          }`}
                        >
                          {link.name}
                          <ArrowRight size={20} strokeWidth={1.5} className="opacity-30" aria-hidden="true" />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              {categories.length > 0 && (
                <section className="mt-8" aria-labelledby="menu-collections">
                  <h2 id="menu-collections" className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-black/45 dark:text-white/45">
                    Collections
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {categories.map((cat) => (
                      <Link
                        key={cat}
                        href={`${GALLERY_PATH}?category=${encodeURIComponent(cat)}`}
                        onClick={closeMenu}
                        className="rounded-full border border-black/15 px-4 py-2 text-sm capitalize transition hover:border-black/40 dark:border-white/15 dark:hover:border-white/40"
                      >
                        {cat.toLowerCase()}
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Footer: account + theme, always reachable with a thumb */}
            <div className="shrink-0 border-t border-black/10 px-6 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 dark:border-white/10">
              <div className="flex items-center gap-3">
                <Link
                  href={isAuthenticated ? "/account" : "/login"}
                  onClick={closeMenu}
                  className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-[#1A1A1A] text-sm font-semibold text-white transition hover:opacity-90 dark:bg-white dark:text-black"
                >
                  <User size={16} aria-hidden="true" />
                  {isAuthenticated ? "My account" : "Sign in"}
                </Link>
                <button
                  onClick={toggleTheme}
                  className="flex h-12 w-12 items-center justify-center rounded-lg border border-black/15 transition hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10"
                  aria-label="Toggle light and dark mode"
                >
                  <Sun size={18} strokeWidth={1.5} className="hidden dark:block" />
                  <Moon size={18} strokeWidth={1.5} className="dark:hidden" />
                </button>
              </div>
              {!isAuthenticated && (
                <p className="mt-3 text-center text-sm text-black/55 dark:text-white/55">
                  New here?{" "}
                  <Link href="/register" onClick={closeMenu} className="font-semibold underline underline-offset-4">
                    Create an account
                  </Link>
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
