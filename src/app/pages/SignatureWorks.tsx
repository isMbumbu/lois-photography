"use client";

import React from "react";
import Image from 'next/image';
import { getImageUrl } from "@/services/api";

const SignatureWorks: React.FC = () => {

    const ImageShield = ({ children }: { children: React.ReactNode }) => (
        <div className="relative w-full h-full group/shield overflow-hidden">
            {children}
            <div 
                className="absolute inset-0 z-20 cursor-crosshair bg-black/0 group-hover/shield:bg-black/10 transition-colors duration-700" 
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
            />
        </div>
    );

    return (
        <section className="bg-[#080808] py-24 md:py-40 px-6 md:px-20 text-white w-full overflow-hidden">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start gap-20">
                
                {/* LEFT COLUMN: Text & The Bird (Rectangular Frame) */}
                <div className="w-full lg:w-5/12 space-y-16">
                    <div className="space-y-6">
                        <div className="flex items-center gap-4 animate-fadeIn">
                            <span className="h-[1px] w-8 bg-white/20"></span>
                            <span className="text-[9px] tracking-[0.5em] uppercase text-white/40 font-bold">Series 01</span>
                        </div>
                        <h2 className="font-serif text-4xl md:text-6xl italic leading-[1.1] tracking-tight">
                            Signature <br /> <span className="not-italic opacity-90 pl-8 md:pl-16">Works</span>
                        </h2>
                    </div>

                    <p className="text-[11px] md:text-xs leading-[2.2] max-w-xs opacity-40 font-light tracking-wide italic">
                        A curated selection of photographs captured across Africa’s landscapes — from quiet wildlife
                        encounters to vast horizons.
                    </p>

                    {/* THE BIRD: Classic Rectangular "Gallery Mat" Frame */}
                    <div className="relative pt-10">
                        <div className="relative w-64 h-80 md:w-72 md:h-96 p-4 bg-[#111] border border-white/5 shadow-2xl transform -rotate-1 hover:rotate-0 transition-transform duration-1000">
                            <ImageShield>
                                <Image 
                                    src={getImageUrl("bird-1775630378.jpeg")} 
                                    alt="White Bird Detail" 
                                    fill 
                                    unoptimized
                                    sizes="300px"
                                    className="object-cover grayscale hover:grayscale-0 transition-all duration-1000 scale-110 group-hover/shield:scale-100"
                                />
                            </ImageShield>
                            {/* Metadata label for the print */}
                            <div className="absolute -bottom-10 left-0">
                                <p className="text-[8px] tracking-[0.3em] uppercase opacity-30 italic font-medium">Ref. 042 / White River Bird</p>
                            </div>
                        </div>
                    </div>

                    <div className="pt-20 flex items-center gap-6 group cursor-pointer w-fit">
                        <span className="text-[10px] tracking-[0.4em] uppercase opacity-40 group-hover:opacity-100 group-hover:tracking-[0.5em] transition-all duration-500 font-bold">
                            Explore Archive
                        </span>
                        <div className="h-[1px] w-12 bg-white/10 group-hover:w-20 group-hover:bg-white/60 transition-all duration-700"></div>
                    </div>
                </div>

                {/* RIGHT COLUMN: The Landscape (Soft Arched Floating Frame) */}
                <div className="w-full lg:w-7/12 flex justify-center lg:justify-end relative">
                    
                    {/* Decorative Background Element (Vertical Text) */}
                    <div className="absolute -right-10 top-1/2 -translate-y-1/2 hidden xl:block">
                        <p className="rotate-90 text-[100px] font-serif italic text-white/[0.02] select-none whitespace-nowrap">
                            Landscapes of the South
                        </p>
                    </div>

                    {/* MAIN FEATURE: The Floating Arch */}
                    <div className="relative group/main">
                        {/* The Frame shadow layer */}
                        <div className="absolute inset-0 bg-white/[0.02] rounded-t-[250px] blur-2xl -m-4"></div>
                        
                        <div className="relative aspect-[4/5] w-[85vw] max-w-[500px] rounded-t-[250px] overflow-hidden border border-white/10 shadow-[0_40px_100px_rgba(0,0,0,0.9)]">
                            <ImageShield>
                                <Image 
                                    src={getImageUrl("oceanic-landscape-1775630660.jpeg")} 
                                    alt="Signature Landscape" 
                                    fill 
                                    unoptimized
                                    priority
                                    sizes="(max-width: 1024px) 80vw, 50vw"
                                    className="object-cover transition-transform duration-[3000ms] group-hover/main:scale-110"
                                />
                            </ImageShield>
                        </div>
                        
                        {/* Floating Caption for the Arch */}
                        <div className="absolute -left-8 bottom-20 bg-black/60 backdrop-blur-md p-6 border border-white/5 hidden md:block animate-pulse-slow">
                             <p className="text-[9px] tracking-[0.4em] uppercase opacity-40 mb-2">Location</p>
                             <p className="text-xs font-serif italic tracking-widest text-white/90">Coastal Horizon</p>
                        </div>
                    </div>
                </div>
            </div>

            <style jsx>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 1.2s ease-out forwards;
                }
                .animate-pulse-slow {
                    animation: pulse 6s ease-in-out infinite;
                }
                @keyframes pulse {
                    0%, 100% { opacity: 1; transform: translateX(0); }
                    50% { opacity: 0.8; transform: translateX(5px); }
                }
            `}</style>
        </section>
    );
};

export default SignatureWorks;