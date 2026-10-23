"use client";

import React from "react";
import SmartImage from "@/components/SmartImage";
import { getImageUrl } from "@/services/api";

const TheJourney: React.FC = () => {
    const image = "thejourney-3-1778440703.jpg";

    return (
        <section className="bg-white dark:bg-[#0F0F0F] py-24 md:py-44 px-6 md:px-20 border-y border-zinc-50 dark:border-white/5 overflow-hidden relative">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-24 items-start">
                
                {/* 1. IMAGE SIDE - Sticky Frame */}
                <div className="lg:sticky lg:top-32 w-full flex justify-center lg:justify-start">
                    <div className="relative aspect-[3/4] w-full max-w-[500px] p-4 bg-white dark:bg-[#161616] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.1)] dark:shadow-[0_40px_100px_-20px_rgba(0,0,0,0.6)] border border-zinc-100 dark:border-white/5 group/journey">
                        <div className="relative w-full h-full overflow-hidden bg-zinc-50 dark:bg-[#1C1C1C]">
                            <SmartImage 
                                src={getImageUrl(image)} 
                                alt="Archival Nature Photography" 
                                fill 
                                sizes="(max-width: 1023px) 100vw, 500px"
                                loading="eager"
                                className="object-cover transition-transform duration-[6000ms] scale-100 group-hover/journey:scale-110" 
                            />
                            
                            {/* Protection Scrim */}
                            <div className="absolute inset-0 z-10" onContextMenu={(e) => e.preventDefault()} />
                        </div>
                    </div>
                </div>

                {/* 2. TEXT SIDE - Rhythmic Typography */}
                <div className="flex flex-col space-y-12 md:space-y-20">
                    <header className="space-y-6">
                        <div className="flex items-center gap-4">
                            <span className="h-[1px] w-12 bg-zinc-200 dark:bg-white/15"></span>
                            <span className="text-[9px] uppercase tracking-[0.8em] text-zinc-400 dark:text-white/40 font-bold">The Narrative</span>
                        </div>
                        <h3 className="font-serif text-5xl md:text-8xl italic leading-[0.9] text-black dark:text-white tracking-tighter">
                            The Journey.
                        </h3>
                    </header>

                    <div className="space-y-10 text-[14px] md:text-[15px] leading-[2.2] text-zinc-500 dark:text-white/55 font-light">
                        <div className="space-y-6">
                            <p className="text-xl md:text-2xl text-black dark:text-white font-serif italic leading-snug">
                                "I started because I didn’t want to forget how certain places made me feel."
                            </p>
                            <p>
                                From the vast plains of Kenya to quiet coastlines, every journey has been shaped by patience, curiosity, and a deep respect for nature.
                            </p>
                        </div>

                        <div className="pl-8 border-l border-zinc-100 dark:border-white/10 space-y-6 italic text-zinc-400 dark:text-white/40">
                            <p>
                                Some moments take hours. Some take days. And some never come at all. But when everything aligns—the light, the stillness, the presence—those are the moments that stay with you.
                            </p>
                        </div>

                        <div className="bg-[#F9F8F3] dark:bg-[#161616] p-8 space-y-4 border border-black/5 dark:border-white/5">
                            <p className="text-[10px] uppercase tracking-[0.4em] text-zinc-400 dark:text-white/35 font-bold">Journal Entry — 2026</p>
                            <p className="font-serif italic text-lg text-zinc-700 dark:text-white/75">
                                Photography takes me into a different world—one where everything slows down and presence matters. What I capture isn’t just what I see, but what it feels like to be there.
                            </p>
                        </div>

                        <p>
                            Each image is part of that journey. A small window into a world that is often fast-moving, yet deeply still. I invite you to experience that too.
                        </p>
                    </div>
                    
                    <footer className="pt-10 flex items-center justify-between border-t border-zinc-50 dark:border-white/5">
                        <div className="space-y-1">
                            <p className="text-[8px] uppercase tracking-widest text-zinc-300 dark:text-white/25 font-bold">Artist Signature</p>
                            <p className="font-serif text-3xl italic text-black dark:text-white">Isoi Luseka</p>
                        </div>
                        <div className="text-right">
                            <p className="text-[9px] text-zinc-300 dark:text-white/25 uppercase tracking-widest">Nairobi, Kenya</p>
                        </div>
                    </footer>
                </div>
            </div>
        </section>
    );
};

export default TheJourney;