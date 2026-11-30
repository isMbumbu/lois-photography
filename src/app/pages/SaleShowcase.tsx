"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { daysLeft, lastDayLabel, percentLabel, posterFor, usePromotion } from "@/lib/promotion";

const EASE = [0.19, 1, 0.22, 1] as const;

/** Home page feature for a running sale: the campaign poster beside the offer. Absent otherwise. */
const SaleShowcase: React.FC = () => {
  const promo = usePromotion();
  const [now] = useState(() => Date.now());
  if (!promo) return null;

  const poster = posterFor(promo);
  const left = daysLeft(promo, now);

  return (
    <section
      aria-label={promo.label}
      className="relative w-full overflow-hidden bg-[#070604] py-24 text-[#f3ece0] md:py-36"
    >
      {/* sunrise glow behind the poster, after the campaign art */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute left-[8%] top-1/2 h-[70vh] w-[70vh] -translate-y-1/2 rounded-full bg-[#e9a93f]/20 blur-[120px]" />
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#c9a96e]/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-[#c9a96e]/40 to-transparent" />
      </div>

      <div className="relative mx-auto grid w-full max-w-[1400px] items-center gap-14 px-6 md:px-16 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-24">
        {poster && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 1.4, ease: EASE }}
            className="mx-auto w-full max-w-[480px]"
          >
            <Link href="/gallery" className="group block" aria-label="Shop prints">
              <div className="relative rounded-[4px] p-[1px] shadow-[0_40px_120px_rgba(0,0,0,0.7)] [background:linear-gradient(160deg,rgba(226,196,139,0.8),rgba(140,115,85,0.15)_45%,rgba(226,196,139,0.6))]">
                <Image
                  src={poster.src}
                  alt={poster.alt}
                  width={poster.width}
                  height={poster.height}
                  loading="eager"
                  sizes="(max-width: 1023px) 90vw, 480px"
                  className="h-auto w-full rounded-[3px] transition-transform duration-[1.6s] ease-out group-hover:scale-[1.015]"
                />
              </div>
            </Link>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 1.4, delay: 0.15, ease: EASE }}
          className={poster ? "" : "lg:col-span-2"}
        >
          <div className="mb-10 flex items-center gap-4">
            <span className="h-px w-12 bg-[#c9a96e]" />
            <span className="text-[10px] font-medium uppercase tracking-[0.8em] text-[#c9a96e]">
              {promo.headline}
            </span>
          </div>

          <h2 className="flex flex-col">
            <span className="font-serif text-7xl font-light uppercase leading-[0.85] tracking-[-0.02em] md:text-9xl lg:text-[10rem]">
              {percentLabel(promo).replace(" off", "")}
              <span className="bg-gradient-to-b from-[#f6e2b0] via-[#dcb978] to-[#a9803f] bg-clip-text text-transparent"> off</span>
            </span>
            <span className="mt-6 font-serif text-3xl italic font-light text-white/85 md:text-5xl">
              on every print, until {lastDayLabel(promo)}
            </span>
          </h2>

          <p className="mt-10 max-w-md text-sm font-light leading-relaxed text-white/55 md:text-base">
            Canvas or framed, any size. The discount is taken off automatically at checkout. No code needed.
          </p>

          <div className="mt-12 flex flex-col gap-8 sm:flex-row sm:items-center">
            <Link
              href="/gallery"
              className="group/btn inline-flex items-center justify-center gap-6 bg-gradient-to-r from-[#b8925a] to-[#e2c48b] px-10 py-5 text-[#1a140a] transition hover:brightness-110"
            >
              <span className="text-[10px] font-black uppercase tracking-[0.6em]">Shop prints</span>
              <ArrowRight size={18} className="transition-transform duration-500 group-hover/btn:translate-x-2" />
            </Link>

            <div className="flex items-center gap-5">
              <span className="font-serif text-5xl leading-none text-[#e2c48b] tabular-nums">{left}</span>
              <span className="text-[10px] uppercase leading-relaxed tracking-[0.35em] text-white/45">
                {left === 1 ? "Last day" : "Days left"}
                <br />
                Ends {lastDayLabel(promo)}
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default SaleShowcase;
