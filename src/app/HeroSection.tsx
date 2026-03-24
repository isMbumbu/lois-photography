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
                         <a key={item} href="#" className="hover:opacity-100 transition-opacity uppercase">{item}</a>
                    ))}
                </div>

                <div className="flex items-center gap-6">
                    <Search size={18} strokeWidth={1} className="cursor-pointer opacity-70 hover:opacity-100" />
                    <User size={18} strokeWidth={1} className="hidden sm:block cursor-pointer opacity-70 hover:opacity-100" />
                    <ShoppingBag size={18} strokeWidth={1} className="cursor-pointer opacity-70 hover:opacity-100" />
                    
                    {/* Hamburger Button */}
                    <button 
                        className="lg:hidden opacity-70 hover:opacity-100 transition-all"
                        onClick={() => setIsMenuOpen(true)}
                    >
                        <Menu size={24} />
                    </button>
                </div>
            </nav>

            {/* Mobile Menu Overlay - Updated with Close Button inside */}
            {isMenuOpen && (
                <div className="fixed inset-0 z-[70] bg-black/95 backdrop-blur-xl flex flex-col text-white lg:hidden">
                    {/* Header inside the menu to hold the Close Button */}
                    <div className="flex justify-between items-center p-6 md:p-10">
                        <div className="font-serif text-xl uppercase tracking-tighter italic font-bold">
                            Isoi Luseka.
                        </div>
                        <button 
                            className="opacity-70 hover:opacity-100 transition-all"
                            onClick={() => setIsMenuOpen(false)}
                        >
                            <X size={28} strokeWidth={1.5} />
                        </button>
                    </div>

                    {/* Menu Links */}
                    <div className="flex-1 flex flex-col items-center justify-center gap-10">
                        {["Featured", "Wildlife", "Landscapes", "Prints", "Contact"].map((link) => (
                            <a 
                                key={link} 
                                href="#" 
                                className="text-2xl font-serif italic tracking-widest uppercase hover:opacity-50 transition-opacity" 
                                onClick={() => setIsMenuOpen(false)}
                            >
                                {link}
                            </a>
                        ))}
                    </div>
                </div>
            )}

            {/* THE SECURITY LAYER */}
            <div className="absolute inset-0 z-0 select-none pointer-events-none">
                <Image
                    src={`${IMAGE_BASE}/hero-safari.jpeg`} 
                    alt="Elephant Safari"
                    fill
                    priority
                    sizes="100vw"
                    className="object-cover opacity-20"
                />
                <div 
                    className="absolute inset-0 z-10 pointer-events-auto cursor-default" 
                    onContextMenu={(e) => e.preventDefault()}
                    onDragStart={(e) => e.preventDefault()}
                />
            </div>

            {/* Content Area */}
            <div className="relative z-10 flex-1 flex flex-col justify-center md:justify-between px-6 md:px-20 lg:px-32 pb-20 pointer-events-none">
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