"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { Search, User, ShoppingBag, Instagram } from "lucide-react";
import FromTheField from "@/app/FromTheField";
import HeroSection from "@/app/HeroSection";
import SignatureWorks from "@/app/SignatureWorks";
import TheJourney from "@/app/TheJourney";
import FineArtPrints from "@/app/FineArtPrints";
import BringTheWild from "@/app/BringTheWild";
import Footer from "@/app/Footer";


// Redux Integration


export default function Home() {

  return (
    <div className="flex flex-col min-h-screen bg-[#F9F8F3] text-[#1A1A1A] antialiased selection:bg-[#4D463F] selection:text-white">
      
      <HeroSection />
      <SignatureWorks />
      <FromTheField />
      <TheJourney />
      <FineArtPrints />
      <BringTheWild />
      <Footer />
    </div>
  );
}