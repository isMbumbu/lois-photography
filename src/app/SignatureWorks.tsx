import Image from 'next/image';
import { Search, User, ShoppingBag } from "lucide-react";

const SignatureWorks: React.FC = () => {

    return (
        <section className="bg-[#0D0D0D] py-24 md:py-32 px-10 md:px-20 text-white w-full">
        <div className="flex flex-col lg:flex-row gap-16 lg:gap-0">
          <div className="w-full lg:w-1/2 md:pl-20 lg:pl-32 flex flex-col pt-0">
            <h2 className="font-serif text-3xl md:text-4xl italic tracking-wide leading-none">
              Signature Works
            </h2>
            
            <div className="mt-16 space-y-12">
              <p className="text-[12px] md:text-sm leading-[2.5] max-w-sm opacity-50 font-light">
                A curated selection of photographs captured across Africa’s landscapes — from quiet wildlife
                encounters to vast horizons beneath Mount Kilimanjaro.
              </p>
              
              <div className="flex items-center gap-6 group cursor-pointer pt-4">
                <span className="text-[10px] tracking-[0.4em] uppercase opacity-70 group-hover:opacity-100 transition-opacity">
                  View the Collection
                </span>
                <div className="h-[1px] w-16 bg-white/10 group-hover:w-24 group-hover:bg-white/40 transition-all duration-700"></div>
              </div>

              <div className="pt-12 hidden md:block">
                 <div className="relative w-44 h-60 md:w-52 md:h-72 rounded-t-full overflow-hidden border border-white/5 ring-1 ring-white/10">
                    <Image 
                      src="/images/gallery/birds.jpeg" 
                      alt="Bird" 
                      fill 
                      className="object-cover grayscale hover:grayscale-0 transition-all duration-1000 opacity-80" 
                    />
                 </div>
              </div>
            </div>
          </div>

          <div className="w-full lg:w-1/2 flex justify-center lg:justify-end lg:pr-10">
            <div className="relative aspect-[4/5] w-full max-w-[500px] rounded-t-full overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] ring-1 ring-white/10">
              <Image 
                src="/images/gallery/coast.png" 
                alt="Coastal" 
                fill 
                className="object-cover opacity-90 hover:opacity-100 transition-opacity duration-700" 
              />
            </div>
          </div>
        </div>
      </section>
      );
};

export default SignatureWorks;