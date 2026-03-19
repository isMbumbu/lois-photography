"use client"; 
import React, { useState } from 'react';
import Image from 'next/image';
import { X } from 'lucide-react';

// Define a type for your images to satisfy TypeScript
interface FieldImage {
  id: number;
  src: string;
  title: string;
}

const FromTheField: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<FieldImage | null>(null);

  const fieldImages: FieldImage[] = [
    { id: 1, src: "/images/gallery/lion_mane.png", title: "His Mane" },
    { id: 2, src: "/images/gallery/elephant_sunset.png", title: "Elephant Horizon" },
    // ... add more as needed
  ];

  return (
    <section className="bg-[#0D0D0D] py-24 md:py-32 px-10 md:px-20 text-white w-full border-t border-white/5">
      <div className="md:pl-20 lg:pl-32 mb-16">
        <h2 className="font-serif text-3xl md:text-4xl italic tracking-wide leading-none mb-8">
          From the Field
        </h2>
        <p className="text-[12px] md:text-sm leading-[2.2] max-w-xl opacity-50 font-light">
          A selection of images that represent some of the most memorable moments from my journeys...
        </p>
      </div>

      <div className="relative group">
        <div className="flex overflow-x-auto gap-8 pb-12 no-scrollbar snap-x snap-mandatory">
          {fieldImages.map((img) => (
            <div 
              key={img.id}
              onClick={() => setSelectedImage(img)}
              className="min-w-[80vw] md:min-w-[45vw] lg:min-w-[35vw] snap-start cursor-pointer group/item"
            >
              <div className="aspect-[3/2] relative overflow-hidden ring-1 ring-white/10">
                <Image 
                  src={img.src} 
                  alt={img.title} 
                  fill 
                  className="object-cover opacity-80 group-hover/item:opacity-100 group-hover/item:scale-105 transition-all duration-1000" 
                />
              </div>
              <p className="mt-6 font-serif italic text-lg opacity-60 uppercase tracking-widest group-hover/item:opacity-100 transition-opacity">
                {img.title}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {selectedImage && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center p-4 md:p-10">
          <button 
            onClick={() => setSelectedImage(null)}
            className="absolute top-10 right-10 text-white opacity-50 hover:opacity-100 transition-opacity"
          >
            <X size={32} strokeWidth={1} />
          </button>
          
          <div className="relative w-full h-full max-w-6xl max-h-[80vh]">
            <Image 
              src={selectedImage.src} 
              alt={selectedImage.title} 
              fill 
              className="object-contain"
            />
            <div className="absolute -bottom-16 left-0 right-0 text-center">
              <p className="font-serif italic text-xl uppercase tracking-[0.3em]">{selectedImage.title}</p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default FromTheField;