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
  
  // Get actual cart data from Redux
  const { items } = useAppSelector((state) => state.cart);
  const cartCount = items.length;

  return (
    <>
      {/* The 'mix-blend-difference' makes text white on dark and black on light.
        We add 'bg-black/5 backdrop-blur-md' for extra legibility on busy images.
      */}
      <nav className="fixed top-0 left-0 w-full z-[100] flex justify-between items-center px-6 md:px-20 py-6 md:py-10 text-white mix-blend-difference hover:bg-black/5 transition-colors duration-500">
        
        {/* LOGO */}
        <Link href="/" className="font-serif text-xl md:text-2xl tracking-tighter italic font-semibold cursor-pointer">
          Isoi Luseka.
        </Link>

        {/* DESKTOP LINKS */}
        <div className="hidden lg:flex gap-10 text-[9px] uppercase tracking-[0.4em] font-bold">
          {["Featured", "Wildlife", "Landscapes", "Prints", "Contact"].map((item) => (
            <Link 
              key={item} 
              // Updated to /gallery to match the clean routing fix we discussed
              href={item === "Wildlife" || item === "Featured" ? "/gallery" : "#"} 
              className="opacity-40 hover:opacity-100 transition-opacity underline-offset-8 hover:underline decoration-white/20"
            >
              {item}
            </Link>
          ))}
        </div>

        {/* UTILITY ICONS */}
        <div className="flex items-center gap-4 md:gap-8">
          <div className="flex items-center gap-4 md:gap-6 pr-0 md:pr-4 md:border-r border-white/10">
            <Search size={18} strokeWidth={1.5} className="opacity-50 hover:opacity-100 transition-opacity cursor-pointer" />
            
            {/* CART ICON - Now opens the Sidebar */}
            <button 
              onClick={() => dispatch(toggleCart())}
              className="relative group cursor-pointer border-none bg-transparent p-0"
            >
              <ShoppingBag size={18} strokeWidth={1.5} className="opacity-50 group-hover:opacity-100 transition-opacity text-white" />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-white text-black text-[8px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
          
          {/* CLIENT ACCESS */}
          <Link href="/login" className="hidden md:flex items-center gap-3 cursor-pointer group text-white">
             <User size={18} strokeWidth={1.5} className="opacity-40 group-hover:opacity-100 transition-opacity" />
             <span className="text-[8px] tracking-[0.3em] uppercase font-bold opacity-30 group-hover:opacity-100 transition-all">
                Client Access
             </span>
          </Link>

          {/* MOBILE TOGGLE */}
          <button className="lg:hidden opacity-70 hover:opacity-100 transition-opacity text-white" onClick={() => setIsMenuOpen(true)}>
            <Menu size={24} strokeWidth={1.5} />
          </button>
        </div>
      </nav>

      {/* MOBILE MENU OVERLAY */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-[110] bg-[#080808] flex flex-col text-white"
          >
            <div className="flex justify-between items-center p-8 border-b border-white/5">
              <div className="font-serif text-xl italic tracking-tighter">Isoi Luseka.</div>
              <button onClick={() => setIsMenuOpen(false)}>
                <X size={32} strokeWidth={1} />
              </button>
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center gap-10 text-4xl md:text-6xl font-serif italic tracking-tight">
              {["Home", "Featured", "Wildlife", "Landscapes", "Prints", "Contact"].map((link) => (
                <Link 
                  key={link} 
                  href={link === "Home" ? "/" : link === "Wildlife" || link === "Featured" ? "/gallery" : "#"} 
                  onClick={() => setIsMenuOpen(false)} 
                  className="hover:opacity-40 transition-opacity"
                >
                  {link}
                </Link>
              ))}
            </div>

            <div className="p-12 border-t border-white/5 bg-white/5 flex flex-col items-center gap-4">
              <p className="text-[8px] tracking-[0.4em] uppercase opacity-40 font-bold">Private Gallery Access</p>
              <Link 
                href="/login" 
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center gap-3 px-10 py-4 border border-white/20 rounded-full group hover:bg-white hover:text-black transition-all"
              >
                <User size={16} strokeWidth={1.5} />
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