import Image from 'next/image';

const FineArtPrints: React.FC = () => {
    const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

    return (
        <section className="bg-[#1A1A1A] py-24 md:py-40 px-6 text-[#F9F8F3]">
            <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-center gap-16 md:gap-24">
                
                {/* The "Matte" Frame Container */}
                <div className="w-full lg:w-3/5 bg-white p-8 md:p-14 shadow-2xl">
                    <div className="relative aspect-[3/2]">
                        <Image 
                            src={`${IMAGE_BASE}/kilimanjaro.png`} 
                            alt="Kilimanjaro Silence" 
                            fill 
                            // 60vw on desktop, nearly full width on mobile
                            sizes="(max-width: 1024px) 90vw, 60vw"
                            className="object-cover select-none" 
                            onContextMenu={(e) => e.preventDefault()} // Disables Right-Click
                            onDragStart={(e) => e.preventDefault()}  // Disables Dragging" 
                        />
                    </div>
                </div>

                {/* Sales Copy */}
                <div className="w-full lg:w-2/5 space-y-10">
                    <h2 className="font-serif text-4xl md:text-5xl italic">Fine Art Prints</h2>
                    <div className="space-y-6 text-[15px] leading-loose opacity-70 font-light">
                        <p>Each photograph is available as a carefully produced fine art print.</p>
                        <p>
                            Printed on museum-quality paper and available in limited editions, 
                            these pieces are created for collectors who wish to bring a piece 
                            of the wild into their space.
                        </p>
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