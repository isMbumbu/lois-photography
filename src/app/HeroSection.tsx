import Image from 'next/image';
import { Search, User, ShoppingBag } from "lucide-react";

const HeroSection: React.FC = () => {
    const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

    return (
        <section className="relative h-screen w-full flex flex-col overflow-hidden bg-black">
            <nav className="relative z-30 flex justify-between items-center p-6 md:p-10 text-white">
                <div className="font-serif text-xl md:text-2xl uppercase tracking-tighter italic font-bold">
                    Isoi Luseka.
                </div>
                
                <div className="hidden lg:flex gap-8 text-[9px] uppercase tracking-[0.2em] opacity-70 font-light">
                    <a href="#" className="hover:opacity-100 transition-opacity">Featured</a>
                    <a href="#" className="hover:opacity-100 transition-opacity">About</a>
                    <a href="#" className="hover:opacity-100 transition-opacity">Wildlife</a>
                    <a href="#" className="hover:opacity-100 transition-opacity">Landscapes</a>
                    <a href="#" className="hover:opacity-100 transition-opacity">Birds</a>
                    <a href="#" className="hover:opacity-100 transition-opacity">Prints</a>
                    <a href="#" className="hover:opacity-100 transition-opacity">Contact</a>
                </div>

                <div className="flex items-center gap-6">
                    <Search size={18} strokeWidth={1} className="cursor-pointer opacity-70 hover:opacity-100" />
                    <User size={18} strokeWidth={1} className="cursor-pointer opacity-70 hover:opacity-100" />
                    <ShoppingBag size={18} strokeWidth={1} className="cursor-pointer opacity-70 hover:opacity-100" />
                </div>
            </nav>

            {/* Background Image using Safaricom Hosting */}
            <div className="absolute inset-0 z-0">
                <Image
                    src={`${IMAGE_BASE}/hero-safari.jpeg`} 
                    alt="Elephant Safari"
                    fill
                    sizes="100vw"
                    className="object-cover opacity-20 select-none" // 'select-none' prevents highlighting
                    onContextMenu={(e) => e.preventDefault()} // Disables Right-Click
                    onDragStart={(e) => e.preventDefault()}  // Disables Dragging
                    priority
                />
            </div>

            <div className="relative z-10 flex-1 flex flex-col justify-between px-10 pb-20">
                <div className="flex justify-start pt-12 md:pt-16 md:pl-20 lg:pl-32">
                    <h1 className="font-serif text-white text-2xl md:text-3xl lg:text-4xl uppercase tracking-[0.05em] leading-[1.4] max-w-2xl">
                        Capturing the quiet power <br/>
                        of the wild <span className="italic font-light lowercase text-xl md:text-3xl">&</span> <br/>
                        the depth of landscapes.
                    </h1>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 md:pl-20 lg:pl-32">
                    <button className="border border-white/30 bg-white/5 backdrop-blur-sm text-white px-8 py-4 text-[9px] tracking-[0.3em] uppercase font-bold hover:bg-white hover:text-black transition-all">
                        Explore the Gallery
                    </button>
                    <button className="border border-white/30 bg-white/5 backdrop-blur-sm text-white px-8 py-4 text-[9px] tracking-[0.3em] uppercase font-bold hover:bg-white hover:text-black transition-all">
                        Collect Fine Art Prints
                    </button>
                </div>
            </div>
        </section>
    );
};

export default HeroSection;