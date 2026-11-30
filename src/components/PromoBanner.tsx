"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import { lastDayLabel, percentLabel, usePromotion } from "@/lib/promotion";

// Pages where it would get in the way: checkout shows the sale in its own summary
const HIDDEN_ON = ["/checkout", "/payments", "/paypal", "/login", "/register", "/verify"];
const DISMISS_KEY = "promoDismissed";

/** Corner card announcing a running sale. Comes and goes with the API's promotion. */
const PromoBanner = () => {
  const promo = usePromotion();
  const pathname = usePathname() || "/";
  const [visible, setVisible] = useState(false);

  // Wait for the home page loader to finish, then let the page settle before sliding in
  useEffect(() => {
    if (!promo) return;
    let timer = 0;
    const poll = window.setInterval(() => {
      if (document.querySelector(".home-preloader:not(.is-done)")) return;
      window.clearInterval(poll);
      // Once closed, stay closed for this campaign (a later one shows again)
      if (window.localStorage.getItem(DISMISS_KEY) === promo.starts_at) return;
      timer = window.setTimeout(() => setVisible(true), 1800);
    }, 200);
    return () => {
      window.clearInterval(poll);
      window.clearTimeout(timer);
    };
  }, [promo]);

  if (!promo || !visible) return null;
  if (HIDDEN_ON.some((path) => pathname === path || pathname.startsWith(`${path}/`))) return null;

  const dismiss = () => {
    window.localStorage.setItem(DISMISS_KEY, promo.starts_at);
    setVisible(false);
  };

  return (
    <aside
      aria-label={promo.label}
      className="promo-card fixed inset-x-3 bottom-3 z-[90] sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[340px]"
    >
      <div className="relative overflow-hidden rounded-2xl border border-[#c9a96e]/45 bg-[#0b0a08]/95 px-6 py-5 text-[#f3ece0] shadow-[0_20px_60px_rgba(0,0,0,0.45)] backdrop-blur-md">
        {/* sunrise glow, after the campaign poster */}
        <div aria-hidden="true" className="pointer-events-none absolute -top-16 left-1/2 h-32 w-56 -translate-x-1/2 rounded-full bg-[#e9b45a]/25 blur-3xl" />
        <button
          type="button"
          onClick={dismiss}
          aria-label="Dismiss"
          className="absolute right-2.5 top-2.5 rounded-full p-1.5 text-white/45 transition hover:bg-white/10 hover:text-white"
        >
          <X size={15} />
        </button>

        <p className="relative text-[10px] font-semibold uppercase tracking-[0.28em] text-[#c9a96e]">
          {promo.headline}
        </p>
        <p className="relative mt-2 font-serif text-[2rem] leading-none tracking-wide">
          {percentLabel(promo).toUpperCase()} <span className="text-[#d9bd85]">all prints</span>
        </p>
        <p className="relative mt-2 text-xs text-white/55">
          Canvas and framed, until {lastDayLabel(promo)}. Taken off automatically at checkout.
        </p>
        <Link
          href="/gallery"
          onClick={() => setVisible(false)}
          className="relative mt-4 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#b8925a] to-[#e2c48b] px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#1a140a] transition hover:brightness-110"
        >
          Shop prints <ArrowRight size={14} />
        </Link>
      </div>
      <style>{`
        .promo-card { animation: promo-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @keyframes promo-in { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: reduce) { .promo-card { animation: none; } }
      `}</style>
    </aside>
  );
};

export default PromoBanner;
