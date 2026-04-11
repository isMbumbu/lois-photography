"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Check } from "lucide-react";

const InquiriesPage = () => {
  const [submitted, setSubmitted] = useState(false);

  return (
    <main className="min-h-screen bg-[#050505] text-white selection:bg-white selection:text-black flex flex-col justify-center relative overflow-hidden">
      {/* 1. NAV PROTECTION: Explicit spacer to ensure no overlap */}
      <div className="h-32 md:h-40 w-full shrink-0" />

      <div className="max-w-4xl w-full mx-auto px-6 md:px-12 flex-grow flex flex-col justify-center py-20 relative z-10">
        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.div
              key="form-container"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-24"
            >
              {/* Centered Minimal Header */}
              <div className="text-center space-y-4">
                <h1 className="font-serif text-6xl md:text-8xl italic tracking-tighter leading-none">
                  Inquiry.
                </h1>
                <p className="text-[10px] uppercase tracking-[0.8em] text-white/20 font-bold">
                  Acquisition // Archive
                </p>
              </div>

              {/* Centralized Form */}
              <form 
                onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}
                className="max-w-2xl mx-auto w-full space-y-12"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-12">
                  <div className="group space-y-2">
                    <label className="text-[8px] uppercase tracking-[0.4em] text-white/20 font-bold group-focus-within:text-white transition-colors">Identity</label>
                    <input 
                      required type="text" placeholder="Full name"
                      className="w-full bg-transparent border-b border-white/5 py-3 outline-none focus:border-white transition-all font-serif text-xl italic placeholder:text-white/5"
                    />
                  </div>

                  <div className="group space-y-2">
                    <label className="text-[8px] uppercase tracking-[0.4em] text-white/20 font-bold group-focus-within:text-white transition-colors">Contact</label>
                    <input 
                      required type="email" placeholder="Email address"
                      className="w-full bg-transparent border-b border-white/5 py-3 outline-none focus:border-white transition-all font-serif text-xl italic placeholder:text-white/5"
                    />
                  </div>
                </div>

                <div className="group space-y-2">
                  <label className="text-[8px] uppercase tracking-[0.4em] text-white/20 font-bold group-focus-within:text-white transition-colors">The Message</label>
                  <textarea 
                    required rows={1} placeholder="Detail your vision..."
                    className="w-full bg-transparent border-b border-white/5 py-3 outline-none focus:border-white transition-all font-serif text-xl italic placeholder:text-white/5 resize-none overflow-hidden"
                  />
                </div>

                <div className="flex justify-center pt-8">
                  <button 
                    type="submit"
                    className="group flex flex-col items-center gap-4 transition-all"
                  >
                    <div className="w-16 h-16 rounded-full border border-white/10 flex items-center justify-center group-hover:bg-white group-hover:text-black transition-all duration-500">
                      <ArrowRight size={18} strokeWidth={1} />
                    </div>
                    <span className="text-[9px] uppercase tracking-[0.6em] font-black opacity-40 group-hover:opacity-100 transition-opacity">
                      Submit Request
                    </span>
                  </button>
                </div>
              </form>
            </motion.div>
          ) : (
            <motion.div 
              key="success"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-8"
            >
              <div className="w-20 h-20 border border-white/5 bg-white/[0.02] rounded-full flex items-center justify-center mx-auto">
                 <Check size={30} strokeWidth={1} />
              </div>
              <div className="space-y-4">
                <h2 className="font-serif text-5xl italic font-light tracking-tighter">Sent to Archive.</h2>
                <p className="text-[9px] uppercase tracking-[0.5em] text-white/20">Response expected within 48 hours.</p>
              </div>
              <button 
                onClick={() => setSubmitted(false)} 
                className="text-[8px] uppercase tracking-widest text-white/10 hover:text-white pt-10 border-b border-transparent hover:border-white transition-all"
              >
                New Inquiry
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Static Footer - Stays out of the way */}
      <footer className="w-full py-10 px-6 md:px-12 flex justify-between items-center opacity-10 pointer-events-none shrink-0">
        <p className="text-[7px] uppercase tracking-[1em]">ISOI LUSEKA — 2026</p>
        <p className="text-[7px] uppercase tracking-[1em]">Nairobi, Kenya</p>
      </footer>
    </main>
  );
};

export default InquiriesPage;