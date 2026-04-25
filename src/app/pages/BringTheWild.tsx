"use client";

import React from "react";
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from "lucide-react";
import { getImageUrl } from "@/services/api";
import { motion } from "framer-motion";

const BringTheWild: React.FC = () => {
    return (
        <section className="relative min-h-screen w-full flex flex-col items-center justify-center bg-[#050505] overflow-hidden group/section">
            
            {/* 1. IMMERSIVE BACKGROUND */}
            <div className="absolute inset-0 z-0">
                <Image 
                    src={getImageUrl("iso-0386-1776792088.jpg")} 
                    alt="Elephants in the savannah" 
                    fill 
                    unoptimized
                    className="object-cover brightness-[0.4] contrast-[1.1] transition-transform duration-[10s] group-hover/section:scale-105"
                    priority 
                />
                {/* Heavy Vignette for focus */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/60" />
            </div>

            {/* 2. THE CONTENT - MAXIMUM SCALE */}
            <div className="relative z-20 w-full max-w-[1400px] px-6 md:px-12 flex flex-col items-center text-center">
                
                <motion.header 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 1 }}
                    className="w-full"
                >
                    <span className="text-[11px] tracking-[1em] uppercase text-white/40 font-bold block mb-8">
                        The Final Dialogue
                    </span>
                    
                    {/* BOLD HERO TEXT - Massive scale for that 10/10 Impact */}
                    <h2 className="font-serif text-white text-6xl sm:text-7xl md:text-8xl lg:text-[11rem] font-bold tracking-[-0.05em] leading-[0.8] uppercase italic">
                        Bring <span className="not-italic">the</span> Wild <br /> 
                        <span className="font-light opacity-90 block mt-4 lg:mt-0 tracking-tighter lowercase text-5xl sm:text-6xl md:text-8xl lg:text-9xl">
                            Into Your Space
                        </span>
                    </h2>
                </motion.header>
                
                <motion.p 
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ delay: 0.5, duration: 1 }}
                    className="mt-12 text-lg md:text-2xl leading-relaxed text-white/60 max-w-3xl mx-auto font-light tracking-tight"
                >
                    Photography has the power to transport us—to a distant horizon or the quiet moment where the land and light align.
                </motion.p>
                
                <div className="mt-16">
                    <Link 
                        href="/pages/gallery"
                        className="group/btn flex items-center gap-10 bg-white text-black px-12 md:px-20 py-6 md:py-8 transition-all duration-500 hover:bg-[#8C7355] hover:text-white"
                    >
                        <span className="text-xs md:text-sm uppercase tracking-[0.6em] font-black">
                            Explore Archive
                        </span>
                        <ArrowRight size={20} className="group-hover/btn:translate-x-3 transition-transform duration-500" />
                    </Link>
                </div>
            </div>

            {/* 3. EDITORIAL MARGIN DETAILS */}
            <div className="absolute bottom-12 left-8 md:left-16 z-30 flex items-center gap-6">
                <div className="h-[1px] w-12 bg-white/20"></div>
                <p className="text-[10px] uppercase tracking-[0.5em] text-white/30 font-bold">
                    Isoi Luseka — Nairobi
                </p>
            </div>

            <div className="absolute bottom-12 right-8 md:right-16 z-30 text-right hidden sm:block">
                <p className="text-[9px] uppercase tracking-[0.4em] text-white/20 font-mono">
                    2026 Archive / Series 01
                </p>
            </div>

        </section>
    );
};

export default BringTheWild;