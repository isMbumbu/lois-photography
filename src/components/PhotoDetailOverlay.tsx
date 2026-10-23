"use client";

import React, { useEffect, useMemo, useState } from "react";
import SmartImage from "@/components/SmartImage";
import { useRouter } from "next/navigation";
import {
  X,
  ArrowRight,
  ShieldCheck,
  ScanEye,
  Ruler,
  CreditCard,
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

  useEffect(() => {
    document.body.style.overflow = "hidden";

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  const handleCheckout = () => {
    router.push(
      `/checkout?photo_id=${encodeURIComponent(String(photo.id))}`
    );
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-title"
      className="fixed inset-0 z-[200] overflow-hidden bg-black light:bg-[#F9F8F3] text-white light:text-[#1A1A1A]"
    >
      {/* BACKDROP */}
      <div
        className="absolute inset-0 bg-black/80 light:bg-[#1A1A1A]/40 backdrop-blur-2xl"
        onClick={onClose}
      />

      {/* MAIN */}
      <div className="relative z-10 flex h-full w-full flex-col lg:flex-row">
        {/* LEFT PANEL */}
        <section className="relative flex h-[48vh] w-full items-center justify-center overflow-hidden border-b border-white/10 light:border-black/10 bg-[#050505] light:bg-[#F9F8F3] p-6 lg:h-full lg:w-[60%] lg:border-b-0 lg:border-r lg:p-16">
          {/* Ambient Glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05),transparent_70%)]" />

          {/* Watermark */}
          <div className="pointer-events-none absolute inset-0 opacity-[0.025]">
            <div className="flex h-full w-full flex-wrap content-center justify-center gap-24 p-10">
              {Array.from({ length: 8 }).map((_, index) => (
                <span
                  key={index}
                  className="-rotate-45 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[1em] text-white light:text-[#1A1A1A]"
                >
                  ISOI LUSEKA
                </span>
              ))}
            </div>
          </div>

          {/* Image */}
          <div className="relative h-full w-full max-w-6xl">
            {!isLoaded && (
              <div className="absolute inset-0 animate-pulse rounded-[2rem] bg-white/[0.04] light:bg-black/[0.04]" />
            )}

            {photo.url?.trim() ? (
              <SmartImage
                src={photo.url}
                alt={photo.title}
                fill
                priority
                quality={85}
                sizes="(max-width: 1152px) 100vw, 1152px"
                draggable={false}
                onLoad={() => setIsLoaded(true)}
                className={`object-contain transition-all duration-[1400ms] ease-[cubic-bezier(0.16,1,0.3,1)]
                  ${
                    isLoaded
                      ? "scale-100 opacity-100 blur-0"
                      : "scale-[1.04] opacity-0 blur-2xl"
                  }
                `}
              />
            ) : (
              <div className="h-full w-full rounded-[2rem] bg-[#0d0d0d] light:bg-white" />
            )}

            {/* Reflection */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] light:via-black/[0.03] to-transparent" />
          </div>

          {/* Bottom Label */}
          <div className="absolute bottom-8 left-8 hidden items-center gap-4 lg:flex">
            <div className="h-px w-10 bg-white/15 light:bg-black/15" />

            <span className="text-[9px] uppercase tracking-[0.45em] text-white/30 light:text-black/30">
              Limited Preview Edition
            </span>
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className="no-scrollbar relative flex h-full w-full flex-col overflow-y-auto bg-[#030303]/95 light:bg-[#F9F8F3]/95 px-7 py-8 md:px-12 md:py-12 lg:w-[40%] lg:px-16 lg:py-14">
          {/* TOP BAR */}
          <div className="mb-12 flex items-center justify-between">
            <div className="flex items-center gap-2 rounded-full border border-white/10 light:border-black/10 bg-white/[0.03] light:bg-black/[0.03] px-4 py-2 backdrop-blur-2xl">
              <ShieldCheck size={13} className="text-white/35 light:text-black/35" />

              <span className="text-[9px] font-medium uppercase tracking-[0.38em] text-white/45 light:text-black/45">
                Verified Artwork
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close overlay"
              className="group flex h-12 w-12 items-center justify-center rounded-full border border-white/10 light:border-black/10 bg-white/[0.03] light:bg-black/[0.03] backdrop-blur-2xl transition-all duration-300 hover:border-white/20 light:hover:border-black/20 hover:bg-white/[0.06] light:hover:bg-black/[0.06]"
            >
              <X
                size={18}
                className="transition-transform duration-500 group-hover:rotate-90"
              />
            </button>
          </div>

          {/* CONTENT */}
          <div className="animate-fadeInUp flex-1 space-y-14">
            {/* HEADER */}
            <header className="space-y-6">
              <div className="flex items-center gap-3">
                <ScanEye size={13} className="text-white/20 light:text-black/20" />

                <span className="text-[9px] font-bold uppercase tracking-[0.45em] text-white/35 light:text-black/35">
                  {photo.category || "Fine Art Collection"}
                </span>
              </div>

              <h1
                id="photo-title"
                className="max-w-xl font-serif text-4xl font-extralight leading-[0.92] tracking-tight text-white light:text-[#1A1A1A] md:text-5xl lg:text-6xl"
              >
                {photo.title}
              </h1>
            </header>

            {/* DESCRIPTION */}
            {photo.description && (
              <div className="space-y-6 border-t border-white/10 light:border-black/10 pt-8">
                <p className="text-[9px] font-bold uppercase tracking-[0.45em] text-white/25 light:text-black/25">
                  Curator&apos;s Note
                </p>

                <p className="max-w-2xl font-serif text-lg font-light italic leading-relaxed text-white/68 light:text-black/68 md:text-[1.45rem]">
                  “{photo.description.trim()}”
                </p>
              </div>
            )}

            {/* PRICE */}
            <div className="space-y-10">
              <div className="flex items-end justify-between border-b border-white/10 light:border-black/10 pb-8">
                <div className="space-y-3">
                  <span className="text-[9px] font-bold uppercase tracking-[0.45em] text-white/35 light:text-black/35">
                    Acquisition Value
                  </span>

                  <p className="font-serif text-5xl font-light tracking-tight">
                    {formattedPrice}
                  </p>
                </div>

                <div className="hidden text-right sm:block">
                  <p className="text-[9px] uppercase tracking-[0.35em] text-white/20 light:text-black/20">
                    Edition No.
                  </p>

                  <p className="font-mono text-xs text-white/55 light:text-black/55">
                    #{String(photo.id).padStart(6, "0")}
                  </p>
                </div>
              </div>

              {/* STEPS */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  {
                    step: "01",
                    label: "Pick Size",
                    Icon: Ruler,
                  },
                  {
                    step: "02",
                    label: "Choose Finish",
                    Icon: ScanEye,
                  },
                  {
                    step: "03",
                    label: "Secure Payment",
                    Icon: CreditCard,
                  },
                ].map(({ step, label, Icon }) => (
                  <div
                    key={step}
                    className="group rounded-[1.5rem] border border-white/10 light:border-black/10 bg-white/[0.03] light:bg-black/[0.03] p-4 backdrop-blur-xl transition-all duration-500 hover:border-white/20 light:hover:border-black/20 hover:bg-white/[0.05] light:hover:bg-black/[0.05]"
                  >
                    <div className="mb-5 flex items-center justify-between">
                      <span className="font-mono text-[10px] text-white/35 light:text-black/35">
                        {step}
                      </span>

                      <Icon
                        size={14}
                        strokeWidth={1.5}
                        className="text-white/35 light:text-black/35 transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>

                    <p className="text-[9px] font-black uppercase tracking-[0.28em] text-white/60 light:text-black/60">
                      {label}
                    </p>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <button
                type="button"
                onClick={handleCheckout}
                className="group relative flex w-full items-center justify-center gap-4 overflow-hidden rounded-[1.5rem] border border-white light:border-[#1A1A1A] bg-white light:bg-[#1A1A1A] py-6 text-[10px] font-black uppercase tracking-[0.5em] text-black light:text-white transition-all duration-500 hover:bg-transparent hover:text-white light:hover:text-[#1A1A1A]"
              >
                {/* Shine */}
                <div className="animate-shimmer absolute inset-0 hidden bg-gradient-to-r from-transparent via-black/10 to-transparent group-hover:block" />

                <span className="relative z-10">
                  Continue to Checkout
                </span>

                <ArrowRight
                  size={16}
                  className="relative z-10 transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>
            </div>
          </div>

          {/* FOOTER */}
          <footer className="mt-14 flex items-center justify-between border-t border-white/10 light:border-black/10 pt-8 text-white/30 light:text-black/30">
            <ShieldCheck size={15} strokeWidth={1.5} />

            <span className="text-[8px] uppercase tracking-[0.42em]">
              ISOI LUSEKA — ALL RIGHTS RESERVED
            </span>
          </footer>

          {/* PREMIUM SCROLL INDICATOR */}
          <div className="pointer-events-none absolute bottom-8 right-8 hidden lg:flex">
            <div className="animate-scrollFloat flex items-center gap-4 rounded-full border border-white/10 light:border-black/10 bg-white/[0.03] light:bg-black/[0.03] px-5 py-3 backdrop-blur-2xl">
              {/* Mouse */}
              <div className="flex h-6 w-4 items-start justify-center rounded-full border border-white/25 light:border-black/25 p-[3px]">
                <div className="animate-scrollWheel h-1.5 w-1 rounded-full bg-white/70 light:bg-black/70" />
              </div>

              {/* Text */}
              <span className="text-[8px] font-medium uppercase tracking-[0.45em] text-white/45 light:text-black/45">
                Scroll
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* GLOBAL STYLES */}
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

        @keyframes shimmer {
          from {
            transform: translateX(-120%);
          }

          to {
            transform: translateX(220%);
          }
        }

        @keyframes scrollWheel {
          0% {
            transform: translateY(0px);
            opacity: 0;
          }

          20% {
            opacity: 1;
          }

          60% {
            transform: translateY(8px);
            opacity: 1;
          }

          100% {
            transform: translateY(10px);
            opacity: 0;
          }
        }

        @keyframes scrollFloat {
          0% {
            transform: translateY(0px);
          }

          50% {
            transform: translateY(-4px);
          }

          100% {
            transform: translateY(0px);
          }
        }

        .animate-fadeInUp {
          animation: fadeInUp 1s cubic-bezier(0.16, 1, 0.3, 1);
        }

        .animate-shimmer {
          animation: shimmer 2.5s linear infinite;
        }

        .animate-scrollWheel {
          animation: scrollWheel 1.8s ease-in-out infinite;
        }

        .animate-scrollFloat {
          animation: scrollFloat 4s ease-in-out infinite;
        }

        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }

        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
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