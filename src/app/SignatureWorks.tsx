"use client";

import React from "react";
import Image from 'next/image';

const SignatureWorks: React.FC = () => {
    const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

    // A reusable wrapper to handle security across all images in this section
    const ImageShield = ({ children }: { children: React.ReactNode }) => (
        <div className="relative w-full h-full group/shield">
            {children}
            {/* The invisible layer that sits on top to block right-clicks and drags */}
            <div 
                className="absolute inset-0 z-20 cursor-default" 
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
            />
        </div>
    );

    return (
        <section className="bg-[#0D0D0D] py-24 md:py-32 px-6 md:px-20 text-white w-full print:hidden">
            <div className="flex flex-col lg:flex-row gap-16 lg:gap-0 max-w-7xl mx-auto">
                
                {/* Left Column: Text and Secondary Image */}
                <div className="w-full lg:w-1/2 md:pl-10 lg:pl-20 flex flex-col pt-0">
                    <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl italic tracking-wide leading-tight">
                        Signature Works
                    </h2>
                    
                    <div className="mt-12 md:mt-16 space-y-12">
                        <p className="text-[12px] md:text-sm leading-[2.5] max-w-sm opacity-50 font-light select-none">
                            A curated selection of photographs captured across Africa’s landscapes — from quiet wildlife
                            encounters to vast horizons beneath Mount Kilimanjaro.
                        </p>
                        
                        <div className="flex items-center gap-6 group cursor-pointer pt-4 w-fit">
                            <span className="text-[10px] tracking-[0.4em] uppercase opacity-70 group-hover:opacity-100 transition-opacity">
                                View the Collection
                            </span>
                            <div className="h-[1px] w-16 bg-white/10 group-hover:w-24 group-hover:bg-white/40 transition-all duration-700"></div>
                        </div>

                        {/* Secondary Image - Now scales on mobile instead of hiding */}
                        <div className="pt-12 flex justify-start">
                            <div className="relative w-[40vw] h-[55vw] max-w-[176px] md:w-52 md:h-72 rounded-t-full overflow-hidden border border-white/5 ring-1 ring-white/10">
                                <ImageShield>
                                    <Image 
                                        src={`${IMAGE_BASE}/white_bird_river.jpeg`} 
                                        alt="Wildlife Detail" 
                                        fill 
                                        sizes="(max-width: 768px) 40vw, 20vw"
                                        className="object-cover grayscale hover:grayscale-0 transition-all duration-1000 opacity-80 select-none pointer-events-none"
                                    />
                                </ImageShield>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Feature Image - Large Arched Frame */}
                <div className="w-full lg:w-1/2 flex justify-center lg:justify-end lg:pr-10 pt-12 lg:pt-0">
                    <div className="relative aspect-[4/5] w-[80vw] max-w-[450px] md:max-w-[500px] rounded-t-full overflow-hidden shadow-[20px_20px_60px_rgba(0,0,0,0.8)] ring-1 ring-white/10">
                        <ImageShield>
                            <Image 
                                src={`${IMAGE_BASE}/ocean_landscape.jpeg`} 
                                alt="Coastal Landscape" 
                                fill 
                                priority
                                sizes="(max-width: 1024px) 80vw, 40vw"
                                className="object-cover opacity-90 hover:opacity-100 transition-opacity duration-700 select-none pointer-events-none"
                            />
                        </ImageShield>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SignatureWorks;