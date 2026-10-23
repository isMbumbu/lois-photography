"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, Variants } from "framer-motion";
import { ArrowRight, Check, Plus } from "lucide-react";

/**
 * Editorial Inquiries Page
 * Aesthetic: High-fashion, minimal, archival.
 */

const InquiriesPage = () => {
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState("");
  const [identity, setIdentity] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea logic for a seamless editorial look
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [message]);

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: { 
      opacity: 1,
      transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 15 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { 
        duration: 1.2, 
        ease: [0.16, 1, 0.3, 1] as const 
      } 
    }
  };

  return (
    <main className="min-h-screen bg-[#050505] light:bg-[#F9F8F3] text-white light:text-[#1A1A1A] selection:bg-white light:selection:bg-[#1A1A1A] selection:text-black light:selection:text-white flex flex-col justify-between relative overflow-hidden">
      {/* Visual Texture */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_-20%,#1a1a1a,transparent)] light:bg-[radial-gradient(circle_at_50%_-20%,#ECE7DC,transparent)] pointer-events-none" />

      {/* Nav Spacer */}
      <div className="h-24 md:h-32 w-full shrink-0" />

      <div className="max-w-6xl w-full mx-auto px-6 md:px-12 z-10 flex-grow flex flex-col justify-center">
        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.div
              key="form-container"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0, y: -20, transition: { duration: 0.5 } }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-4"
            >
              {/* Sidebar Header */}
              <div className="lg:col-span-4 space-y-8">
                <motion.div variants={itemVariants} className="space-y-4">
                  <span className="text-[10px] font-black tracking-[0.6em] text-white/30 light:text-black/30 uppercase block">
                    Contact // Index
                  </span>
                  <h1 className="font-serif text-7xl md:text-8xl italic tracking-tighter leading-[0.8] block">
                    Inquiry
                  </h1>
                </motion.div>
                
                <motion.div variants={itemVariants} className="h-px w-12 bg-white/20 light:bg-black/20" />
                
                <motion.p variants={itemVariants} className="text-[9px] leading-relaxed uppercase tracking-[0.4em] text-white/40 light:text-black/40 max-w-[240px]">
                  Archiving your vision through digital acquisition. Expect a manifestation within 48 hours.
                </motion.p>
              </div>

              {/* Form Body */}
              <motion.form 
                variants={itemVariants}
                onSubmit={(e) => {
                  e.preventDefault();
                  // Open user's email client with prefilled message to the artist
                  const to = "Lusekaisoi98@gmail.com";
                  const subject = encodeURIComponent(`Inquiry from ${identity || "Website"}`);
                  const bodyLines = [] as string[];
                  if (identity) bodyLines.push(`Name: ${identity}`);
                  if (contactEmail) bodyLines.push(`Contact: ${contactEmail}`);
                  if (message) bodyLines.push(`\nMessage:\n${message}`);
                  const body = encodeURIComponent(bodyLines.join("\n\n"));
                  window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
                  setSubmitted(true);
                }}
                className="lg:col-span-8 space-y-20 lg:pl-20"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                  <FormField label="01. Identity" placeholder="Full Name" required value={identity} onChange={(e:any)=>setIdentity(e.target.value)} />
                  <FormField label="02. Contact" placeholder="Email Address" type="email" required value={contactEmail} onChange={(e:any)=>setContactEmail(e.target.value)} />
                </div>

                <div className="group space-y-4">
                  <div className="flex justify-between items-end border-b border-white/10 light:border-black/10 group-focus-within:border-white light:group-focus-within:border-[#1A1A1A] transition-colors duration-700">
                    <div className="space-y-4 w-full">
                        <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold group-focus-within:text-white light:group-focus-within:text-[#1A1A1A] transition-colors">
                        03. The Concept
                        </label>
                        <textarea 
                        ref={textareaRef}
                        required 
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Detail the scope of your request..."
                        className="w-full bg-transparent py-4 outline-none font-serif text-2xl md:text-3xl italic placeholder:text-white/[0.03] light:placeholder:text-black/[0.03] resize-none min-h-[60px]"
                        />
                    </div>
                    <Plus size={16} className="mb-6 text-white/20 light:text-black/20 group-focus-within:rotate-90 group-focus-within:text-white light:group-focus-within:text-[#1A1A1A] transition-all duration-700" />
                  </div>
                </div>

                <div className="flex items-center gap-10 group">
                  <button 
                    type="submit"
                    className="relative px-14 py-6 border border-white/10 light:border-black/10 rounded-full overflow-hidden transition-all duration-1000 hover:border-white/40 light:hover:border-black/40"
                  >
                    <span className="relative z-10 text-[10px] uppercase tracking-[0.5em] font-black group-hover:text-black light:group-hover:text-white transition-colors duration-500">
                      Transmit Data
                    </span>
                    <div className="absolute inset-0 bg-white light:bg-[#1A1A1A] translate-y-full group-hover:translate-y-0 transition-transform duration-[600px] ease-[0.16, 1, 0.3, 1]" />
                  </button>
                  <div className="hidden md:flex items-center gap-4 opacity-20 group-hover:opacity-100 transition-opacity duration-700">
                    <span className="text-[8px] uppercase tracking-[0.4em]">Ready</span>
                    <ArrowRight size={18} strokeWidth={1} className="group-hover:translate-x-3 transition-transform duration-700" />
                  </div>
                </div>
              </motion.form>
            </motion.div>
          ) : (
            <SuccessState onReset={() => setSubmitted(false)} />
          )}
        </AnimatePresence>
      </div>

      {/* Archival Footer */}
      <footer className="w-full py-10 px-6 md:px-12 flex justify-between items-end">
        <div className="space-y-2">
          <div className="flex gap-4 items-center">
            <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <p className="text-[8px] uppercase tracking-[0.8em] font-bold">Systems Active</p>
          </div>
          <p className="text-[7px] uppercase tracking-[0.5em] text-white/20 light:text-black/20">ISOI LUSEKA © 2026</p>
        </div>
        <div className="text-right">
          <p className="text-[8px] uppercase tracking-[0.8em] font-bold">Nairobi // KE</p>
          <p className="text-[7px] uppercase tracking-[0.5em] text-white/20 light:text-black/20">36.8219° E, 1.2921° S</p>
        </div>
      </footer>
    </main>
  );
};

/* --- Sub-Components --- */

const FormField = ({ label, ...props }: any) => (
  <div className="group space-y-4">
    <label className="text-[9px] uppercase tracking-[0.4em] text-white/20 light:text-black/20 font-bold group-focus-within:text-white light:group-focus-within:text-[#1A1A1A] transition-colors">
      {label}
    </label>
    <input 
      {...props}
      className="w-full bg-transparent border-b border-white/10 light:border-black/10 py-4 outline-none focus:border-white light:focus:border-[#1A1A1A] transition-all duration-700 font-serif text-2xl italic placeholder:text-white/[0.03] light:placeholder:text-black/[0.03]"
    />
  </div>
);

const SuccessState = ({ onReset }: { onReset: () => void }) => (
  <motion.div 
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="max-w-2xl mx-auto text-center space-y-16 py-20"
  >
    <div className="relative inline-block">
      <motion.div 
        initial={{ scale: 0, rotate: -45 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", damping: 15, stiffness: 100 }}
        className="w-24 h-24 border border-white/10 light:border-black/10 rounded-full flex items-center justify-center mx-auto bg-white/[0.02] light:bg-black/[0.02]"
      >
         <Check size={32} strokeWidth={1} />
      </motion.div>
    </div>
    <div className="space-y-8">
      <h2 className="font-serif text-6xl md:text-8xl italic tracking-tighter leading-none">Archived.</h2>
      <p className="text-[10px] uppercase tracking-[0.8em] text-white/30 light:text-black/30 leading-loose max-w-md mx-auto">
        Your inquiry has been successfully logged into the terminal.
      </p>
    </div>
    <button 
      onClick={onReset} 
      className="group inline-flex flex-col items-center gap-4 pt-12"
    >
      <span className="text-[8px] uppercase tracking-[0.6em] text-white/20 light:text-black/20 group-hover:text-white light:group-hover:text-[#1A1A1A] transition-colors">Terminate & Restart</span>
      <div className="w-px h-12 bg-white/10 light:bg-black/10 group-hover:h-20 group-hover:bg-white light:group-hover:bg-[#1A1A1A] transition-all duration-700" />
    </button>
  </motion.div>
);

export default InquiriesPage;