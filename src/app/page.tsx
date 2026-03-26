"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Search, User, ShoppingBag, Instagram } from "lucide-react";
import FromTheField from "@/app/pages/FromTheField";
import HeroSection from "@/app/pages/HeroSection";
import SignatureWorks from "@/app/pages/SignatureWorks";
import TheJourney from "@/app/pages/TheJourney";
import FineArtPrints from "@/app/pages/FineArtPrints";
import BringTheWild from "@/app/pages/BringTheWild";
import Footer from "@/app/pages/Footer";
import Category from "@/app/pages/category";
import ScrollIndicator from "@/components/ScrollIndicator";


export default function Home() {

  useEffect(() => {
    // 1. Disable Right-Click globally
    const handleContextMenu = (e: MouseEvent) => e.preventDefault();
    
    // 2. Disable Keyboard Shortcuts (Inspect Element, Save Page, etc.)
    const handleKeyDown = (e: KeyboardEvent) => {
      // Blocks Ctrl+S, Ctrl+U (View Source), and F12/Ctrl+Shift+I (Inspect)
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
      {/* 3. The Global Invisible Shield */}
      <div className="fixed inset-0 z-[9999] pointer-events-none select-none print:hidden" />
      
      <section className="relative h-screen w-full">
      <HeroSection />
      <ScrollIndicator /><SignatureWorks />
      <FromTheField />
      <TheJourney />
      <FineArtPrints />
      <Category />
      <BringTheWild />
      <Footer />
      </section>
      
    </div>
  );
}