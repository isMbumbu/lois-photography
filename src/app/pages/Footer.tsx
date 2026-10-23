"use client";

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import { Search, User, ShoppingBag, Instagram, X } from "lucide-react";

const Footer: React.FC = () => {
   const [showAbout, setShowAbout] = useState(false);
   const modalRef = useRef<HTMLDivElement | null>(null);
   const closeButtonRef = useRef<HTMLButtonElement | null>(null);
   const previousActiveElementRef = useRef<HTMLElement | null>(null);

   useEffect(() => {
      if (!showAbout) return;
      previousActiveElementRef.current = document.activeElement as HTMLElement | null;

      const modal = modalRef.current;
      const focusableSelector = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';
      const focusable = modal ? Array.from(modal.querySelectorAll(focusableSelector)) as HTMLElement[] : [];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      const onKeyDown = (e: KeyboardEvent) => {
         if (e.key === 'Escape') {
            setShowAbout(false);
            return;
         }
         if (e.key === 'Tab') {
            if (focusable.length === 0) {
               e.preventDefault();
               return;
            }
            if (e.shiftKey) {
               if (document.activeElement === first) {
                  e.preventDefault();
                  last?.focus();
               }
            } else {
               if (document.activeElement === last) {
                  e.preventDefault();
                  first?.focus();
               }
            }
         }
      };

      document.addEventListener('keydown', onKeyDown);
      document.body.style.overflow = 'hidden';
      (first || closeButtonRef.current)?.focus();

      return () => {
         document.removeEventListener('keydown', onKeyDown);
         document.body.style.overflow = '';
         previousActiveElementRef.current?.focus();
      };
   }, [showAbout]);

   return (
      <>
      <footer className="bg-[#0D0D0D] light:bg-white py-24 text-[#F9F8F3] light:text-[#1A1A1A] px-6">
         <div className="max-w-7xl mx-auto flex flex-col items-center text-center">
            <div className="font-serif text-3xl uppercase tracking-widest font-bold mb-4">ISOI LUSEKA</div>
            <p className="text-[10px] uppercase tracking-[0.4em] opacity-40 mb-2 font-medium">Wildlife & Landscape Photographer</p>
            <p className="text-[10px] uppercase tracking-[0.4em] opacity-40 mb-12">Guernsey | Kenya</p>
            
            <div className="flex flex-wrap justify-center gap-8 text-[10px] uppercase tracking-[0.3em] font-light opacity-60 mb-12">
                  <a href="/pages/gallery" className="hover:opacity-100 transition-opacity">Gallery</a>
                  <a href="/register" className="hover:opacity-100 transition-opacity">Register</a>
                  <button onClick={(e) => { e.preventDefault(); setShowAbout(true); }} className="hover:opacity-100 transition-opacity">About</button>
                  <a href="/contact" className="hover:opacity-100 transition-opacity">Contact</a>
                  <a href="https://instagram.com/Isoi_Luseka" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:opacity-100 transition-opacity"><Instagram size={14} /> Instagram</a>
            </div>
            
            <div className="text-[8px] opacity-10 tracking-[0.2em] uppercase">© 2026 ISOI LUSEKA. ALL RIGHTS RESERVED.</div>
             </div>
         </footer>

         {showAbout ? (
            <div className="fixed inset-0 z-50 flex items-center justify-center">
               <div className="absolute inset-0 bg-black/70 light:bg-[#1A1A1A]/40" onClick={() => setShowAbout(false)} />
               <div
                  ref={modalRef}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="about-title"
                  className="relative max-w-3xl mx-4 bg-[#0b0b0b] light:bg-white border border-white/6 light:border-black/6 p-8 rounded shadow-lg text-white light:text-[#1A1A1A] z-10 max-h-[80vh] overflow-auto"
               >
                  <button
                     ref={closeButtonRef}
                     aria-label="Close about"
                     className="absolute top-4 right-4 p-2 rounded hover:bg-white/5 light:hover:bg-black/5"
                     onClick={() => setShowAbout(false)}
                  >
                     <X />
                  </button>
                  <h2 id="about-title" className="font-serif text-3xl italic mb-4">About</h2>
                  <div className="space-y-4 text-white/90 light:text-black/90 text-sm leading-relaxed">
                     <p>I’ve always felt caught between places.</p>

                     <p>Part of me belongs to the still coastlines and quiet hills of Guernsey, while another part belongs to the dust, warmth, and untamed rhythm of East Africa. Photography became the space where those worlds could meet.</p>

                     <p>I’m not interested in simply documenting what I see. I’m drawn to what a moment feels like — the silence before sunrise, the weight carried in an animal’s movement, the calm hidden inside wild places. Every image I create is rooted in emotion first, and technique second.</p>

                     <p>Whether I’m standing beside elephants in Amboseli or watching light disappear across distant cliffs, I’m searching for the same thing: honesty, atmosphere, and connection.</p>

                     <p>Through Isoi Photography, I want people to feel something before they even understand what they’re looking at.</p>
                  </div>
               </div>
            </div>
         ) : null}
            </>
    );
};

export default Footer;