"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import Navbar from "@/components/Navbar";

const CollectionsPage = () => {
  const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || "";

  const collections = [
    {
      id: "limited-editions",
      title: "Limited Editions",
      subtitle: "Exclusive, signed prints in limited numbers",
      image: "/the-journey-1775630697.jpeg",
    },
    {
      id: "wildlife",
      title: "Wildlife",
      subtitle: "The raw beauty of the animal kingdom",
      image: "/the-mane-1775630349.jpeg",
    },
    {
      id: "landscapes",
      title: "Landscapes",
      subtitle: "Expansive scenes of earth and light",
      image: "/oceanic-landscape-1775630660.jpeg",
    },
    {
      id: "mother-nature",
      title: "Mother Nature",
      subtitle: "The bond between parent and child",
      image: "/elephant-birds-1775630505.jpeg",
    },
    {
      id: "beyond-the-wild",
      title: "Beyond the Wild",
      subtitle: "Coastlines of Guernsey & Scotland",
      image: "/bird-1775630378.jpeg",
      isNew: true,
    },
  ];

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#F9F7F2] text-[#1a1a1a] pt-32 pb-32 px-6 md:px-12 lg:px-20">
        
        {/* TOP NAV / BREADCRUMB */}
        <div className="flex justify-between items-center mb-20">
            <Link href="/" className="inline-flex items-center gap-3 text-[9px] uppercase tracking-[0.5em] text-black/30 hover:text-black transition-all group">
                <ArrowLeft size={12} className="group-hover:-translate-x-2 transition-transform" />
                Back to Home
            </Link>
            <p className="text-[9px] uppercase tracking-[0.4em] text-black/40 font-bold">Volume 01 / 2026</p>
        </div>

        {/* SECTION HEADER */}
        <header className="mb-24 border-l border-black/10 pl-8">
          <h2 className="text-[10px] uppercase tracking-[0.6em] text-[#8C7355] font-bold mb-4">The Collections</h2>
          <h1 className="font-serif text-5xl md:text-7xl font-light tracking-tighter italic">
            Curated <span className="not-italic">Series.</span>
          </h1>
        </header>

        {/* UNIFORM CARD GRID */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
          {collections.map((col, index) => (
            <Link 
              key={col.id} 
              href={`/gallery?category=${col.id}`}
              className="group flex flex-col space-y-6"
            >
              {/* IMAGE CARD */}
              <div className="relative aspect-[4/5] overflow-hidden bg-[#e5e5e1]">
                <Image 
                  src={`${IMAGE_BASE}${col.image}`} 
                  alt={col.title} 
                  fill 
                  unoptimized
                  // PERFORMANCE BOOSTERS:
                  // 1. Priority for the top items to trigger Preload headers
                  priority={index < 2} 
                  // 2. FetchPriority tells the browser's network stack to prioritize these pixels
                  {...(index < 2 ? { fetchPriority: "high" } : { fetchPriority: "low" })}
                  // 3. Proper sizes attribute prevents downloading 4K images on a 400px screen
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  // 4. Quality vs Speed (85 is the sweet spot for photography)
                  quality={85}
                  className="object-cover transition-transform duration-[1.5s] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-110"
                />
                
                {/* OVERLAY */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-500 z-10" />
                
                {/* NEW TAG */}
                {col.isNew && (
                  <div className="absolute top-6 right-6 z-20">
                    <span className="bg-black text-white text-[8px] font-bold uppercase tracking-[0.3em] px-4 py-2 rounded-full">
                      New Series
                    </span>
                  </div>
                )}

                {/* PLUS ICON */}
                <div className="absolute bottom-8 right-8 z-20 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
                  <div className="bg-white/90 backdrop-blur-md p-4 rounded-full text-black shadow-xl">
                    <Plus size={20} />
                  </div>
                </div>
              </div>

              {/* CARD TEXT */}
              <div className="space-y-2 px-1">
                <div className="flex items-center justify-between">
                    <h3 className="font-serif text-3xl font-light tracking-tight group-hover:italic transition-all duration-500">
                        {col.title}
                    </h3>
                    <div className="h-[1px] w-0 group-hover:w-12 bg-black/20 transition-all duration-700" />
                </div>
                <p className="text-[10px] text-black/50 font-light leading-relaxed tracking-wide uppercase">
                  {col.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* FOOTER */}
        <footer className="mt-52 pt-24 border-t border-black/5 flex flex-col md:flex-row justify-between items-center gap-12">
            <div className="text-center md:text-left">
                <p className="text-[9px] uppercase tracking-[0.5em] text-black/30 font-bold mb-2">Inquiries</p>
                <p className="font-serif text-xl italic">info@isoi-photography.co.ke</p>
            </div>
            <p className="font-serif text-sm italic text-black/40 max-w-sm text-center">
                Each print is produced on museum-quality archival paper,
                 hand-checked for the depth of color and detail.
            </p>
        </footer>
      </main>
    </>
  );
};

export default CollectionsPage;