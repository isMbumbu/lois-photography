"use client";

import React from "react";
import Image from 'next/image';
import { getImageUrl } from "@/services/api";

const TheJourney: React.FC = () => {

    return (
        <section className="bg-white py-24 md:py-48 px-8 md:px-20 border-y border-zinc-50 overflow-hidden print:hidden">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 md:gap-32 items-center">
                
                {/* 1. IMAGE SIDE - Editorial Floating Frame */}
                <div className="relative group/journey w-full flex justify-center lg:justify-start">
                    {/* The "Matted" Border Layer */}
                    <div className="relative aspect-[3/4] w-full max-w-[480px] p-4 bg-white shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] border border-zinc-100 transition-all duration-1000 group-hover/journey:shadow-[0_40px_80px_-15px_rgba(0,0,0,0.15)]">
                        <div className="relative w-full h-full overflow-hidden bg-zinc-50">
                            <Image 
                                src={getImageUrl("the-journey-1775630697.jpeg")} 
                                alt="The Journey - Nature Photography by Isoi Luseka" 
                                fill 
                                unoptimized
                                sizes="(max-width: 1024px) 90vw, 40vw"
                                className="object-cover transition-transform duration-[4000ms] ease-out group-hover/journey:scale-110" 
                                priority
                            />
                            {/* Security & Hover Tint */}
                            <div 
                                className="absolute inset-0 z-10 cursor-default group-hover/journey:bg-black/5 transition-colors duration-700" 
                                onContextMenu={(e) => e.preventDefault()}
                                onDragStart={(e) => e.preventDefault()}
                            />
                        </div>

                        {/* Corner Detail - Archival feel */}
                        <div className="absolute -bottom-6 -right-6 hidden md:block">
                            <div className="bg-white p-4 border border-zinc-100 shadow-sm">
                                <p className="text-[8px] tracking-[0.4em] uppercase text-zinc-300 font-bold rotate-90 origin-center">
                                    Archive 2026
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* 2. TEXT SIDE - Refined Artist Statement */}
                <div className="max-w-lg space-y-10 md:space-y-14">
                    <header className="space-y-6">
                        <div className="flex items-center gap-4">
                            <span className="h-[1px] w-12 bg-zinc-200"></span>
                            <span className="text-[9px] uppercase tracking-[0.6em] text-zinc-400 font-bold">
                                The Journey
                            </span>
                        </div>
                        <h3 className="font-serif text-4xl md:text-6xl italic leading-[1.1] text-black tracking-tight">
                            Inspired by <br />
                            <span className="not-italic opacity-80 pl-8 md:pl-16">the quiet</span> <br />
                            presence of nature.
                        </h3>
                    </header>

                    <div className="space-y-8 text-[12px] md:text-[14px] leading-[2.4] text-zinc-500 font-light max-w-sm">
                        <p className="first-letter:text-4xl first-letter:font-serif first-letter:mr-3 first-letter:float-left first-letter:text-black">
                            From the plains beneath Mount Kilimanjaro to distant coastlines, 
                            I photograph moments where the wild does not perform — it simply exists.
                        </p>
                        <p className="text-zinc-900 font-medium italic border-l-2 border-zinc-100 pl-6 py-2">
                            "Each photograph is a reminder of the beauty, strength, and quiet power 
                            of the natural world."
                        </p>
                    </div>
                    
                    {/* Artistic Footer Signature */}
                    <div className="pt-8 flex items-center justify-between">
                        <div className="space-y-2">
                            <p className="text-[8px] uppercase tracking-widest text-zinc-300 font-bold">Artist Signature</p>
                            <p className="font-serif text-xl italic text-zinc-800">Isoi Luseka.</p>
                        </div>
                        <div className="h-20 w-[1px] bg-zinc-100 hidden md:block"></div>
                    </div>
                </div>
            </div>

            {/* Subtle Entrance Animation */}
            <style jsx>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(30px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                section {
                    animation: slideUp 1.5s ease-out forwards;
                }
            `}</style>
        </section>
    );
};

export default TheJourney;