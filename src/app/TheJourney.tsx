import Image from 'next/image';

const TheJourney: React.FC = () => {
    const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL;

    return (
        <section className="bg-white py-24 md:py-40 px-6 md:px-16 border-y border-zinc-100">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
                
                {/* Image side - Now pulling from Safaricom */}
                <div className="relative aspect-[3/4] overflow-hidden bg-zinc-50">
                    <Image 
                        src={`${IMAGE_BASE}/journey.jpeg`} 
                        alt="The Journey" 
                        fill 
                        sizes="(max-width: 1024px) 100vw, 40vw"
                        className="object-cover" 
                    />
                </div>

                {/* Text side - Balanced spacing */}
                <div className="max-w-md space-y-8">
                    <span className="text-[10px] uppercase tracking-[0.5em] text-zinc-400 font-medium">
                        The Journey
                    </span>
                    <h3 className="font-serif text-4xl md:text-5xl italic leading-[1.15]">
                        My work is inspired by the quiet presence of nature.
                    </h3>
                    <div className="space-y-6 text-[14px] leading-[2.2] text-zinc-500 font-light">
                        <p>
                            From the plains beneath Mount Kilimanjaro to distant coastlines, 
                            I photograph moments where the wild does not perform — it simply exists.
                        </p>
                        <p className="text-zinc-800 font-normal italic">
                            Each photograph is a reminder of the beauty, strength, and quiet power 
                            of the natural world.
                        </p>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default TheJourney;