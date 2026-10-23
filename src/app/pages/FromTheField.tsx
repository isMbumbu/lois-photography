"use client";

import React, { useEffect, useRef, useState, useCallback, useMemo } from "react";
import SmartImage from "@/components/SmartImage";
import Link from "next/link";
import { ChevronLeft, Plus, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { setPhotos } from "@/lib/store";
import { fetchPhotos, getImageUrl } from "@/services/api";

interface ApiPhoto {
  id: string | number;
  url?: string;
  image_url?: string;
  title?: string;
  category?: string;
}

interface Collection {
  id: string;
  title: string;
  image: string;
  count: number;
}

const FromTheField: React.FC = () => {
  const dispatch = useAppDispatch();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const [scrollProgress, setScrollProgress] = useState(0);
  const [loading, setLoading] = useState(true);

  const reduxPhotos = useAppSelector((state) => state.gallery?.photos || []);

  const loadPhotos = useCallback(async () => {
    try {
      const data = await fetchPhotos();
      
      if (Array.isArray(data)) {
        const normalized = (data as ApiPhoto[]).map((photo) => ({
          id: String(photo.id),
          src: photo.url || getImageUrl(photo.image_url || ""),
          title: photo.title || "Untitled",
          category: (photo.category || "Uncategorized").toLowerCase().trim(),
        }));
        dispatch(setPhotos(normalized));
      }
    } catch (err) {
      console.error("Archive Error:", err);
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    if (reduxPhotos.length === 0) loadPhotos();
    else setLoading(false);
  }, [loadPhotos, reduxPhotos.length]);

  const collections = useMemo(() => {
    if (reduxPhotos.length === 0) return [];
    const categoryMap = new Map<string, Collection>();
    
    const excludedCategories = ["uncategorized", "home page"];

    reduxPhotos.forEach((p) => {
      const cat = p.category;
      if (cat && !excludedCategories.includes(cat)) {
        if (!categoryMap.has(cat)) {
          categoryMap.set(cat, { id: cat, title: cat, image: p.src, count: 1 });
        } else {
          const current = categoryMap.get(cat);
          if (current) {
            categoryMap.set(cat, { ...current, count: current.count + 1 });
          }
        }
      }
    });
    return Array.from(categoryMap.values());
  }, [reduxPhotos]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setScrollProgress((scrollLeft / (scrollWidth - clientWidth)) * 100 || 0);
    }
  };

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const amount = clientWidth * 0.8;
      scrollRef.current.scrollTo({ 
        left: direction === "left" ? scrollLeft - amount : scrollLeft + amount, 
        behavior: "smooth" 
      });
    }
  };

  const SkeletonCard = () => (
    <div className="min-w-[80vw] md:min-w-[42vw] lg:min-w-[35vw] flex-shrink-0">
      <div className="aspect-[4/5] md:aspect-[3/4] p-4 bg-white border border-black/[0.03] shadow-sm dark:bg-[#141414] dark:border-white/5">
        <div className="w-full h-full bg-[#EFECE6] dark:bg-[#1C1C1C] relative overflow-hidden">
          {/* Shimmer Effect */}
          <motion.div 
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
          />
        </div>
      </div>
    </div>
  );

  return (
    <section className="bg-[#F9F8F3] dark:bg-[#0A0A0A] py-24 md:py-44 overflow-hidden border-t border-black/5 dark:border-white/5">
      <header className="max-w-screen-2xl mx-auto px-8 md:px-20 mb-12 md:mb-24 flex flex-col md:flex-row justify-between items-start md:items-end gap-10">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, ease: "circOut" }}
          className="space-y-6"
        >
          <div className="flex items-center gap-3">
             <span className="w-10 h-[1px] bg-black/20 dark:bg-white/20"></span>
             <span className="text-[9px] tracking-[0.4em] uppercase font-bold text-black/40 dark:text-white/40">The Archives</span>
          </div>
          <h2 className="font-serif text-4xl md:text-6xl tracking-tighter text-black dark:text-white leading-none font-bold">
            Curated <span className="italic font-light opacity-80">Collections</span>
          </h2>
        </motion.div>
      </header>

      <div className="relative group/section">
        <div className="absolute top-1/2 -translate-y-1/2 left-0 right-0 z-40 flex justify-between px-10 pointer-events-none">
          <button onClick={() => scroll("left")} className="p-6 bg-white/80 backdrop-blur-xl border border-black/5 hover:bg-black hover:text-white dark:bg-black/60 dark:border-white/10 dark:text-white dark:hover:bg-white dark:hover:text-black transition-all rounded-full pointer-events-auto shadow-xl opacity-0 group-hover/section:opacity-100 hidden lg:flex">
            <ChevronLeft size={20} strokeWidth={1} />
          </button>
          <button onClick={() => scroll("right")} className="p-6 bg-white/80 backdrop-blur-xl border border-black/5 hover:bg-black hover:text-white dark:bg-black/60 dark:border-white/10 dark:text-white dark:hover:bg-white dark:hover:text-black transition-all rounded-full pointer-events-auto shadow-xl opacity-0 group-hover/section:opacity-100 hidden lg:flex">
            <Plus size={20} strokeWidth={1} className="rotate-45" /> 
          </button>
        </div>

        <div 
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex overflow-x-auto gap-8 md:gap-20 px-8 md:px-20 no-scrollbar snap-x snap-mandatory pb-12 cursor-grab active:cursor-grabbing"
        >
          <AnimatePresence mode="popLayout">
            {loading ? (
              [...Array(3)].map((_, i) => <SkeletonCard key={`skeleton-${i}`} />)
            ) : (
              collections.map((col, index) => (
                <CollectionItem key={col.id} col={col} index={index} />
              ))
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="max-w-screen-2xl mx-auto px-8 md:px-20 mt-12 flex items-center gap-6">
         <div className="h-[1px] flex-1 bg-black/5 dark:bg-white/10 relative">
            <motion.div 
              className="absolute inset-y-0 left-0 bg-black/40 dark:bg-white/40" 
              animate={{ width: `${scrollProgress}%` }}
              transition={{ type: "spring", stiffness: 50, damping: 20 }}
            />
         </div>
         <span className="text-[8px] tracking-[0.4em] opacity-40 uppercase font-bold tabular-nums">
           {Math.round(scrollProgress)}%
         </span>
      </div>
    </section>
  );
};

/* Internal Component to manage individual image loading transitions */
const CollectionItem = ({ col, index }: { col: Collection, index: number }) => {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: index * 0.15, ease: [0.21, 0.45, 0.32, 0.9] }}
      className="min-w-[80vw] md:min-w-[42vw] lg:min-w-[35vw] flex-shrink-0 snap-center"
    >
      <Link 
        href={`/pages/gallery?category=${encodeURIComponent(col.id)}`}
        className="group/card block relative z-10 no-underline"
      >
        <div className="aspect-[4/5] md:aspect-[3/4] relative p-4 bg-white border border-black/[0.03] shadow-xl dark:bg-[#141414] dark:border-white/5 transition-all duration-700 group-hover/card:shadow-2xl group-hover/card:-translate-y-4">
          <div className="relative w-full h-full overflow-hidden bg-[#F2F1ED] dark:bg-[#1C1C1C]">
            <SmartImage 
              src={col.image} 
              alt={col.title} 
              fill 
              sizes="(max-width: 767px) 80vw, (max-width: 1023px) 42vw, 35vw"
              loading="eager"
              onLoad={() => setIsLoaded(true)}
              className={`
                object-cover transition-all duration-[1.8s] ease-out 
                group-hover/card:scale-110 saturate-[0.85] group-hover/card:saturate-100
                ${isLoaded ? 'opacity-100 blur-0 scale-100' : 'opacity-0 blur-2xl scale-110'}
              `}
            />
            
            <div className="absolute inset-0 bg-black/20 opacity-0 group-hover/card:opacity-100 transition-opacity duration-700 z-20" />
            <div className="absolute inset-0 flex items-center justify-center z-30 opacity-0 group-hover/card:opacity-100 transition-all duration-500 scale-90 group-hover/card:scale-100">
                <span className="px-8 py-4 bg-white text-black text-[9px] tracking-[0.5em] uppercase font-bold shadow-2xl">
                    Enter Series
                </span>
            </div>
          </div>
          <div className="absolute -left-5 top-12 rotate-180 [writing-mode:vertical-lr] text-[7px] tracking-[0.6em] text-black/10 dark:text-white/10 font-bold uppercase">
            Archive No. {index + 1}
          </div>
        </div>

        <div className="mt-10 flex justify-between items-end px-2">
          <div className="space-y-3">
            <p className="text-[8px] uppercase tracking-[0.5em] text-black/30 dark:text-white/30 font-bold">
                {col.count} {col.count === 1 ? 'Work' : 'Works'}
            </p>
            <h3 className="font-serif italic text-3xl md:text-4xl text-black/90 dark:text-white/90 capitalize leading-none font-bold">
                {col.title}
            </h3>
          </div>
          <div className="p-3 border border-black/5 rounded-full group-hover/card:bg-black group-hover/card:text-white dark:border-white/10 dark:text-white dark:group-hover/card:bg-white dark:group-hover/card:text-black transition-colors duration-500">
            <ArrowRight size={16} strokeWidth={1} />
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default FromTheField;
