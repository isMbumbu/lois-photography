"use client";

import { motion, useScroll, useSpring, useTransform } from "framer-motion";
import { ArrowDown } from "lucide-react";
import { useEffect, useState } from "react";
import { useTheme } from "@/lib/theme";

const ScrollIndicator = () => {
  const [mounted, setMounted] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  // Below the hero the page is light in light mode and dark in dark mode.
  // Keyed on theme so the colour transforms are rebuilt when it changes.
  return <Indicator key={theme} pageInk={theme === "dark" ? "255, 255, 255" : "0, 0, 0"} />;
};

const Indicator = ({ pageInk }: { pageInk: string }) => {
  const { scrollYProgress } = useScroll();
  
  // Smooth out the progress for the circle stroke
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  // ADAPTIVE COLOR: Transitions from White (Hero) to Black (Gallery)
  const adaptiveColor = useTransform(
    scrollYProgress, 
    [0, 0.12], 
    ["rgba(255, 255, 255, 1)", `rgba(${pageInk}, 1)`]
  );

  const adaptiveTrack = useTransform(
    scrollYProgress, 
    [0, 0.12], 
    ["rgba(255, 255, 255, 0.2)", `rgba(${pageInk}, 0.1)`]
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed bottom-10 left-1/2 -translate-x-1/2 z-50 flex flex-col items-center gap-3 pointer-events-none"
    >
      <div className="relative flex items-center justify-center">
        
        {/* DYNAMIC PROGRESS CIRCLE */}
        <svg className="w-12 h-12 md:w-14 md:h-14 transform -rotate-90">
          <motion.circle
            cx="50%"
            cy="50%"
            r="22"
            style={{ stroke: adaptiveTrack }}
            fill="none"
            strokeWidth="1.5"
          />
          <motion.path
            d="M 50, 50 m -22, 0 a 22, 22 0 1, 0 44, 0 a 22, 22 0 1, 0 -44, 0"
            style={{ stroke: adaptiveColor, pathLength: scaleX }}
            fill="none"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>

        {/* CENTER ICON */}
        <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
                animate={{ y: [0, 5, 0] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            >
                <motion.div style={{ color: adaptiveColor }}>
                    <ArrowDown size={14} strokeWidth={2.5} />
                </motion.div>
            </motion.div>
        </div>
      </div>

      {/* TEXT LABEL */}
      <motion.span 
        style={{ color: adaptiveColor }}
        className="text-[8px] uppercase tracking-[0.8em] font-bold opacity-60"
      >
        Explore
      </motion.span>
    </motion.div>
  );
};

export default ScrollIndicator;