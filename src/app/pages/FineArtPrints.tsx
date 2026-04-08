"use client";

import React from "react";
import Image from 'next/image';
import { getImageUrl } from "@/services/api";

const FineArtPrints: React.FC = () => {

    return (
        <section className="bg-[#111111] py-24 md:py-48 px-8 text-[#F9F8F3] overflow-hidden">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16 md:gap-32">
                
                {/* THE "MATTE" FRAME - Elevated to 10/10 Gallery Style */}
                <div className="w-full lg:w-3/5 group/frame relative">
                    {/* Subtle halo glow behind the frame */}
                    <div className="absolute inset-0 bg-white/[0.02] blur-[100px] rounded-full scale-75 pointer-events-none" />

                    <div className="relative bg-white p-8 md:p-14 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.6)] transition-transform duration-1000 group-hover/frame:-rotate-1">
                        <div className="relative aspect-[3/2] overflow-hidden shadow-[inset_0_0_20px_rgba(0,0,0,0.1)] bg-zinc-100">
                            <Image 
                                src={getImageUrl("kilimanjaro-1775630578.jpeg")} 
                                alt="Fine Art Print" 
                                fill 
                                unoptimized
                                sizes="(max-width: 1024px) 90vw, 60vw"
                                className="object-cover select-none transition-transform duration-[4000ms] group-hover/frame:scale-110" 
                                onContextMenu={(e) => e.preventDefault()}
                                onDragStart={(e) => e.preventDefault()} 
                            />
                        </div>

                        {/* Museum Details - Pencil-thin typography below the image */}
                        <div className="mt-8 flex justify-between items-end opacity-20 select-none">
                            <div className="space-y-1">
                                <p className="text-[7px] tracking-[0.4em] uppercase font-bold text-black">Edition No. 01 / 25</p>
                                <p className="font-serif italic text-[10px] text-black">Mount Kilimanjaro Series</p>
                            </div>
                            <p className="font-serif italic text-sm text-black pr-2">I. Luseka</p>
                        </div>
                    </div>
                </div>

                {/* SALES COPY - Editorial Spacing */}
                <div className="w-full lg:w-2/5 space-y-12">
                    <header className="space-y-4">
                         <div className="flex items-center gap-4 animate-pulse">
                            <span className="h-[1px] w-8 bg-white/20"></span>
                            <span className="text-[9px] tracking-[0.5em] uppercase text-white/40 font-bold">Limited Acquisition</span>
                        </div>
                        <h2 className="font-serif text-4xl md:text-6xl italic tracking-tight leading-tight text-white">
                            Fine Art Prints
                        </h2>
                    </header>

                    <div className="space-y-8 text-[14px] md:text-[15px] leading-[2.4] opacity-70 font-light tracking-wide italic">
                        <p>Each photograph is available as a carefully produced fine art print.</p>
                        <p className="not-italic text-white/90">
                            Printed on museum-quality paper and available in limited editions, 
                            these pieces are created for collectors who wish to bring a piece 
                            of the wild into their space.
                        </p>
                    </div>

                    <div className="pt-6">
                        <button className="group relative overflow-hidden border border-white/20 bg-white/5 backdrop-blur-sm px-14 py-6 text-[10px] uppercase tracking-[0.5em] font-bold transition-all hover:bg-white hover:text-black">
                            Collect a Print
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default FineArtPrints;