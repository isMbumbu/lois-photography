"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Search, ShoppingBag, Menu, X, User } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { toggleCart } from "@/lib/features/cartSlice";
import { motion, AnimatePresence } from "framer-motion";

const Navbar: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const dispatch = useAppDispatch();
  
  const { items } = useAppSelector((state) => state.cart);
  const cartCount = items.length;

  return (
    <>
      {/* Reduced padding (py-8 md:py-10) 
          Removed mix-blend-difference for stability
      */}
      <nav className="fixed top-0 left-0 w-full z-[100] flex justify-between items-center px-8 md:px-20 py-8 md:py-10 text-white pointer-events-auto">
        
        {/* LOGO - Scaled back to 2xl, keep font-bold for structure */}
        <Link href="/" className="font-serif text-xl md:text-2xl tracking-tighter italic font-bold cursor-pointer drop-shadow-sm">
          Isoi Luseka.
        </Link>

        {/* DESKTOP LINKS - Reset to 9px, but kept font-bold and increased tracking to 0.5em */}
        <div className="hidden lg:flex gap-10 text-[9px] uppercase tracking-[0.5em] font-bold drop-shadow-sm">
          {["Featured", "Wildlife", "Landscapes", "Prints", "Contact"].map((item) => (
            <Link 
              key={item} 
              href={item === "Wildlife" || item === "Featured" ? "/gallery" : "#"} 
              className="text-white/70 hover:text-white transition-all duration-300"
            >
              {item}
            </Link>
          ))}
        </div>

        {/* UTILITY ICONS - Reset stroke to 2 (cleaner) and size to 20 */}
        <div className="flex items-center gap-5 md:gap-8">
          <div className="flex items-center gap-4 md:gap-6 pr-4 md:pr-6 border-r border-white/10">
            <Search size={20} strokeWidth={2} className="text-white/60 hover:text-white transition-opacity cursor-pointer drop-shadow-sm" />
            
            <button 
              onClick={() => dispatch(toggleCart())}
              className="relative group cursor-pointer border-none bg-transparent p-0"
            >
              <ShoppingBag size={20} strokeWidth={2} className="text-white/60 group-hover:text-white transition-opacity drop-shadow-sm" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-white text-black text-[7px] font-bold w-3.5 h-3.5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
          
          <Link href="/login" className="hidden md:flex items-center gap-3 cursor-pointer group text-white">
             <User size={18} strokeWidth={2} className="text-white/50 group-hover:text-white transition-opacity" />
             <span className="text-[8px] tracking-[0.3em] uppercase font-bold text-white/40 group-hover:text-white transition-all">
                Client Access
             </span>
          </Link>

          <button className="lg:hidden text-white" onClick={() => setIsMenuOpen(true)}>
            <Menu size={26} strokeWidth={2} />
          </button>
        </div>
      </nav>

      {/* MOBILE MENU - Kept cleaner and faster */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[110] bg-[#080808] flex flex-col text-white"
          >
            <div className="flex justify-between items-center p-8 border-b border-white/5">
              <div className="font-serif text-xl italic tracking-tighter font-bold">Isoi Luseka.</div>
              <button onClick={() => setIsMenuOpen(false)}>
                <X size={32} strokeWidth={1.5} />
              </button>
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center gap-10 text-4xl font-serif italic tracking-tight">
              {["Home", "Featured", "Wildlife", "Landscapes", "Prints", "Contact"].map((link) => (
                <Link 
                  key={link} 
                  href={link === "Home" ? "/" : "/gallery"} 
                  onClick={() => setIsMenuOpen(false)} 
                  className="hover:text-white/40 transition-colors"
                >
                  {link}
                </Link>
              ))}
            </div>

            <div className="p-10 border-t border-white/5 bg-white/5 flex flex-col items-center gap-4">
              <Link 
                href="/login" 
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 px-8 py-4 border border-white/20 rounded-full group hover:bg-white hover:text-black transition-all"
              >
                <User size={16} strokeWidth={2} />
                <span className="text-[10px] tracking-[0.2em] uppercase font-bold">Sign In</span>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;