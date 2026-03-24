"use client";

import React, { useState } from "react";
import Image from 'next/image';
import { Search, User, ShoppingBag, Menu, X } from "lucide-react";

const HeroSection: React.FC = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

    return (
        <section className="relative h-screen w-full flex flex-col overflow-hidden bg-black print:hidden">
            
            {/* Nav Bar */}
            <nav className="relative z-50 flex justify-between items-center p-6 md:p-10 text-white">
                <div className="font-serif text-xl md:text-2xl uppercase tracking-tighter italic font-bold">
                    Isoi Luseka.
                </div>
                
                <div className="hidden lg:flex gap-8 text-[9px] uppercase tracking-[0.2em] opacity-70 font-light">
                    {["Featured", "About", "Wildlife", "Landscapes", "Birds", "Prints", "Contact"].map((item) => (
                         <a key={item} href="#" className="hover:opacity-100 transition-opacity">{item}</a>
                    ))}
                </div>

                <div className="flex items-center gap-6">
                    <Search size={18} strokeWidth={1} className="cursor-pointer opacity-70 hover:opacity-100" />
                    <User size={18} strokeWidth={1} className="hidden sm:block cursor-pointer opacity-70 hover:opacity-100" />
                    <ShoppingBag size={18} strokeWidth={1} className="cursor-pointer opacity-70 hover:opacity-100" />
                    
                    <button 
                        className="lg:hidden opacity-70 hover:opacity-100"
                        onClick={() => setIsMenuOpen(!isMenuOpen)}
                    >
                        {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>
            </nav>

            {/* Mobile Menu Overlay */}
            {isMenuOpen && (
                <div className="fixed inset-0 z-[60] bg-black/95 backdrop-blur-xl flex flex-col items-center justify-center gap-8 text-white lg:hidden">
                    {["Featured", "Wildlife", "Landscapes", "Prints", "Contact"].map((link) => (
                        <a key={link} href="#" className="text-2xl font-serif italic tracking-widest uppercase" onClick={() => setIsMenuOpen(false)}>
                            {link}
                        </a>
                    ))}
                </div>
            )}

            {/* THE SECURITY LAYER: Background Image + Overlays */}
            <div className="absolute inset-0 z-0 select-none pointer-events-none">
                {/* 1. The Actual Image */}
                <Image
                    src={`${IMAGE_BASE}/hero-safari.jpeg`} 
                    alt="Elephant Safari"
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover opacity-20"
                />
                
                {/* 2. The Transparent Shield (Blocks right-click and dragging) */}
                <div 
                    className="absolute inset-0 z-10 pointer-events-auto cursor-default" 
                    onContextMenu={(e) => e.preventDefault()}
                    onDragStart={(e) => e.preventDefault()}
                />
            </div>

            {/* Content Area */}
            <div className="relative z-10 flex-1 flex flex-col justify-center md:justify-between px-6 md:px-20 lg:px-32 pb-20 pointer-events-none">
                
                {/* Re-enabling pointer events for buttons/links only */}
                <div className="flex justify-start pt-12 md:pt-16 pointer-events-auto">
                    <h1 className="font-serif text-white text-2xl md:text-3xl lg:text-4xl uppercase tracking-[0.05em] leading-[1.4] max-w-2xl select-none">
                        Capturing the quiet power <br className="hidden md:block"/>
                        of the wild <span className="italic font-light lowercase text-xl md:text-3xl">&</span> <br className="hidden md:block"/>
                        the depth of landscapes.
                    </h1>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 mt-10 md:mt-0 pointer-events-auto">
                    <button className="border border-white/30 bg-white/5 backdrop-blur-sm text-white px-8 py-4 text-[9px] tracking-[0.3em] uppercase font-bold hover:bg-white hover:text-black transition-all text-center">
                        Explore the Gallery
                    </button>
                    <button className="border border-white/30 bg-white/5 backdrop-blur-sm text-white px-8 py-4 text-[9px] tracking-[0.3em] uppercase font-bold hover:bg-white hover:text-black transition-all text-center">
                        Collect Fine Art Prints
                    </button>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;