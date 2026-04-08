"use client";

import { useEffect } from "react";
import dynamic from 'next/dynamic'; // 1. Import dynamic
import { Search, User, ShoppingBag, Instagram } from "lucide-react";

// 2. Load Gallery & Journey dynamically with SSR disabled
const FromTheField = dynamic(() => import("@/app/pages/FromTheField"), { 
  ssr: false,
  loading: () => <div className="h-[60vh] bg-[#F9F8F3] animate-pulse" />
});

const TheJourney = dynamic(() => import("@/app/pages/TheJourney"), { ssr: false });

// Standard imports for static sections
import HeroSection from "@/app/pages/HeroSection";
import SignatureWorks from "@/app/pages/SignatureWorks";
import FineArtPrints from "@/app/pages/FineArtPrints";
import BringTheWild from "@/app/pages/BringTheWild";
import Footer from "@/app/pages/Footer";
import Category from "@/app/pages/category";
import ScrollIndicator from "@/components/ScrollIndicator";

export default function Home() {
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey && (e.key === 's' || e.key === 'u')) ||
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && e.key === 'I')
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-[#F9F8F3] text-[#1A1A1A] antialiased selection:bg-none">
      <div className="fixed inset-0 z-[9999] pointer-events-none select-none print:hidden" />
      
      {/* Note: Changed from <section> to <main> or <div>. 
          Wrapping multiple sections in a single <section> h-screen 
          can sometimes cause height clipping issues.
      */}
      <main className="relative w-full">
        <HeroSection />
        <ScrollIndicator />
        <SignatureWorks />
        <FromTheField />
        <TheJourney />
        <FineArtPrints />
        <Category />
        <BringTheWild />
        <Footer />
      </main>
    </div>
  );
}