import FromTheField from "@/app/pages/FromTheField";
import TheJourney from "@/app/pages/TheJourney";
import HeroSection from "@/app/pages/HeroSection";
import SaleShowcase from "@/app/pages/SaleShowcase";
import FineArtPrints from "@/app/pages/FineArtPrints";
import BringTheWild from "@/app/pages/BringTheWild";
import Footer from "@/app/pages/Footer";
import ScrollIndicator from "@/components/ScrollIndicator";
import HomePreloader from "@/components/HomePreloader";
import { SITE_NAME, SITE_URL } from "@/lib/photos";

// Tells search engines who the site belongs to and links the Instagram profile
const organization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/icon.png`,
  founder: { "@type": "Person", name: "Isoi Luseka", jobTitle: "Photographer" },
  address: { "@type": "PostalAddress", addressLocality: "Nairobi", addressCountry: "KE" },
  sameAs: ["https://instagram.com/Isoi_Luseka"],
};

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F9F8F3] text-[#1A1A1A] dark:bg-[#0A0A0A] dark:text-[#EDEDED] antialiased selection:bg-none">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }} />
      <HomePreloader>
        <div className="relative w-full">
          <HeroSection />
          <ScrollIndicator />
          <SaleShowcase />
          <FromTheField />
          <TheJourney />
          <FineArtPrints />
          <BringTheWild />
          <Footer />
        </div>
      </HomePreloader>
    </div>
  );
}
