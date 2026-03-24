"use client";

import React, { useState } from "react";
import Image from 'next/image';
import { Search, User, ShoppingBag, Menu, X } from "lucide-react";

const HeroSection: React.FC = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

    return (
        <section className="relative h-screen w-full flex flex-col bg-black overflow-hidden print:hidden">
            
            {/* Nav Bar */}
            <nav className="relative z-50 flex justify-between items-center p-6 md:p-10 text-white bg-gradient-to-b from-black/40 to-transparent">
                <div className="font-serif text-xl md:text-2xl uppercase tracking-tighter italic font-bold">
                    Isoi Luseka.
                </div>
                
                <div className="hidden lg:flex gap-8 text-[9px] uppercase tracking-[0.2em] opacity-70 font-light">
                    {["Featured", "About", "Wildlife", "Landscapes", "Birds", "Prints", "Contact"].map((item) => (
                         <a key={item} href="#" className="hover:opacity-100 transition-opacity uppercase">{item}</a>
                    ))}
                </div>

                <div className="flex items-center gap-6">
                    <Search size={18} strokeWidth={1} className="cursor-pointer opacity-70 hover:opacity-100" />
                    <ShoppingBag size={18} strokeWidth={1} className="cursor-pointer opacity-70 hover:opacity-100" />
                    
                    <button 
                        className="lg:hidden opacity-70 hover:opacity-100 transition-all"
                        onClick={() => setIsMenuOpen(true)}
                    >
                        <Menu size={24} />
                    </button>
                </div>
            </nav>

            {/* Mobile Menu Overlay */}
            {isMenuOpen && (
                <div className="fixed inset-0 z-[70] bg-black flex flex-col text-white lg:hidden">
                    <div className="flex justify-between items-center p-6 border-b border-white/5">
                        <div className="font-serif text-xl uppercase italic font-bold">Isoi Luseka.</div>
                        <button onClick={() => setIsMenuOpen(false)}><X size={28} strokeWidth={1} /></button>
                    </div>
                    <div className="flex-1 flex flex-col items-center justify-center gap-8">
                        {["Featured", "Wildlife", "Landscapes", "Prints", "Contact"].map((link) => (
                            <a key={link} href="#" className="text-2xl font-serif italic tracking-widest uppercase" onClick={() => setIsMenuOpen(false)}>{link}</a>
                        ))}
                    </div>
                </div>
            )}

            {/* THE IMAGE LAYER - NO GRADIENTS, JUST CLEAN OPACITY */}
            <div className="absolute inset-0 z-0 select-none pointer-events-none">
                <Image
                    src={`${IMAGE_BASE}/hero-safari.jpeg`} 
                    alt="Elephant Safari"
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover opacity-60 md:opacity-40 transition-opacity duration-700"
                />
                
                {/* Security Shield Overlay */}
                <div 
                    className="absolute inset-0 z-10 pointer-events-auto cursor-default" 
                    onContextMenu={(e) => e.preventDefault()}
                    onDragStart={(e) => e.preventDefault()}
                />
            </div>

            {/* CONTENT AREA */}
            <div className="relative z-20 flex-1 flex flex-col justify-center px-6 md:px-20 lg:px-32 pb-20 pointer-events-none">
                
                <div className="flex justify-start pt-12 md:pt-16 pointer-events-auto">
                    {/* Width limit ensures it looks like a magazine column on mobile */}
                    <h1 className="font-serif text-white text-2xl md:text-3xl lg:text-4xl uppercase tracking-[0.05em] leading-[1.4] max-w-[280px] md:max-w-2xl select-none">
                        Capturing the quiet power <br />
                        of the wild <span className="italic font-light lowercase text-xl md:text-3xl">&</span> <br />
                        the depth of landscapes.
                    </h1>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mt-12 pointer-events-auto">
                    <button className="border border-white/40 bg-white/5 backdrop-blur-md text-white px-8 py-4 text-[9px] tracking-[0.3em] uppercase font-bold hover:bg-white hover:text-black transition-all text-center">
                        Explore the Gallery
                    </button>
                    <button className="border border-white/40 bg-white/5 backdrop-blur-md text-white px-8 py-4 text-[9px] tracking-[0.3em] uppercase font-bold hover:bg-white hover:text-black transition-all text-center">
                        Collect Fine Art Prints
                    </button>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;