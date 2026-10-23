"use client";

import React, { useEffect, useState } from "react";
import SmartImage from "@/components/SmartImage";
import { useRouter } from "next/navigation";
import { X, ShoppingBag, Trash2, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { toggleCart, removeFromCart } from "@/lib/features/cartSlice";

const CartSidebar = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { isOpen, items } = useAppSelector((state) => state.cart);
  const [mounted, setMounted] = useState(false);

  // Hydration fix
  useEffect(() => {
    const mountTimer = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(mountTimer);
  }, []);

  // Body scroll lock
  useEffect(() => {
    if (isOpen && mounted) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen, mounted]);

  const subtotal =
    items?.reduce((acc, item) => acc + (item.price || 0), 0) || 0;

  const handleSecureAcquisition = () => {
    const firstItem = items[0];
    if (!firstItem?.id) return;

    dispatch(toggleCart());
    router.push(`/checkout?photo_id=${encodeURIComponent(String(firstItem.id))}`);
  };

  if (!mounted) return null;

  return (
    <>
      <AnimatePresence mode="wait">
        {isOpen && (
          <div className="fixed inset-0 z-[9999] overflow-hidden">
            {/* BACKDROP */}
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => dispatch(toggleCart())}
              className="absolute inset-0 bg-black/60 backdrop-blur-md cursor-crosshair"
            />

            {/* SIDEBAR */}
            <motion.aside
              key="cart-sidebar"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 32, stiffness: 250 }}
              className="absolute top-0 right-0 h-full w-full md:w-[500px] bg-[#F9F8F3] dark:bg-[#0A0A0A] shadow-2xl flex flex-col"
            >
              {/* HEADER */}
              <div className="p-8 md:p-10 flex justify-between items-center border-b border-black/5 dark:border-white/5">
                <div className="flex items-center gap-5 text-black dark:text-white">
                  <div className="relative">
                    <ShoppingBag size={18} strokeWidth={1.2} />
                    {items.length > 0 && (
                      <motion.span
                        key="cart-count"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute -top-2 -right-2 bg-[#8C7355] text-white text-[7px] w-4 h-4 rounded-full flex items-center justify-center font-bold"
                      >
                        {items.length}
                      </motion.span>
                    )}
                  </div>
                  <h2 className="font-serif text-xl italic tracking-tight uppercase">
                    Your Archive
                  </h2>
                </div>

                <button
                  onClick={() => dispatch(toggleCart())}
                  className="group p-2 text-black/30 dark:text-white/30 hover:text-black dark:hover:text-white transition-colors"
                  aria-label="Close cart"
                >
                  <X
                    size={24}
                    strokeWidth={1}
                    className="group-hover:rotate-90 transition-transform duration-500"
                  />
                </button>
              </div>

              {/* ITEMS */}
              <div className="flex-1 overflow-y-auto no-scrollbar p-8 md:p-10 space-y-10">
                {items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-6">
                    <ShoppingBag
                      size={48}
                      strokeWidth={0.5}
                      className="opacity-10 text-black dark:text-white"
                    />
                    <div className="space-y-2">
                      <p className="text-[9px] uppercase tracking-[0.4em] font-bold opacity-30 text-black dark:text-white">
                        Empty Selection
                      </p>
                      <button
                        onClick={() => dispatch(toggleCart())}
                        className="text-[9px] uppercase tracking-[0.2em] font-bold border-b border-black/10 dark:border-white/10 pb-1 hover:border-black dark:hover:border-white transition-all text-black dark:text-white"
                      >
                        Explore Gallery
                      </button>
                    </div>
                  </div>
                ) : (
                  items.map((item, index) => (
                    <motion.div
                      key={item.id ?? `fallback-${index}`} // FIXED KEY
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                      transition={{ delay: index * 0.08 }}
                      className="flex gap-6 group"
                    >
                      {/* IMAGE */}
                      <div className="relative w-24 h-32 bg-white dark:bg-[#141414] p-1.5 shadow-sm border border-black/5 dark:border-white/5 flex-shrink-0 overflow-hidden">
                        <SmartImage
                          src={item.src}
                          alt={item.title || "Print Selection"}
                          fill
                          sizes="100px"
                          className="object-cover transition-transform duration-1000 group-hover:scale-110"
                        />
                      </div>

                      {/* DETAILS */}
                      <div className="flex-1 flex flex-col justify-between py-1">
                        <div className="space-y-1">
                          <p className="text-[7px] uppercase tracking-[0.4em] text-[#8C7355] font-bold">
                            {item.category}
                          </p>
                          <h3 className="font-serif text-xl text-black/90 dark:text-white/90 tracking-tight leading-tight">
                            {item.title}
                          </h3>
                          <p className="text-[8px] text-black/40 dark:text-white/40 italic font-light">
                            Edition 01 // Archival Ink
                          </p>
                        </div>

                        <div className="flex justify-between items-end border-t border-black/5 dark:border-white/5 pt-3">
                          <p className="font-sans text-[10px] tracking-wider font-bold text-black dark:text-white uppercase">
                            KES {item.price?.toLocaleString()}
                          </p>

                          <button
                            onClick={() => item.id && dispatch(removeFromCart(item.id))}
                            className="text-black/20 dark:text-white/20 hover:text-red-900 transition-colors flex items-center gap-2 group/del"
                          >
                            <span className="text-[7px] uppercase tracking-[0.2em] font-bold opacity-0 group-hover/del:opacity-100 transition-all translate-x-1 group-hover/del:translate-x-0">
                              Remove
                            </span>
                            <Trash2 size={12} strokeWidth={1} />
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {/* FOOTER */}
              {items.length > 0 && (
                <div className="p-8 md:p-10 bg-white dark:bg-[#141414] border-t border-black/5 dark:border-white/5 space-y-8 shadow-[0_-10px_40px_rgba(0,0,0,0.02)]">
                  <div className="flex justify-between items-baseline">
                    <span className="text-[8px] uppercase tracking-[0.5em] font-bold opacity-30 text-black dark:text-white">
                      Investment
                    </span>
                    <span className="font-serif text-3xl text-black dark:text-white">
                      KES {subtotal.toLocaleString()}
                    </span>
                  </div>

                  <div className="space-y-5">
                    <p className="text-[8px] leading-[1.8] opacity-50 italic text-black dark:text-white font-medium text-center md:text-left">
                      Prints are produced on museum-quality paper. <br />
                      Hand-signed & inspected by the artist.
                    </p>

                    <button onClick={handleSecureAcquisition} className="relative w-full bg-black text-white dark:bg-white dark:text-black py-5 flex items-center justify-center gap-4 group overflow-hidden">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-[shimmer_2s_infinite]" />
                      <span className="relative text-[9px] uppercase tracking-[0.6em] font-bold">
                        Secure Acquisition
                      </span>
                      <ArrowRight
                        size={16}
                        className="relative transition-transform group-hover:translate-x-1"
                      />
                    </button>
                  </div>
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/*MOVED OUTSIDE AnimatePresence */}
      <style jsx global>{`
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </>
  );
};

export default CartSidebar;
