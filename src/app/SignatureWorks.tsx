import Image from 'next/image';

const SignatureWorks: React.FC = () => {
    const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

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

                        {/* Secondary Image - Small Arched Frame */}
                        <div className="pt-12 hidden md:block">
                            <div className="relative w-44 h-60 md:w-52 md:h-72 rounded-t-full overflow-hidden border border-white/5 ring-1 ring-white/10">
                                <Image 
                                    src={`${IMAGE_BASE}/white_bird_river.jpeg`} 
                                    alt="Wildlife Detail" 
                                    fill 
                                    sizes="(max-width: 768px) 0vw, 20vw"
                                    className="object-cover grayscale hover:grayscale-0 transition-all duration-1000 opacity-80 select-none" // 'select-none' prevents highlighting
                                    onContextMenu={(e) => e.preventDefault()} // Disables Right-Click
                                    onDragStart={(e) => e.preventDefault()}  // Disables Dragging 
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Feature Image - Large Arched Frame */}
                <div className="w-full lg:w-1/2 flex justify-center lg:justify-end lg:pr-10">
                    <div className="relative aspect-[4/5] w-full max-w-[500px] rounded-t-full overflow-hidden shadow-[0_0_50px_rgba(0,0,0,0.5)] ring-1 ring-white/10">
                        <Image 
                            src={`${IMAGE_BASE}/ocean_landscape.jpeg`} 
                            alt="Coastal Landscape" 
                            fill 
                            sizes="(max-width: 1024px) 90vw, 40vw"
                            className="object-cover opacity-90 hover:opacity-100 transition-opacity duration-700 select-none" // 'select-none' prevents highlighting
                            onContextMenu={(e) => e.preventDefault()} // Disables Right-Click
                            onDragStart={(e) => e.preventDefault()}  // Disables Dragging 
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SignatureWorks;