"use client";

import React from "react";
import Image from 'next/image';

const TheJourney: React.FC = () => {
    const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

    return (
        <section className="bg-white py-16 md:py-40 px-6 md:px-16 border-y border-zinc-100 print:hidden">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 md:gap-20 items-center">
                
                {/* Image side - Responsive Sizing */}
                <div className="relative aspect-[3/4] w-full max-w-[500px] mx-auto overflow-hidden bg-zinc-50 shadow-sm">
                    <Image 
                        src={`${IMAGE_BASE}/journey.jpeg`} 
                        alt="The Journey - Nature Photography by Isoi Luseka" 
                        fill 
                        sizes="(max-width: 1024px) 90vw, 40vw"
                        className="object-cover select-none pointer-events-none" 
                        priority
                    />
                    {/* Security Shield Overlay */}
                    <div 
                        className="absolute inset-0 z-10 cursor-default" 
                        onContextMenu={(e) => e.preventDefault()}
                        onDragStart={(e) => e.preventDefault()}
                    />
                </div>

                {/* Text side - Balanced spacing for mobile */}
                <div className="max-w-md space-y-6 md:space-y-8 lg:pl-10">
                    <header className="space-y-4">
                        <span className="block text-[9px] md:text-[10px] uppercase tracking-[0.5em] text-zinc-400 font-medium">
                            The Journey
                        </span>
                        <h3 className="font-serif text-3xl md:text-5xl italic leading-[1.2] md:leading-[1.15] text-black">
                            My work is inspired by the quiet presence of nature.
                        </h3>
                    </header>

                    <div className="space-y-6 text-[13px] md:text-[14px] leading-[2.2] text-zinc-500 font-light select-none">
                        <p>
                            From the plains beneath Mount Kilimanjaro to distant coastlines, 
                            I photograph moments where the wild does not perform — it simply exists.
                        </p>
                        <p className="text-zinc-800 font-normal italic">
                            Each photograph is a reminder of the beauty, strength, and quiet power 
                            of the natural world.
                        </p>
                    </div>
                    
                    {/* Optional: Mobile Signature/Closing */}
                    <div className="pt-4 border-t border-zinc-50 w-24 lg:hidden"></div>
                </div>
            </div>
        </section>
    );
};

export default TheJourney;