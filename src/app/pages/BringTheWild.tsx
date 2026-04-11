"use client";

import React from "react";
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from "lucide-react";
import { getImageUrl } from "@/services/api";

const BringTheWild: React.FC = () => {
    return (
        <section className="relative min-h-screen w-full flex flex-col items-center justify-center bg-[#050505] group/section">
            
            {/* 1. CINEMATIC BACKGROUND */}
            <div className="absolute inset-0 z-0">
                <Image 
                    src={getImageUrl("elephant-sky-horizon-1775630551.jpeg")} 
                    alt="Elephants in the savannah" 
                    fill 
                    unoptimized
                    className="object-cover brightness-[0.45] contrast-[1.1] transition-transform duration-[10s] group-hover/section:scale-105"
                    priority 
                />
                {/* Dual Scrim: Darkens bottom and center for readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black" />
            </div>

            {/* 2. THE BOLD ARCHITECTURE */}
            <div className="relative z-20 max-w-5xl w-full px-8 flex flex-col items-center text-center">
                
                <header className="space-y-4">
                    <span className="text-[10px] tracking-[0.8em] uppercase text-white/30 font-black block">
                        Final Dialogue
                    </span>
                    
                    {/* BOLD: Tightened tracking and reduced scale slightly for better hierarchy */}
                    <h2 className="font-serif text-white text-[12vw] md:text-8xl font-bold tracking-[-0.04em] leading-[0.85] uppercase">
                        Bring the Wild <br /> 
                        <span className="italic font-light opacity-90 lowercase tracking-tight">Into Your Space</span>
                    </h2>
                </header>
                
                <p className="mt-12 text-[15px] md:text-[18px] leading-[1.8] text-white/50 max-w-xl mx-auto font-medium tracking-tight px-4">
                    Photography has the power to transport us — to a distant horizon, 
                    a quiet moment with wildlife, or the feeling of standing beneath a vast sky.
                </p>
                
                <div className="mt-16">
                    {/* UPDATED LINK: Fixed the 404 by pointing to the correct subdirectory */}
                    <Link 
                        href="/pages/gallery"
                        className="group/btn relative flex items-center gap-8 bg-white text-black px-14 py-6 transition-all duration-300 hover:bg-neutral-100 active:scale-95 shadow-2xl"
                    >
                        <span className="text-[11px] uppercase tracking-[0.5em] font-black">
                            Explore Archive
                        </span>
                        <ArrowRight size={16} className="group-hover/btn:translate-x-2 transition-transform duration-300" />
                    </Link>
                </div>
            </div>

            {/* 3. GROUNDING SIGNATURE */}
            <div className="absolute bottom-12 left-10 md:left-24 z-30 hidden md:block">
                <p className="text-[8px] uppercase tracking-[1em] text-white/20 font-black rotate-180 [writing-mode:vertical-lr]">
                    ISOI LUSEKA — NAIROBI
                </p>
            </div>
        </section>
    );
};

export default BringTheWild;