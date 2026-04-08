"use client";

import React from "react";
import Image from 'next/image';
import { getImageUrl } from "@/services/api";

const BringTheWild: React.FC = () => {

    return (
        <section className="relative h-[100svh] w-full flex items-center justify-center overflow-hidden text-center px-6 md:px-8 bg-black print:hidden group/section">
            
            {/* Background Image - Cleaned up Filters */}
            <Image 
                src={getImageUrl("elephant-sky-horizon-1775630551.jpeg")} 
                alt="Elephants walking across the savannah" 
                fill 
                unoptimized
                sizes="100vw"
                /* REPLACED: Removed heavy brightness, added subtle contrast */
                className="object-cover contrast-[1.05] saturate-[1.1] select-none pointer-events-none transition-transform duration-[10s] ease-out group-hover/section:scale-110"
                priority 
            />

            {/* THE FIX: CINEMATIC VIGNETTE OVERLAY */}
            {/* This keeps the sky blue but makes the center dark enough for the text */}
            <div className="absolute inset-0 z-10 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />
            <div className="absolute inset-0 z-10 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(0,0,0,0.5)_100%)]" />

            {/* Security Overlay */}
            <div 
                className="absolute inset-0 z-30 cursor-default" 
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
            />
            
            <div className="relative z-40 max-w-4xl space-y-8 md:space-y-10 text-white flex flex-col items-center">
                
                <header className="space-y-4">
                    <span className="text-[9px] tracking-[0.6em] uppercase text-white/60 font-bold block animate-fadeIn">
                        The Final Word
                    </span>
                    <h2 className="font-serif text-3xl md:text-6xl italic leading-tight tracking-wide px-4 drop-shadow-2xl">
                        Bring the Wild Into Your Space
                    </h2>
                </header>
                
                <p className="text-[13px] md:text-[15px] leading-[2.2] opacity-90 max-w-md md:max-w-xl mx-auto font-light tracking-[0.02em] px-2 italic drop-shadow-md">
                    Photography has the power to transport us — to a distant horizon, a quiet moment with wildlife, 
                    or the feeling of standing beneath a vast sky. My hope is that these images bring that same 
                    sense of wonder into your home.
                </p>
                
                <div className="pt-4 md:pt-6">
                    <button className="bg-white text-black px-12 md:px-16 py-5 md:py-6 text-[10px] uppercase tracking-[0.5em] font-bold hover:bg-[#F9F8F3] transition-all duration-700 shadow-[0_20px_50px_rgba(0,0,0,0.3)] active:scale-95">
                        Explore the Gallery
                    </button>
                    {/* Artistic Detail to ground the image */}
                    <p className="mt-8 text-[7px] tracking-[0.5em] uppercase text-white/30 font-bold">
                        Kenya — Archive Series 2026
                    </p>
                </div>
            </div>

            <style jsx>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 1.5s ease-out forwards;
                }
            `}</style>
        </section>
    );
};

export default BringTheWild;