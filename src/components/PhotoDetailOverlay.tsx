"use client";

import React, { useEffect, useCallback, useMemo, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  X,
  ArrowRight,
  ShieldCheck,
  Lock,
  ScanEye,
  CloudOff,
} from "lucide-react";

interface PhotoDetailOverlayProps {
  photo: {
    id: string | number;
    url: string;
    title: string;
    category?: string;
    description?: string;
    price?: string | number;
    amount?: string | number;
    currency?: string;
  };
  onClose: () => void;
}

const PhotoDetailOverlay = ({
  photo,
  onClose,
}: PhotoDetailOverlayProps) => {
  const router = useRouter();

  const [isLoaded, setIsLoaded] = useState(false);

  const currency = photo.currency || "KES";

  // FIXED PRICE FORMATTER
  const formattedPrice = useMemo(() => {
    const amount = Number(photo.price ?? photo.amount);

    return Number.isFinite(amount)
      ? new Intl.NumberFormat("en-KE", {
          style: "currency",
          currency,
          maximumFractionDigits: 0,
        }).format(amount)
      : "Price unavailable";
  }, [photo.price, photo.amount, currency]);

  const preventAction = useCallback((event: Event) => {
    event.preventDefault();
  }, []);

  useEffect(() => {
    document.body.style.overflow = "hidden";

    const blockedEvents = ["contextmenu", "copy", "dragstart"];

    blockedEvents.forEach((eventName) => {
      document.addEventListener(eventName, preventAction);
    });

    return () => {
      document.body.style.overflow = "";

      blockedEvents.forEach((eventName) => {
        document.removeEventListener(eventName, preventAction);
      });
    };
  }, [preventAction]);

  const handleCheckout = () => {
    router.push(
      `/checkout?photo_id=${encodeURIComponent(String(photo.id))}`
    );
  };

  return (
    <div className="fixed inset-0 z-[200] overflow-hidden bg-black text-white select-none">
      {/* Ambient Background */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-white/[0.03] blur-3xl" />
        <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-white/[0.03] blur-3xl" />
      </div>

      {/* Top Bar */}
      <nav className="absolute top-0 left-0 z-50 flex w-full items-center justify-between p-5 md:p-8">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 backdrop-blur-xl">
            <Lock size={12} className="text-white/50" />

            <span className="text-[9px] font-semibold uppercase tracking-[0.35em] text-white/60">
              Protected Preview
            </span>
          </div>

          <div className="hidden items-center gap-2 text-white/25 md:flex">
            <CloudOff size={12} />

            <span className="text-[9px] uppercase tracking-[0.3em]">
              Downloads Disabled
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="group flex items-center gap-4 transition-all duration-300 hover:text-white"
        >
          <span className="translate-x-3 text-[9px] uppercase tracking-[0.4em] text-white/40 opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">
            Close
          </span>

          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.02] transition-all duration-300 group-hover:border-white/40">
            <X
              size={18}
              className="transition-transform duration-500 group-hover:rotate-90"
            />
          </div>
        </button>
      </nav>

      <div className="flex h-full w-full flex-col lg:flex-row">
        {/* LEFT SIDE */}
        <section className="relative flex h-[45vh] w-full items-center justify-center overflow-hidden border-b border-white/5 bg-[#070707] p-6 lg:h-full lg:w-[60%] lg:border-b-0 lg:border-r lg:p-20">
          {/* Watermark Grid */}
          <div className="pointer-events-none absolute inset-0 opacity-[0.025]">
            <div className="flex h-full w-full flex-wrap content-center justify-center gap-16 p-10">
              {Array.from({ length: 10 }).map((_, index) => (
                <span
                  key={index}
                  className="-rotate-45 whitespace-nowrap text-[10px] font-bold uppercase tracking-[1em]"
                >
                  Authentic Archive
                </span>
              ))}
            </div>
          </div>

          {/* Image Container */}
          <div className="relative h-full w-full max-w-6xl">
            <Image
              src={photo.url}
              alt={photo.title}
              fill
              priority
              unoptimized
              draggable={false}
              onLoadingComplete={() => setIsLoaded(true)}
              className={`object-contain transition-all duration-1000 ease-out
                ${
                  isLoaded
                    ? "scale-100 opacity-100 blur-0"
                    : "scale-105 opacity-0 blur-2xl"
                }
              `}
            />

            {/* Protection Layer */}
            <div className="absolute inset-0 z-20 cursor-crosshair" />

            {/* Reflection */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.02] to-transparent" />
          </div>

          {/* Bottom Left Label */}
          <div className="absolute bottom-8 left-8 hidden items-center gap-4 lg:flex">
            <div className="h-px w-8 bg-white/20" />

            <span className="text-[8px] uppercase tracking-[0.5em] text-white/25">
              Fine Art Digital Proof
            </span>
          </div>
        </section>

        {/* RIGHT SIDE */}
        <section className="no-scrollbar relative flex h-full w-full flex-col justify-between overflow-y-auto bg-[#040404] px-8 py-10 md:px-14 lg:w-[40%] lg:px-16 lg:py-16">
          <div className="animate-fadeInUp space-y-12">
            {/* Header */}
            <header className="space-y-5">
              <div className="flex items-center gap-3">
                <ScanEye size={13} className="text-white/20" />

                <span className="text-[8px] font-black uppercase tracking-[0.45em] text-white/30">
                  {photo.category || "General Collection"}
                </span>
              </div>

              {/* TITLE AREA */}
              <div className="relative overflow-hidden">
                <h1 className="pr-16 font-serif text-4xl font-extralight italic leading-[0.95] tracking-tight text-white md:text-5xl lg:text-6xl">
                  {photo.title}
                </h1>

                {/* RIGHT FADE + MOTION HINT */}
                <div className="pointer-events-none absolute right-0 top-0 flex h-full items-center">
                  {/* Gradient Fade */}
                  <div className="absolute right-0 top-0 h-full w-20 bg-gradient-to-l from-[#040404] via-[#040404]/80 to-transparent" />

                  {/* Animated Indicator */}
                  <div className="relative z-10 flex items-center gap-2 pr-2">
                    <span className="hidden text-[8px] uppercase tracking-[0.3em] text-white/20 md:block">
                      Scroll
                    </span>

                    <ArrowRight
                      size={15}
                      className="animate-scrollHint text-white/30"
                    />
                  </div>
                </div>
              </div>
            </header>

            {/* Description */}
            {photo.description && (
              <div className="space-y-5 border-t border-white/5 pt-6">
                <p className="text-[8px] font-bold uppercase tracking-[0.5em] text-white/20">
                  Curator&apos;s Note
                </p>

                <p className="font-serif text-lg font-extralight italic leading-relaxed text-white/70 md:text-xl">
                  “{photo.description.trim()}”
                </p>
              </div>
            )}

            {/* Price */}
            <div className="space-y-8 pt-4">
              <div className="flex items-end justify-between border-b border-white/10 pb-8">
                <div className="space-y-3">
                  <span className="text-[8px] font-bold uppercase tracking-[0.5em] text-white/40">
                    Acquisition Value
                  </span>

                  <p className="font-serif text-4xl font-light tracking-tight">
                    {formattedPrice}
                  </p>
                </div>

                <div className="hidden text-right sm:block">
                  <p className="text-[8px] uppercase tracking-[0.3em] text-white/25">
                    Serial No.
                  </p>

                  <p className="font-mono text-[11px] text-white/60">
                    #{String(photo.id).padStart(6, "0")}
                  </p>
                </div>
              </div>

              {/* CTA */}
              <button
                type="button"
                onClick={handleCheckout}
                className="group relative flex w-full items-center justify-center gap-4 overflow-hidden border border-white bg-white py-7 text-[10px] font-black uppercase tracking-[0.5em] text-black transition-all duration-500 hover:bg-transparent hover:text-white"
              >
                <span>Secure Checkout</span>

                <ArrowRight
                  size={16}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>
            </div>
          </div>

          {/* Footer */}
          <footer className="mt-16 flex items-center justify-between border-t border-white/5 pt-8 text-white/30">
            <ShieldCheck size={16} strokeWidth={1.5} />

            <span className="text-[8px] uppercase tracking-[0.4em]">
              ISOI LUSEKA — All Rights Reserved
            </span>
          </footer>
        </section>
      </div>

      <style jsx global>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(24px);
          }

          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes scrollHint {
          0% {
            transform: translateX(0px);
            opacity: 0.3;
          }

          50% {
            transform: translateX(6px);
            opacity: 1;
          }

          100% {
            transform: translateX(0px);
            opacity: 0.3;
          }
        }

        @keyframes shimmer {
          0% {
            transform: translateX(-100%);
          }

          100% {
            transform: translateX(200%);
          }
        }

        .animate-fadeInUp {
          animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .animate-scrollHint {
          animation: scrollHint 1.8s ease-in-out infinite;
        }

        .animate-shimmer {
          animation: shimmer 4s linear infinite;
        }

        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }

        @media print {
          body {
            display: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default PhotoDetailOverlay;