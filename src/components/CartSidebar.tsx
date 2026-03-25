"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { X, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { toggleCart, removeFromCart } from "@/lib/features/cartSlice";

const CartSidebar = () => {
  const dispatch = useAppDispatch();
  const { isOpen, items } = useAppSelector((state) => state.cart);
  const [mounted, setMounted] = useState(false);
  const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || "";

  // 1. Prevent Hydration Mismatch (Wait for browser)
  useEffect(() => {
    setMounted(true);
  }, []);

  const subtotal = items.reduce((acc, item) => acc + item.price, 0);

  if (!mounted) return null;

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <div className="fixed inset-0 z-[9999] overflow-hidden">
          {/* BACKDROP - Darkens the gallery behind */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch(toggleCart())}
            className="absolute inset-0 bg-black/60 backdrop-blur-md cursor-crosshair"
          />

          {/* SIDEBAR PANEL */}
          <motion.aside 
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 200 }}
            className="absolute top-0 right-0 h-full w-full md:w-[480px] bg-[#F9F8F3] shadow-2xl flex flex-col"
          >
            {/* HEADER - Magazine Style */}
            <div className="p-8 md:p-12 flex justify-between items-center border-b border-black/5">
              <div className="flex items-center gap-5">
                <div className="relative">
                  <ShoppingBag size={20} strokeWidth={1} />
                  {items.length > 0 && (
                    <span className="absolute -top-2 -right-2 bg-black text-white text-[8px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                      {items.length}
                    </span>
                  )}
                </div>
                <h2 className="font-serif text-2xl italic tracking-tight text-black">Your Collection</h2>
              </div>
              <button 
                onClick={() => dispatch(toggleCart())}
                className="p-2 hover:rotate-90 transition-transform duration-500 text-black/40 hover:text-black"
              >
                <X size={28} strokeWidth={1} />
              </button>
            </div>

            {/* ITEMS LIST - Scrollable */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-8 md:p-12 space-y-12">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-20">
                  <ShoppingBag size={64} strokeWidth={0.5} />
                  <p className="text-[10px] uppercase tracking-[0.4em] font-bold">The archive is empty</p>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-8 group">
                    {/* Image with 'Mat' border */}
                    <div className="relative w-28 h-36 bg-white p-2 shadow-md border border-black/5 flex-shrink-0 overflow-hidden">
                      <Image 
                        src={`${IMAGE_BASE}${item.src}`} 
                        alt={item.title}
                        fill
                        className="object-cover transition-transform duration-1000 group-hover:scale-110"
                      />
                    </div>
                    
                    <div className="flex-1 flex flex-col justify-between py-2">
                      <div className="space-y-1">
                        <p className="text-[8px] uppercase tracking-[0.4em] text-black/30 font-bold">{item.category}</p>
                        <h3 className="font-serif text-xl text-black/80">{item.title}</h3>
                        <p className="text-[9px] text-black/40 italic">Edition 01 // Archival Ink</p>
                      </div>
                      <div className="flex justify-between items-end border-t border-black/5 pt-4 mt-4">
                        <p className="font-medium text-xs tracking-wider">KES {item.price?.toLocaleString()}</p>
                        <button 
                          onClick={() => dispatch(removeFromCart(item.id))}
                          className="text-black/20 hover:text-black transition-colors flex items-center gap-2 group/del"
                        >
                          <span className="text-[8px] uppercase tracking-widest opacity-0 group-hover/del:opacity-100 transition-opacity">Remove</span>
                          <Trash2 size={14} strokeWidth={1} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* FOOTER - Fixed at Bottom */}
            <div className="p-8 md:p-12 bg-white border-t border-black/5 space-y-10">
              <div className="flex justify-between items-baseline">
                <span className="text-[9px] uppercase tracking-[0.5em] font-bold opacity-30 text-black">Value</span>
                <span className="font-serif text-4xl text-black">KES {subtotal.toLocaleString()}</span>
              </div>
              
              <div className="space-y-6">
                <p className="text-[9px] leading-[2] opacity-40 italic text-black font-medium">
                  Prints are professionally produced on Hahnemühle paper. 
                  Shipping is handled with archival-grade protection.
                </p>

                <button 
                  disabled={items.length === 0}
                  className="w-full bg-black text-white py-6 flex items-center justify-center gap-5 group disabled:opacity-10 disabled:grayscale transition-all"
                >
                  <span className="text-[9px] uppercase tracking-[0.6em] font-bold">Finalize Acquisition</span>
                  <ArrowRight size={18} className="transition-transform group-hover:translate-x-2" />
                </button>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
};

export default CartSidebar;