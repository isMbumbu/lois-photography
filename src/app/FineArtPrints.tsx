import Image from 'next/image';
import { Search, User, ShoppingBag } from "lucide-react";

const FineArtPrints: React.FC = () => {
    return (
        <section className="bg-[#1A1A1A] py-24 md:py-40 px-6 text-[#F9F8F3]">
                <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-16 md:gap-24">
                  <div className="w-full lg:w-3/5 bg-white p-8 md:p-14">
                    <div className="relative aspect-[3/2] shadow-2xl">
                      <Image src="/images/gallery/kilimanjaro.png" alt="Kilimanjaro Silence" fill className="object-cover" />
                    </div>
                  </div>
                  <div className="w-full lg:w-2/5 space-y-10">
                    <h2 className="font-serif text-4xl md:text-5xl italic">Fine Art Prints</h2>
                    <div className="space-y-6 text-[15px] leading-loose opacity-70 font-light">
                      <p>Each photograph is available as a carefully produced fine art print.</p>
                      <p>Printed on museum-quality paper and available in limited editions, these pieces are created for collectors who wish to bring a piece of the wild into their space.</p>
                    </div>
                    <button className="border border-white/20 px-12 py-5 text-[9px] uppercase tracking-[0.4em] hover:bg-white hover:text-black transition-all duration-500">
                      Collect a Print
                    </button>
                  </div>
                </div>
              </section>
    );
};

export default FineArtPrints;