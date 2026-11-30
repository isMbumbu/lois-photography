"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import { lastDayLabel, percentLabel, usePromotion, type Promotion } from "@/lib/promotion";

// Pages where it would get in the way: checkout shows the sale in its own summary
const HIDDEN_ON = ["/checkout", "/payments", "/paypal", "/login", "/register", "/verify"];
const SEEN_KEY = "promoPosterSeen";

// Campaign artwork, by the promotion's start date. A sale without a poster gets the text card.
const POSTERS: Record<string, { src: string; width: number; height: number; alt: string }> = {
  "2026-12-01T00:00:00+03:00": {
    src: "/promo/december-2026-poster.jpg",
    width: 1600,
    height: 2000,
    alt: "A little something for December: 15% off all prints, December only. Isoi Photography.",
  },
};

/**
 * Announces a running sale. The first visit opens the campaign poster large; once closed,
 * a small tab in the corner stays on screen and reopens it.
 */
const PromoBanner = () => {
  const promo = usePromotion();
  const pathname = usePathname() || "/";
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState(false);

  // Wait for the home page loader to finish, then let the page settle before showing anything
  useEffect(() => {
    if (!promo) return;
    let timer = 0;
    const poll = window.setInterval(() => {
      if (document.querySelector(".home-preloader:not(.is-done)")) return;
      window.clearInterval(poll);
      timer = window.setTimeout(() => {
        setReady(true);
        // The poster opens by itself once per campaign; after that only from the tab
        if (window.localStorage.getItem(SEEN_KEY) !== promo.starts_at) setOpen(true);
      }, 1200);
    }, 200);
    return () => {
      window.clearInterval(poll);
      window.clearTimeout(timer);
    };
  }, [promo]);

  const close = useCallback(() => {
    if (promo) window.localStorage.setItem(SEEN_KEY, promo.starts_at);
    setOpen(false);
  }, [promo]);

  const hidden = HIDDEN_ON.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  const showPoster = open && !hidden;

  // Escape closes; the page behind doesn't scroll while the poster is up
  useEffect(() => {
    if (!showPoster) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [showPoster, close]);

  if (!promo || !ready || hidden) return null;
  const poster = POSTERS[promo.starts_at];

  if (!poster) return <TextCard promo={promo} />;

  return (
    <>
      {showPoster && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={promo.label}
          className="promo-backdrop fixed inset-0 z-[150] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={close}
        >
          <div className="promo-poster relative flex flex-col items-center" onClick={(event) => event.stopPropagation()}>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              autoFocus
              className="absolute -right-2 -top-2 z-10 rounded-full bg-black/70 p-2 text-white ring-1 ring-white/25 outline-none transition hover:bg-black focus-visible:ring-2 focus-visible:ring-[#c9a96e] sm:-right-4 sm:-top-4"
            >
              <X size={18} />
            </button>
            <Link href="/gallery" onClick={close} aria-label="Shop prints">
              <Image
                src={poster.src}
                alt={poster.alt}
                width={poster.width}
                height={poster.height}
                priority
                sizes="(max-width: 640px) 92vw, 520px"
                className="h-auto max-h-[calc(100svh-8rem)] w-auto max-w-[min(92vw,520px)] rounded-lg object-contain shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
              />
            </Link>
            <div className="mt-4 flex items-center gap-4">
              <Link
                href="/gallery"
                onClick={close}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#b8925a] to-[#e2c48b] px-6 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#1a140a] shadow-lg transition hover:brightness-110"
              >
                Shop prints <ArrowRight size={15} />
              </Link>
              <button type="button" onClick={close} className="text-xs uppercase tracking-[0.18em] text-white/70 transition hover:text-white">
                Maybe later
              </button>
            </div>
          </div>
        </div>
      )}

      {!showPoster && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={`${promo.label}: ${percentLabel(promo)} all prints. View offer`}
          className="promo-tab fixed bottom-4 left-4 z-[90] flex items-center gap-3 rounded-xl border border-[#c9a96e]/50 bg-[#0b0a08]/95 py-2 pl-2 pr-4 text-left text-[#f3ece0] shadow-[0_14px_40px_rgba(0,0,0,0.45)] backdrop-blur-md transition hover:border-[#c9a96e] sm:bottom-6 sm:left-6"
        >
          <Image src={poster.src} alt="" width={48} height={60} className="h-[60px] w-12 rounded-md object-cover" />
          <span className="leading-tight">
            <span className="block font-serif text-lg tracking-wide text-[#e2c48b]">{percentLabel(promo).toUpperCase()}</span>
            <span className="block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
              All prints · until {lastDayLabel(promo)}
            </span>
          </span>
        </button>
      )}

      <style>{`
        .promo-backdrop { animation: promo-fade 0.35s ease both; }
        .promo-poster { animation: promo-rise 0.55s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .promo-tab { animation: promo-rise 0.5s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @keyframes promo-fade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes promo-rise { from { opacity: 0; transform: translateY(18px) scale(0.98); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .promo-backdrop, .promo-poster, .promo-tab { animation: none; } }
      `}</style>
    </>
  );
};

/** Fallback for a sale with no poster artwork. */
const TextCard = ({ promo }: { promo: Promotion }) => (
  <Link
    href="/gallery"
    className="promo-tab fixed bottom-4 left-4 z-[90] block rounded-xl border border-[#c9a96e]/50 bg-[#0b0a08]/95 px-5 py-3 text-[#f3ece0] shadow-[0_14px_40px_rgba(0,0,0,0.45)] sm:bottom-6 sm:left-6"
  >
    <span className="block text-[10px] font-semibold uppercase tracking-[0.24em] text-[#c9a96e]">{promo.headline}</span>
    <span className="block font-serif text-xl">{percentLabel(promo).toUpperCase()} all prints</span>
  </Link>
);

export default PromoBanner;
