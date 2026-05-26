"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from 'next/image';
import { Loader2 } from "lucide-react";
import { fetchPhotos, getImageUrl } from "@/services/api";

interface SignaturePhoto {
    id: string | number;
    url?: string;
    image_url?: string;
    title: string;
    category?: string;
}

const SignatureWorks: React.FC = () => {
    const [photos, setPhotos] = useState<SignaturePhoto[]>([]);
    const [loading, setLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        setIsMounted(true);
        const fetchGallery = async () => {
            try {
                const data = await fetchPhotos();
                setPhotos(Array.isArray(data) ? data as SignaturePhoto[] : []);
            } catch (error) {
                console.error("Signature Fetch Error:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchGallery();
    }, []);

    // Filter for only "Limited Edition" works for this section
    const signatureItems = useMemo(() => {
        return photos
            .filter(p => p.category?.toLowerCase() === "limited edition")
            .slice(0, 2); // Get the top 2 for the two-column layout
    }, [photos]);

    const ImageShield = ({ children }: { children: React.ReactNode }) => (
        <div className="relative w-full h-full group/shield overflow-hidden">
            {children}
            <div 
                className="absolute inset-0 z-20 cursor-crosshair bg-black/0 group-hover/shield:bg-black/10 transition-colors duration-700" 
                onContextMenu={(e) => e.preventDefault()}
                onDragStart={(e) => e.preventDefault()}
            />
        </div>
    );

    if (!isMounted || loading) {
        return (
            <div className="bg-[#080808] h-[60vh] flex items-center justify-center">
                <Loader2 className="animate-spin text-white/20" size={32} />
            </div>
        );
    }

    return (
        <section className="bg-[#080808] py-24 md:py-40 px-6 md:px-20 text-white w-full overflow-hidden border-t border-white/5">
            <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start gap-20">
                
                {/* LEFT COLUMN: Narrative & Minor Feature */}
                <div className="w-full lg:w-5/12 space-y-16">
                    <div className="space-y-6">
                        <div className="flex items-center gap-4 animate-fadeIn">
                            <span className="h-[1px] w-8 bg-white/20"></span>
                            <span className="text-[9px] tracking-[0.5em] uppercase text-white/40 font-bold">Limited Series 01</span>
                        </div>
                        <h2 className="font-serif text-4xl md:text-6xl italic leading-[1.1] tracking-tight">
                            Signature <br /> <span className="not-italic opacity-90 pl-8 md:pl-16">Works.</span>
                        </h2>
                    </div>

                    <p className="text-[11px] md:text-xs leading-[2.2] max-w-xs opacity-40 font-light tracking-wide italic">
                        Archival pigment prints from the vault. strictly limited to small runs, 
                        never to be reproduced.
                    </p>

                    {/* DYNAMIC MINOR FEATURE */}
                    {signatureItems[1] && (
                        <div className="relative pt-10">
                            <div className="relative w-64 h-80 md:w-72 md:h-96 p-4 bg-[#111] border border-white/5 shadow-2xl transition-all duration-1000 group/small">
                                <ImageShield>
                                    <Image 
                                        src={signatureItems[1].url || getImageUrl(signatureItems[1].image_url || "")} 
                                        alt={signatureItems[1].title} 
                                        fill 
                                        unoptimized
                                        sizes="300px"
                                        className="object-cover grayscale hover:grayscale-0 transition-all duration-1000 scale-105 group-hover/small:scale-100"
                                    />
                                </ImageShield>
                                <div className="absolute -bottom-10 left-0 flex flex-col gap-1">
                                    <p className="text-[8px] tracking-[0.3em] uppercase opacity-30 italic font-medium">
                                        Ref. {String(signatureItems[1].id).padStart(3, '0')} / {signatureItems[1].title}
                                    </p>
                                    <p className="text-[7px] tracking-[0.2em] uppercase text-white/20 font-bold">Limited Edition</p>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="pt-20 flex items-center gap-6 group cursor-pointer w-fit">
                        <span className="text-[10px] tracking-[0.4em] uppercase opacity-40 group-hover:opacity-100 group-hover:tracking-[0.5em] transition-all duration-500 font-bold">
                            View Full Collection
                        </span>
                        <div className="h-[1px] w-12 bg-white/10 group-hover:w-20 group-hover:bg-white/60 transition-all duration-700"></div>
                    </div>
                </div>

                {/* RIGHT COLUMN: Major Feature */}
                <div className="w-full lg:w-7/12 flex justify-center lg:justify-end relative">
                    <div className="absolute -right-10 top-1/2 -translate-y-1/2 hidden xl:block">
                        <p className="rotate-90 text-[100px] font-serif italic text-white/[0.02] select-none whitespace-nowrap">
                            Vault Selection
                        </p>
                    </div>

                    {/* DYNAMIC MAIN FEATURE */}
                    {signatureItems[0] && (
                        <div className="relative group/main">
                            <div className="absolute inset-0 bg-white/[0.01] blur-3xl -m-10"></div>
                            <div className="relative aspect-[4/5] w-[85vw] max-w-[500px] overflow-hidden border border-white/10 bg-[#0c0c0c] shadow-[0_60px_100px_rgba(0,0,0,0.8)] p-6 md:p-10">
                                <div className="relative w-full h-full overflow-hidden">
                                    <ImageShield>
                                        <Image 
                                            src={signatureItems[0].url || getImageUrl(signatureItems[0].image_url || "")} 
                                            alt={signatureItems[0].title} 
                                            fill 
                                            unoptimized
                                            priority
                                            sizes="(max-width: 1024px) 80vw, 50vw"
                                            className="object-cover transition-transform duration-[4000ms] group-hover/main:scale-110 saturate-[0.7] group-hover/main:saturate-100"
                                        />
                                    </ImageShield>
                                </div>
                            </div>
                            
                            <div className="absolute -left-8 -bottom-10 bg-[#111] p-8 border border-white/5 hidden md:block">
                                <p className="text-[7px] tracking-[0.5em] uppercase text-white/20 font-bold mb-4">Provenance</p>
                                <div className="space-y-1">
                                    <p className="text-xs font-serif italic tracking-widest text-white/90">{signatureItems[0].title}</p>
                                    <p className="text-[9px] tracking-[0.2em] uppercase text-white/30 font-medium">Archival Pigment Print</p>
                                </div>
                                <div className="mt-6 flex items-center justify-between">
                                    <span className="text-[10px] text-white/50 tracking-tighter uppercase tracking-[0.2em]">Edition Only</span>
                                    <span className="h-[1px] w-12 bg-white/10"></span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <style jsx>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fadeIn {
                    animation: fadeIn 1.2s ease-out forwards;
                }
            `}</style>
        </section>
    );
};

export default SignatureWorks;
