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
            <div className="absolute inset-0 z-[1] pointer-events-none bg-black/10" aria-hidden="true" />

            {photo.url?.trim() ? (
              <Image
                src={photo.url}
                alt={photo.title}
                fill
                priority
                unoptimized
                draggable={false}
                onLoad={() => setIsLoaded(true)}
                className={`relative z-[2] object-contain transition-all duration-1000 ease-out
                  ${
                    isLoaded
                      ? "scale-100 opacity-100 blur-0"
                      : "scale-105 opacity-0 blur-2xl"
                  }
                `}
              />
            ) : (
              <div className="h-full w-full bg-[#0c0c0c]" aria-hidden="true" />
            )}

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
        <section className="no-scrollbar relative flex h-full w-full flex-col overflow-y-auto bg-[#040404] px-8 py-10 md:px-14 lg:w-[40%] lg:px-16 lg:py-16">
          <div className="animate-fadeInUp space-y-12">
            {/* Header */}
            <header className="space-y-5">
              <div className="flex items-center gap-3">
                <ScanEye size={13} className="text-white/20" />

                <span className="text-[8px] font-black uppercase tracking-[0.45em] text-white/30">
                  {photo.category || "General Collection"}
                </span>
              </div>

              <div className="relative">
                <h1 className="font-serif text-4xl font-extralight italic leading-[0.95] tracking-tight text-white md:text-5xl lg:text-6xl">
                  {photo.title}
                </h1>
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

              <div className="grid grid-cols-3 gap-2">
                {[
                  { step: "01", label: "Pick size", Icon: Ruler },
                  { step: "02", label: "Choose finish", Icon: ScanEye },
                  { step: "03", label: "Pay securely", Icon: CreditCard },
                ].map(({ step, label, Icon }) => (
                  <div key={step} className="border border-white/10 bg-white/[0.025] p-3">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="font-mono text-[9px] text-white/30">{step}</span>
                      <Icon size={13} strokeWidth={1.4} className="text-white/30" />
                    </div>
                    <p className="text-[8px] font-black uppercase tracking-[0.28em] text-white/55">
                      {label}
                    </p>
                  </div>
                ))}
              </div>

              {/* CTA */}
              <button
                type="button"
                onClick={handleCheckout}
                className="group relative flex w-full items-center justify-center gap-4 overflow-hidden border border-white bg-white py-7 text-[10px] font-black uppercase tracking-[0.5em] text-black transition-all duration-500 hover:bg-transparent hover:text-white"
              >
                <span>Continue to Checkout</span>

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

        @keyframes scrollHintDown {
          0% {
            transform: translateY(0px);
            opacity: 0.25;
          }

          50% {
            transform: translateY(8px);
            opacity: 0.9;
          }

          100% {
            transform: translateY(0px);
            opacity: 0.25;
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
          animation: scrollHintDown 1.8s ease-in-out infinite;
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

      {/* Scroll hint (only visible when content likely overflows) */}
      <div
        className="pointer-events-none absolute right-8 bottom-10 hidden md:block"
        aria-hidden="true"
      >
        <div className="flex flex-col items-center gap-3 opacity-60">
          <div className="h-px w-12 bg-white/15" />
          <div className="text-[10px] uppercase tracking-[0.45em] text-white/40">
            Scroll
          </div>
          <div className="animate-scrollHint">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M12 5v14"
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              <path
                d="M6.5 13.5L12 19l5.5-5.5"
                stroke="rgba(255,255,255,0.55)"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>

    </div>
  );
};

export default PhotoDetailOverlay;
