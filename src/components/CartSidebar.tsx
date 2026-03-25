"use client";

import React from "react";
import Image from "next/image";
import { X, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { toggleCart, removeFromCart } from "@/lib/features/cartSlice";
// Assuming you have these in your store/slices
// import { toggleCart, removeFromCart } from "@/lib/store/cartSlice"; 

const CartSidebar = () => {
  const dispatch = useAppDispatch();
  const { isOpen, items } = useAppSelector((state) => state.cart);
  const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

  const subtotal = items.reduce((acc, item) => acc + item.price, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* BACKDROP */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch(toggleCart())}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[100] cursor-crosshair"
          />

          {/* SIDEBAR PANEL */}
          <motion.aside 
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full md:w-[450px] bg-[#F9F8F3] z-[101] shadow-2xl flex flex-col"
          >
            {/* HEADER */}
            <div className="p-8 md:p-12 flex justify-between items-center border-b border-black/5">
              <div className="flex items-center gap-4">
                <ShoppingBag size={18} strokeWidth={1.5} />
                <h2 className="font-serif text-2xl italic">Your Collection</h2>
                <span className="text-[10px] bg-black text-white px-2 py-1 rounded-full font-bold">
                  {items.length}
                </span>
              </div>
              <button 
                onClick={() => dispatch(toggleCart())}
                className="hover:rotate-90 transition-transform duration-500"
              >
                <X size={24} strokeWidth={1} />
              </button>
            </div>

            {/* ITEMS LIST */}
            <div className="flex-1 overflow-y-auto no-scrollbar p-8 md:p-12 space-y-10">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-6 opacity-30">
                  <ShoppingBag size={48} strokeWidth={0.5} />
                  <p className="text-[10px] uppercase tracking-[0.3em]">The collection is empty</p>
                </div>
              ) : (
                items.map((item) => (
                  <div key={item.id} className="flex gap-6 group">
                    <div className="relative w-24 h-32 bg-white p-1 shadow-sm overflow-hidden">
                      <Image 
                        src={`${IMAGE_BASE}${item.src}`} 
                        alt={item.title}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>
                    <div className="flex-1 flex flex-col justify-between py-1">
                      <div>
                        <p className="text-[8px] uppercase tracking-widest opacity-40 mb-1">{item.category}</p>
                        <h3 className="font-serif text-lg">{item.title}</h3>
                        <p className="text-[10px] opacity-60 italic">Limited Edition Archival Print</p>
                      </div>
                      <div className="flex justify-between items-end">
                        <p className="font-medium text-sm">KES {item.price.toLocaleString()}</p>
                        <button 
                          onClick={() => dispatch(removeFromCart(item.id))}
                          className="text-black/20 hover:text-red-900 transition-colors"
                        >
                          <Trash2 size={14} strokeWidth={1.5} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* FOOTER / CHECKOUT */}
            <div className="p-8 md:p-12 bg-white border-t border-black/5 space-y-8">
              <div className="flex justify-between items-end">
                <span className="text-[10px] uppercase tracking-[0.4em] font-bold opacity-30">Subtotal</span>
                <span className="font-serif text-3xl">KES {subtotal.toLocaleString()}</span>
              </div>
              
              <p className="text-[9px] leading-relaxed opacity-40 italic">
                Shipping and taxes calculated at checkout. Every print is inspected, signed, and numbered by Isoi Luseka before dispatch.
              </p>

              <button 
                disabled={items.length === 0}
                className="w-full bg-black text-white py-6 flex items-center justify-center gap-4 group disabled:opacity-20 disabled:cursor-not-allowed"
              >
                <span className="text-[10px] uppercase tracking-[0.5em] font-bold">Begin Acquisition</span>
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-2" />
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartSidebar;