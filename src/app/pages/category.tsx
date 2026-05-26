"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Plus, Loader2 } from "lucide-react";
import Navbar from "@/components/Navbar";
import { fetchPhotos, getImageUrl } from "@/services/api";

interface CollectionPhoto {
  url?: string;
  image_url?: string;
  category?: string;
}

interface DynamicCollection {
  id: string;
  displayTitle: string;
  image: string;
  count: number;
}

const CollectionsPage = () => {
  const [photos, setPhotos] = useState<CollectionPhoto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const data = await fetchPhotos();
        
        // DEBUG: See the exact raw categories from the API
        const photosData = Array.isArray(data) ? data as CollectionPhoto[] : [];
        const allRawCategories = photosData.map((p) => p.category);
        console.log("--- DEBUG: RAW API DATA ---");
        console.log("Total photos fetched:", photosData.length);
        console.log("Unique raw categories:", Array.from(new Set(allRawCategories)));
        
        setPhotos(photosData);
      } catch (error) {
        console.error("Collections Sync Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  const dynamicCollections = useMemo(() => {
    const categoryMap = new Map<string, DynamicCollection>();
    const ignoredCategories: string[] = [];

    const normalizeCategory = (value: string) =>
      value
        .toLowerCase()
        .replace(/[^\w\s]/g, "")   // remove punctuation (., etc)
        .trim();

    photos.forEach((p) => {
      if (!p.category) return;

      const raw = p.category.trim();
      const normalized = normalizeCategory(raw);

      const ignore = ["home page", "hero", "utility"];

      if (ignore.includes(normalized)) {
        if (!ignoredCategories.includes(normalized)) {
          ignoredCategories.push(normalized);
        }
        return;
      }

      if (!categoryMap.has(normalized)) {
        categoryMap.set(normalized, {
          id: normalized,
          displayTitle: raw,
          image: p.url || getImageUrl(p.image_url || ""),
          count: 0,
        });
      }

      const current = categoryMap.get(normalized);
      if (current) {
        current.count += 1;
      }
    });

  const result = Array.from(categoryMap.values());

  console.log("--- DEBUG: PROCESSING LOGIC ---");
  console.log("Ignored:", ignoredCategories);
  console.log("Final:", result.map((c) => c.displayTitle));

  return result;
}, [photos]);

  return (
    <>
      <Navbar />

      <main className="min-h-screen bg-[#F9F7F2] text-[#1a1a1a] pt-32 pb-32 px-6 md:px-12 lg:px-20">
        
        <div className="flex justify-between items-center mb-20">
            <Link href="/" className="inline-flex items-center gap-3 text-[9px] uppercase tracking-[0.5em] text-black/30 hover:text-black transition-all group">
                <ArrowLeft size={12} className="group-hover:-translate-x-2 transition-transform" />
                Back to Home
            </Link>
            <p className="text-[9px] uppercase tracking-[0.4em] text-black/40 font-bold">Archives / 2026</p>
        </div>

        <header className="mb-24 border-l border-black/10 pl-8">
          <h2 className="text-[10px] uppercase tracking-[0.6em] text-[#8C7355] font-bold mb-4">The Collections</h2>
          <h1 className="font-serif text-5xl md:text-7xl font-light tracking-tighter italic">
            Curated <span className="not-italic">Series.</span>
          </h1>
        </header>

        {loading ? (
          <div className="h-[40vh] flex flex-col items-center justify-center gap-4">
            <Loader2 className="animate-spin text-black/20" size={32} />
            <p className="text-[9px] tracking-[0.4em] uppercase opacity-40">Indexing Catalogues</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
            {dynamicCollections.map((col, index) => (
              <Link 
                key={col.id} 
                href={`/gallery?category=${encodeURIComponent(col.id)}`}
                className="group flex flex-col space-y-6"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-[#e5e5e1]">
                  <Image 
                    src={col.image} 
                    alt={col.displayTitle} 
                    fill 
                    unoptimized
                    priority={index < 3}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    className="object-cover transition-transform duration-[1.5s] ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-110"
                  />
                  
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-500 z-10" />

                  <div className="absolute bottom-8 right-8 z-20 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
                    <div className="bg-white/90 backdrop-blur-md p-4 rounded-full text-black shadow-xl">
                      <Plus size={20} />
                    </div>
                  </div>
                </div>

                <div className="space-y-2 px-1">
                  <div className="flex items-center justify-between">
                      <h3 className="font-serif text-3xl font-light tracking-tight group-hover:italic transition-all duration-500 capitalize">
                          {col.displayTitle}
                      </h3>
                      <div className="h-[1px] w-0 group-hover:w-12 bg-black/20 transition-all duration-700" />
                  </div>
                  <p className="text-[10px] text-black/50 font-bold leading-relaxed tracking-[0.3em] uppercase">
                    {col.count} {col.count === 1 ? 'Captured Work' : 'Captured Works'}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}

        <footer className="mt-52 pt-24 border-t border-black/5 flex flex-col md:flex-row justify-between items-center gap-12">
            <div className="text-center md:text-left">
                <p className="text-[9px] uppercase tracking-[0.5em] text-black/30 font-bold mb-2">Inquiries</p>
                <p className="font-serif text-xl italic">info@isoi-photography.co.ke</p>
            </div>
            <p className="font-serif text-sm italic text-black/40 max-w-sm text-center">
                Museum-quality archival prints available for each curated series.
            </p>
        </footer>
      </main>
    </>
  );
};

export default CollectionsPage;
