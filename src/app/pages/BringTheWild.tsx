"use client";

import React from "react";
import SmartImage from "@/components/SmartImage";
import Link from 'next/link';
import { ArrowRight } from "lucide-react";
import { getImageUrl } from "@/services/api";
import { motion } from "framer-motion";

const BringTheWild: React.FC = () => {
    return (
        <section className="relative min-h-screen w-full flex flex-col bg-[#050505] overflow-hidden group/section">
            
            {/* 1. IMMERSIVE BACKGROUND */}
            <div className="absolute inset-0 z-0">
                <SmartImage 
                    src={getImageUrl("amboseli-n-p-1778440225.jpg")} 
                    alt="Amboseli landscape" 
                    fill 
                    sizes="100vw"
                    loading="eager"
                    className="object-cover brightness-[0.6] contrast-[1.1] transition-transform duration-[30s] ease-out group-hover/section:scale-110"
                />
                {/* Subtle vignette for top-left text legibility */}
                <div className="absolute inset-0 bg-gradient-to-tr from-black/20 via-transparent to-black/40" />
            </div>

            {/* 2. THE EDITORIAL CANVAS */}
            <div className="relative z-20 w-full max-w-[1800px] mx-auto px-8 md:px-16 pt-32 md:pt-40 h-full flex flex-col">
                
                <motion.div 
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ duration: 1.5, ease: [0.19, 1, 0.22, 1] }}
                    className="max-w-4xl"
                >
                    <div className="flex items-center gap-4 mb-10">
                        <span className="h-[1px] w-12 bg-[#8C7355]"></span>
                        <span className="text-[10px] tracking-[1em] uppercase text-white/60 font-medium">
                            The Final Dialogue
                        </span>
                    </div>
                    
                    {/* ASYMMETRIC HEADER - THE CORE IMPACT */}
                    <h2 className="flex flex-col text-white">
                        <span className="font-serif italic text-4xl md:text-6xl lg:text-7xl font-light tracking-tight leading-none mb-4">
                            Bring
                        </span>
                        <span className="font-serif text-7xl md:text-9xl lg:text-[13rem] font-bold uppercase tracking-[-0.05em] leading-[0.75]">
                            the Wild
                        </span>
                        <span className="font-sans text-3xl md:text-5xl lg:text-7xl font-extralight tracking-[-0.02em] mt-8 opacity-90 max-w-2xl border-t border-white/10 pt-8">
                            Into Your Space
                        </span>
                    </h2>
                </motion.div>
                
                {/* FLOATING CAPTION & BUTTON */}
                <div className="mt-auto mb-20 flex flex-col md:flex-row items-end justify-between gap-12">
                    <motion.p 
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        transition={{ delay: 0.6, duration: 1 }}
                        className="text-sm md:text-lg leading-relaxed text-white/50 max-w-sm font-light italic"
                    >
                        Photography has the power to transport us—to a distant horizon or the quiet moment where the land and light align.
                    </motion.p>
                    
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.8 }}
                    >
                        <Link 
                            href="/pages/gallery"
                            className="group/btn relative flex items-center gap-10 bg-white/5 hover:bg-white text-white hover:text-black border border-white/20 hover:border-white px-12 py-7 transition-all duration-700 backdrop-blur-md"
                        >
                            <span className="text-[10px] uppercase tracking-[0.8em] font-black">
                                Explore Archive
                            </span>
                            <ArrowRight size={20} className="group-hover:translate-x-3 transition-transform duration-500" />
                        </Link>
                    </motion.div>
                </div>
            </div>

            {/* 3. MARGINALIA DETAILS */}
            <div className="absolute top-12 right-12 z-30 hidden lg:block">
                <p className="text-[9px] uppercase tracking-[0.6em] text-white/20 font-mono [writing-mode:vertical-lr] rotate-180">
                    Art No. 0386-1776 / Nairobi Series
                </p>
            </div>

            <div className="absolute bottom-12 left-12 z-30 flex items-center gap-6">
                <p className="text-[10px] uppercase tracking-[0.4em] text-white/40 font-medium">
                    Isoi Luseka
                </p>
                <div className="h-4 w-[1px] bg-white/20"></div>
                <p className="text-[9px] uppercase tracking-[0.2em] text-white/20">
                    Fine Art Archive — 2026
                </p>
            </div>

        </section>
    );
};

export default BringTheWild;