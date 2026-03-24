"use client";

import React from "react";
import Image from 'next/image';

const BringTheWild: React.FC = () => {
    const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

    return (
        <section className="relative h-[100svh] w-full flex items-center justify-center overflow-hidden text-center px-6 md:px-8 bg-black print:hidden">
            {/* Background Image - Adjusted Focal Point */}
            <Image 
                src={`${IMAGE_BASE}/elephants_walking.png`} 
                alt="Elephants walking across the savannah - Photography by Isoi Luseka" 
                fill 
                sizes="100vw"
                /* 'object-center' often fails on mobile for wide shots. 
                   If the elephants are on the right or left, change 'object-center' 
                   to 'object-right' or 'object-left' to keep them in view.
                */
                className="object-cover brightness-[0.4] md:brightness-[0.5] select-none pointer-events-none transition-opacity duration-1000"
                priority 
            />

            {/* Security Overlay for the full section */}
            <div 
                className="absolute inset-0 z-10 cursor-default" 
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
            />
            
            <div className="relative z-20 max-w-4xl space-y-8 md:space-y-10 text-white flex flex-col items-center">
                
                {/* Scaled down the heading slightly for mobile to prevent 4+ line wraps */}
                <h2 className="font-serif text-2xl md:text-5xl italic leading-tight tracking-wide px-4">
                    Bring the Wild Into Your Space
                </h2>
                
                {/* Adjusted leading and size for better mobile readability */}
                <p className="text-[13px] md:text-[15px] leading-[2] md:leading-[2.2] opacity-80 max-w-md md:max-w-xl mx-auto font-light tracking-[0.02em] px-2">
                    Photography has the power to transport us — to a distant horizon, a quiet moment with wildlife, 
                    or the feeling of standing beneath a vast sky. My hope is that these images bring that same 
                    sense of wonder into your home.
                </p>
                
                <div className="pt-4 md:pt-6">
                    <button className="bg-white text-black px-10 md:px-12 py-4 md:py-5 text-[9px] md:text-[10px] uppercase tracking-[0.4em] md:tracking-[0.5em] font-bold hover:bg-[#F9F8F3] transition-all duration-700 shadow-2xl active:scale-95">
                        Explore the Gallery
                    </button>
                </div>
            </div>
        </section>
    );
};

export default BringTheWild;