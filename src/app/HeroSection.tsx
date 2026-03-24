"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Search, ShoppingBag, Menu, X } from "lucide-react";

const HeroSection: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

  return (
    <section className="relative h-screen w-full flex flex-col bg-black overflow-hidden">

      {/* NAVBAR */}
      <nav className="relative z-50 flex justify-between items-center px-6 sm:px-10 md:px-16 py-6 text-white bg-gradient-to-b from-black/40 to-transparent">
        <div className="font-serif text-xl md:text-2xl tracking-tight italic font-semibold">
          Isoi Luseka.
        </div>

        <div className="hidden lg:flex gap-8 text-sm tracking-wide opacity-70 font-light">
          {["Featured", "About", "Wildlife", "Landscapes", "Birds", "Prints", "Contact"].map((item) => (
            <a key={item} href="#" className="hover:opacity-100 transition-opacity">
              {item}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-5">
          <Search size={18} strokeWidth={1} className="cursor-pointer opacity-70 hover:opacity-100" />
          <ShoppingBag size={18} strokeWidth={1} className="cursor-pointer opacity-70 hover:opacity-100" />

          <button
            className="lg:hidden opacity-70 hover:opacity-100"
            onClick={() => setIsMenuOpen(true)}
          >
            <Menu size={24} />
          </button>
        </div>
      </nav>

      {/* MOBILE MENU */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[70] bg-black flex flex-col text-white lg:hidden">
          <div className="flex justify-between items-center p-6 border-b border-white/10">
            <div className="font-serif text-xl italic font-semibold">
              Isoi Luseka.
            </div>
            <button onClick={() => setIsMenuOpen(false)}>
              <X size={28} strokeWidth={1} />
            </button>
          </div>

          <div className="flex-1 flex flex-col items-center justify-center gap-10 text-2xl font-serif italic tracking-wide">
            {["Featured", "Wildlife", "Landscapes", "Prints", "Contact"].map((link) => (
              <a key={link} href="#" onClick={() => setIsMenuOpen(false)}>
                {link}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* IMAGE BACKGROUND */}
      <div className="absolute inset-0 z-0">
        <Image
          src={`${IMAGE_BASE}/hero-safari.jpeg`}
          alt="Elephant Safari"
          fill
          priority
          sizes="100vw"
          className="
            object-cover 
            object-[75%_center] 
            sm:object-[65%_center] 
            md:object-center
            opacity-85 md:opacity-50 
            transition-all duration-700
          "
        />

        {/* Soft cinematic overlay */}
        <div className="absolute inset-0 bg-black/30 md:bg-black/20" />

        {/* Protection layer */}
        <div
          className="absolute inset-0 z-10"
          onContextMenu={(e) => e.preventDefault()}
          onDragStart={(e) => e.preventDefault()}
        />
      </div>

      {/* CONTENT */}
      <div className="relative z-20 flex-1 flex flex-col justify-start md:justify-center px-6 sm:px-10 md:px-20 pt-10 md:pt-0 pb-16">

        {/* HEADLINE */}
        <div className="max-w-[90%] sm:max-w-lg md:max-w-2xl">
          <h1
            className="
              font-serif 
              text-white 
              text-3xl sm:text-4xl md:text-5xl 
              leading-snug 
              font-light
            "
            style={{ textShadow: "0 4px 20px rgba(0,0,0,0.7)" }}
          >
            Capturing the quiet power <br />
            of the wild{" "}
            <span className="italic text-xl md:text-3xl">&</span> <br />
            the depth of landscapes.
          </h1>
        </div>

        {/* BUTTONS */}
        <div className="flex flex-col sm:flex-row gap-3 mt-8 max-w-md w-full items-center">
          <button className="w-full sm:w-auto border border-white/40 bg-white/5 backdrop-blur-md text-white px-6 py-3 text-[10px] sm:text-xs tracking-widest font-medium hover:bg-white hover:text-black transition-all">
            Explore the gallery
          </button>

          <button className="w-full sm:w-auto border border-white/40 bg-white/5 backdrop-blur-md text-white px-6 py-3 text-[10px] sm:text-xs tracking-widest font-medium hover:bg-white hover:text-black transition-all">
            Collect fine art prints
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;