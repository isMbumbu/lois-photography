import Image from 'next/image';
import { Search, User, ShoppingBag } from "lucide-react";

const BringTheWild: React.FC = () => {
    return (

        <section className="relative h-screen flex items-center justify-center overflow-hidden text-center px-8">
        <Image 
          src="/images/gallery/elephants_walking.png" 
          alt="Final Scene" 
          fill 
          className="object-cover brightness-[0.5]" 
          priority
        />
        
        {/* max-w-4xl gives the text room to breathe without being too wide */}
        <div className="relative z-10 max-w-4xl space-y-10 text-white flex flex-col items-center">
           
           {/* Heading scaled back to match Hero/Signature levels */}
           <h2 className="font-serif text-3xl md:text-5xl italic leading-tight tracking-wide">
             Bring the Wild Into Your Space
           </h2>
           
           {/* Body text returned to a clean 14px-15px range for a lighter feel */}
           <p className="text-[14px] md:text-[15px] leading-[2.2] opacity-80 max-w-xl mx-auto font-light tracking-[0.02em]">
             Photography has the power to transport us — to a distant horizon, a quiet moment with wildlife, 
             or the feeling of standing beneath a vast sky. My hope is that these images bring that same 
             sense of wonder into your home.
           </p>
           
           {/* Button with clear separation but standard sizing */}
           <div className="pt-4">
             <button className="bg-white text-black px-12 py-5 text-[10px] uppercase tracking-[0.5em] font-bold hover:bg-[#F9F8F3] transition-all duration-500 shadow-xl">
               Explore the Gallery
             </button>
           </div>
        </div>
      </section>
    );
};

export default BringTheWild;