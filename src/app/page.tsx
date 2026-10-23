import FromTheField from "@/app/pages/FromTheField";
import TheJourney from "@/app/pages/TheJourney";
import HeroSection from "@/app/pages/HeroSection";
import FineArtPrints from "@/app/pages/FineArtPrints";
import BringTheWild from "@/app/pages/BringTheWild";
import Footer from "@/app/pages/Footer";
import ScrollIndicator from "@/components/ScrollIndicator";
import RootPageEffects from "@/components/RootPageEffects";
import HomePreloader from "@/components/HomePreloader";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F9F8F3] text-[#1A1A1A] dark:bg-[#0A0A0A] dark:text-[#EDEDED] antialiased selection:bg-none">
      <RootPageEffects />
      <div className="fixed inset-0 z-[9999] pointer-events-none select-none print:hidden" />
      
      {/* Note: Changed from <section> to <main> or <div>. 
          Wrapping multiple sections in a single <section> h-screen 
          can sometimes cause height clipping issues.
      */}
      <HomePreloader>
        <main className="relative w-full">
          <HeroSection />
          <ScrollIndicator />
          <FromTheField />
          <TheJourney />
          <FineArtPrints />
          <BringTheWild />
          <Footer />
        </main>
      </HomePreloader>
    </div>
  );
}