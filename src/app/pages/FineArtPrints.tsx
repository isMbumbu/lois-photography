"use client";

import React, { useState, useEffect } from "react";
import Image from 'next/image';
import { getImageUrl, fetchPhotos } from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";

const FineArtPrints: React.FC = () => {
    const defaultImages = ["iso-0385-1776791695.jpg", "0r6a4960-1776787210.jpg", "iso-0070-1776790914.jpg"];
    const [currentImage, setCurrentImage] = useState(0);
    const [images, setImages] = useState<string[]>(defaultImages);

    const pickRandomImages = (items: string[], count: number) => {
        const shuffled = [...items];
        for (let i = shuffled.length - 1; i > 0; i -= 1) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled.slice(0, count);
    };

    useEffect(() => {
        let active = true;

        const fetchRandomImages = async () => {
            try {
                const data = await fetchPhotos();
                if (!active || !Array.isArray(data) || data.length === 0) return;

                const imageUrls = data
                    .filter((photo: any) => {
                        const category = photo.category?.toString().trim();
                        const filename = (photo.image_url || photo.url || "").toString().toLowerCase();
                        const title = photo.title?.toString().toLowerCase() || "";

                        const isJourneyImage = title.includes("journey") || filename.includes("thejourney");
                        const hasCategory = Boolean(category);

                        return hasCategory && !isJourneyImage;
                    })
                    .map((photo: any) => photo.image_url || photo.url || "")
                    .filter((src: string) => typeof src === "string" && src.trim().length > 0);

                if (imageUrls.length > 0) {
                    const maxCount = Math.min(5, imageUrls.length);
                    const minCount = Math.min(3, maxCount);
                    const pickCount = minCount === maxCount
                        ? maxCount
                        : Math.floor(Math.random() * (maxCount - minCount + 1)) + minCount;

                    setImages(pickRandomImages(imageUrls, pickCount));
                    setCurrentImage(0);
                }
            } catch (error) {
                console.error("FineArtPrints fetch error:", error);
            }
        };

        fetchRandomImages();

        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentImage((prev) => (prev + 1) % images.length);
        }, 8000);
        return () => clearInterval(interval);
    }, [images.length]);

    return (
        <section className="bg-[#111111] py-24 md:py-48 px-8 text-[#F9F8F3] overflow-hidden">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center gap-16 md:gap-32">
                
                {/* THE "MATTE" FRAME - Elevated to 10/10 Gallery Style */}
                <div className="w-full lg:w-3/5 group/frame relative">
                    {/* Subtle halo glow behind the frame */}
                    <div className="absolute inset-0 bg-white/[0.02] blur-[100px] rounded-full scale-75 pointer-events-none" />

                    <div className="relative bg-white p-8 md:p-14 shadow-[0_50px_100px_-20px_rgba(0,0,0,0.6)] transition-transform duration-1000 group-hover/frame:-rotate-1">
                        <div className="relative aspect-[3/2] overflow-hidden shadow-[inset_0_0_20px_rgba(0,0,0,0.1)] bg-zinc-100">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentImage}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 1.5 }}
                                    className="absolute inset-0"
                                >
                                    <Image 
                                        src={getImageUrl(images[currentImage])} 
                                        alt="Fine Art Print" 
                                        fill 
                                        unoptimized
                                        sizes="(max-width: 1024px) 90vw, 60vw"
                                        className="object-cover select-none transition-transform duration-[4000ms] group-hover/frame:scale-110" 
                                        onContextMenu={(e) => e.preventDefault()}
                                        onDragStart={(e) => e.preventDefault()} 
                                    />
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        {/* Museum Details - Pencil-thin typography below the image */}
                        <div className="mt-8 flex justify-between items-end opacity-20 select-none">
                            <div className="space-y-1">
                                <p className="text-[7px] tracking-[0.4em] uppercase font-bold text-black">Edition No. 0{currentImage + 1} / 25</p>
                                <p className="font-serif italic text-[10px] text-black">Mount Kilimanjaro Series</p>
                            </div>
                            <p className="font-serif italic text-sm text-black pr-2">I. Luseka</p>
                        </div>
                    </div>
                </div>

                {/* SALES COPY - Editorial Spacing */}
                <div className="w-full lg:w-2/5 space-y-12">
                    <header className="space-y-4">
                         <div className="flex items-center gap-4 animate-pulse">
                            <span className="h-[1px] w-8 bg-white/20"></span>
                            <span className="text-[9px] tracking-[0.5em] uppercase text-white/40 font-bold">Limited Acquisition</span>
                        </div>
                        <h2 className="font-serif text-4xl md:text-6xl italic tracking-tight leading-tight text-white">
                            Fine Art Prints
                        </h2>
                    </header>

                    <div className="space-y-8 text-[14px] md:text-[15px] leading-[2.4] opacity-70 font-light tracking-wide italic">
                        <p>Each photograph is available as a carefully produced fine art print.</p>
                        <p className="not-italic text-white/90">
                            Printed on museum-quality paper and available in limited editions, 
                            these pieces are created for collectors who wish to bring a piece 
                            of the wild into their space.
                        </p>
                    </div>

                </div>
            </div>
        </section>
    );
};

export default FineArtPrints;
