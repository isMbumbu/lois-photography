import Image from "next/image";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-[#F9F8F3] text-[#1A1A1A] antialiased">
      
      {/* 1. HERO SECTION */}
      <section className="relative h-screen w-full flex flex-col overflow-hidden bg-[#1A1A1A]">
        <nav className="relative z-20 flex justify-between items-center p-8 text-white/90">
          <div className="font-serif text-2xl uppercase tracking-tighter italic">Isoi Luseka.</div>
          <div className="hidden md:flex gap-8 text-[10px] uppercase tracking-[0.3em]">
            <a href="#" className="hover:text-white transition-colors">Featured</a>
            <a href="#" className="hover:text-white transition-colors">Wildlife</a>
            <a href="#" className="hover:text-white transition-colors">Landscapes</a>
            <a href="#" className="hover:text-white transition-colors">Prints</a>
          </div>
        </nav>

        <div className="absolute inset-0 z-0">
          <Image
            src="/images/gallery/hero-safari.jpeg" 
            alt="Elephant Safari"
            fill
            className="object-cover opacity-70"
            priority
          />
        </div>

        <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-6">
          <h1 className="font-serif text-white text-4xl md:text-6xl lg:text-7xl uppercase tracking-tight leading-[1.1] max-w-5xl">
            Capturing the quiet power <br className="hidden md:block"/> 
            of the wild <span className="italic font-light">&</span> <br className="hidden md:block"/>
            the depth of landscapes.
          </h1>
          <div className="mt-14 flex flex-wrap justify-center gap-4">
            <button className="border border-white/40 text-white px-10 py-4 text-[10px] tracking-[0.3em] uppercase hover:bg-white hover:text-black transition-all">
              Explore the Gallery
            </button>
            <button className="border border-white/40 text-white px-10 py-4 text-[10px] tracking-[0.3em] uppercase hover:bg-white hover:text-black transition-all">
              Collect Fine Art Prints
            </button>
          </div>
        </div>
      </section>

      {/* 2. SIGNATURE WORKS */}
      <section className="bg-[#4D463F] py-32 px-6 md:px-16 text-[#F9F8F3]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          <div className="lg:col-span-5 space-y-8">
            <h2 className="font-serif text-5xl italic">Signature Works</h2>
            <p className="text-sm leading-[1.8] max-w-sm opacity-90 font-light">
              A curated selection of photographs captured across Africa's landscapes—from quiet wildlife encounters to vast horizons. Each image reflects a moment where the wild simply exists.
            </p>
            <button className="text-[10px] tracking-[0.4em] uppercase border-b border-[#F9F8F3]/40 pb-2">
              View the Collection
            </button>
            <div className="pt-8">
               <div className="relative w-56 h-72 rounded-t-full overflow-hidden border border-white/10">
                  <Image src="/images/gallery/birds.jpeg" alt="Bird" fill className="object-cover" />
               </div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="relative aspect-[4/5] w-full rounded-t-full overflow-hidden shadow-2xl">
              <Image src="/images/gallery/coast.png" alt="Coastal" fill className="object-cover" />
            </div>
          </div>
        </div>
      </section>

      {/* 3. FROM THE FIELD - Images remain exactly as they are */}
      <section className="bg-[#F9F8F3] py-32 px-6">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="font-serif text-4xl mb-4 italic">From the Field</h2>
          <p className="text-[10px] uppercase tracking-[0.3em] mb-20 opacity-50 text-[#4D463F]">Behind the lens: Stories from the remote corners</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
            <div>
              <div className="aspect-[3/2] relative overflow-hidden">
                <Image src="/images/gallery/lion_mane.png" alt="Lion" fill className="object-cover" />
              </div>
              <p className="mt-6 font-serif italic text-lg opacity-80 uppercase tracking-widest">The Mane</p>
            </div>
            <div>
              <div className="aspect-[3/2] relative overflow-hidden">
                <Image src="/images/gallery/elephant_sunset.png" alt="Elephant Sunset" fill className="object-cover" />
              </div>
              <p className="mt-6 font-serif italic text-lg opacity-80 uppercase tracking-widest">Elephant Shadows</p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. THE JOURNEY */}
      <section className="bg-white py-32 px-6 md:px-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          <div className="relative aspect-[3/4]">
            <Image src="/images/gallery/journey.jpeg" alt="Journey" fill className="object-cover" />
          </div>
          <div className="max-w-md">
            <span className="text-[9px] uppercase tracking-[0.5em] text-zinc-400">The Journey</span>
            <h3 className="font-serif text-5xl italic leading-[1.1] my-8">Beyond the frame: A journey of patience.</h3>
            <p className="text-sm leading-[2] text-zinc-500 font-light">
              Every image tells a story that begins long before the shutter clicks. It starts with days of tracking and hours of waiting for the perfect light.
            </p>
          </div>
        </div>
      </section>

      {/* 5. FINE ART PRINTS - Matte White Frame */}
      <section className="bg-[#1A1A1A] py-32 px-6 text-[#F9F8F3]">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-20">
          <div className="w-full lg:w-3/5 bg-white p-12 md:p-16">
            <div className="relative aspect-[3/2] shadow-xl">
              <Image src="/images/gallery/kilimanjaro.png" alt="Kilimanjaro" fill className="object-cover" />
            </div>
          </div>
          <div className="w-full lg:w-2/5 space-y-8">
            <h4 className="text-[10px] uppercase tracking-[0.4em] text-white/40">Fine Art Prints</h4>
            <h2 className="font-serif text-5xl italic uppercase leading-none">Limited <br/> Editions</h2>
            <p className="text-sm leading-loose opacity-60 font-light">
              Museum-quality prints captured on sustainably sourced paper. Each piece is signed and numbered to ensure authenticity.
            </p>
            <button className="border border-white/20 px-12 py-4 text-[10px] uppercase tracking-[0.3em] hover:bg-white hover:text-black transition-all">
              Inquire Now
            </button>
          </div>
        </div>
      </section>

      {/* 6. FINAL CTA & FOOTER */}
      <section className="relative h-[85vh] flex items-center justify-center">
        <Image src="/images/gallery/elephants_walking.png" alt="Elephants" fill className="object-cover brightness-75" />
        <div className="relative z-10 text-center">
           <button className="bg-white/5 backdrop-blur-md border border-white/20 text-white px-12 py-5 text-[10px] uppercase tracking-[0.4em] hover:bg-white hover:text-black transition-all">
             Full Selection
           </button>
        </div>
      </section>

      <footer className="bg-[#0D0D0D] py-20 text-[#F9F8F3] text-center">
         <div className="font-serif text-3xl italic mb-4">Isoi Luseka.</div>
         <div className="text-[9px] uppercase tracking-[0.6em] opacity-30 italic">Wildlife & Landscape Photographer</div>
         <div className="mt-12 text-[8px] opacity-10 tracking-[0.2em] uppercase">© 2026 Isoi Luseka. Nairobi, Kenya.</div>
      </footer>
    </div>
  );
}
