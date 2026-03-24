import Image from 'next/image';

const BringTheWild: React.FC = () => {
    const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

    return (
        <section className="relative h-screen flex items-center justify-center overflow-hidden text-center px-8">
            {/* Background Image - Optimized for full-screen impact */}
            <Image 
                src={`${IMAGE_BASE}/elephants_walking.png`} 
                alt="Final Scene" 
                fill 
                sizes="100vw"
                className="object-cover brightness-[0.5] select-none" // 'select-none' prevents highlighting
                onContextMenu={(e) => e.preventDefault()} // Disables Right-Click
                onDragStart={(e) => e.preventDefault()}  // Disables Dragging
                priority // Using priority here as it's a large, full-viewport section
            />
            
            <div className="relative z-10 max-w-4xl space-y-10 text-white flex flex-col items-center">
                
                <h2 className="font-serif text-3xl md:text-5xl italic leading-tight tracking-wide">
                    Bring the Wild Into Your Space
                </h2>
                
                <p className="text-[14px] md:text-[15px] leading-[2.2] opacity-80 max-w-xl mx-auto font-light tracking-[0.02em]">
                    Photography has the power to transport us — to a distant horizon, a quiet moment with wildlife, 
                    or the feeling of standing beneath a vast sky. My hope is that these images bring that same 
                    sense of wonder into your home.
                </p>
                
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