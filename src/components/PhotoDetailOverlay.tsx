"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, X } from "lucide-react";
import SmartImage from "@/components/SmartImage";

interface PhotoSize {
  key: string;
  label: string;
  price?: string | number | null;
  recommended?: boolean;
}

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
    canvas_price?: string | number | null;
    frame_price?: string | number | null;
    sizes?: PhotoSize[];
    is_for_sale?: boolean | number | string;
  };
  onClose: () => void;
}

const toNumber = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

const isPriced = (size: PhotoSize) =>
  size.price !== null && size.price !== undefined && size.price !== "" && Number.isFinite(Number(size.price));

const LONG_DESCRIPTION = 220;

/** Full-screen view of one photo with the facts a buyer needs and a single clear action. */
const PhotoDetailOverlay = ({ photo, onClose }: PhotoDetailOverlayProps) => {
  const router = useRouter();
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const currency = photo.currency || "KES";
  const forSale = photo.is_for_sale === undefined
    || (photo.is_for_sale !== false && photo.is_for_sale !== 0 && photo.is_for_sale !== "0");

  const money = useMemo(() => {
    const formatter = new Intl.NumberFormat("en-KE", { style: "currency", currency, maximumFractionDigits: 0 });
    return (amount: number) => formatter.format(amount);
  }, [currency]);

  // Checkout charges base + size + finish, so show the cheapest real combination as "from"
  const pricing = useMemo(() => {
    const base = toNumber(photo.price ?? photo.amount);
    const sizes = (photo.sizes || []).filter(isPriced);
    const finishes = [toNumber(photo.canvas_price), toNumber(photo.frame_price)];
    const cheapestFinish = Math.min(...finishes);
    const cheapestSize = sizes.length ? Math.min(...sizes.map((size) => Number(size.price))) : 0;
    return {
      from: base + cheapestSize + cheapestFinish,
      hasOptions: sizes.length > 1 || finishes[0] !== finishes[1],
      sizes: sizes.map((size) => ({ ...size, total: base + Number(size.price) + cheapestFinish })),
    };
  }, [photo]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const description = photo.description?.trim() || "";
  const isLong = description.length > LONG_DESCRIPTION;
  const shownDescription = isLong && !expanded
    ? `${description.slice(0, LONG_DESCRIPTION).replace(/\s+\S*$/, "")}…`
    : description;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-title"
      className="fixed inset-0 z-[200] flex flex-col bg-[#070708] text-white light:bg-[#F9F8F3] light:text-[#1A1A1A] lg:flex-row"
    >
      {/* Photo */}
      <section
        className="relative h-[46svh] w-full shrink-0 bg-black light:bg-[#EFECE4] lg:h-full lg:flex-1"
        onContextMenu={(event) => event.preventDefault()}
      >
        {!loaded && <div className="absolute inset-0 animate-pulse bg-white/[0.03] light:bg-black/[0.04]" />}
        {photo.url?.trim() && (
          <SmartImage
            src={photo.url}
            alt={photo.title}
            fill
            priority
            sizes="(max-width: 1023px) 100vw, 70vw"
            draggable={false}
            onLoad={() => setLoaded(true)}
            className={`select-none object-contain p-4 transition-opacity duration-500 sm:p-8 lg:p-12 ${loaded ? "opacity-100" : "opacity-0"}`}
          />
        )}
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-black/55 text-white backdrop-blur transition hover:bg-black/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a96e] lg:hidden"
        >
          <X size={18} />
        </button>
      </section>

      {/* Details */}
      <section className="flex min-h-0 w-full flex-1 flex-col border-white/10 light:border-black/10 lg:h-full lg:w-[420px] lg:flex-none lg:border-l xl:w-[460px]">
        <div className="flex-1 overflow-y-auto px-6 pb-6 pt-6 sm:px-8 lg:px-10 lg:pt-10">
          <div className="mb-6 flex items-center justify-between gap-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#c9a96e] light:text-[#8a6a35]">
              {photo.category || "Fine art print"}
            </p>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:border-white/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a96e] light:border-black/15 light:text-black/60 light:hover:border-black/40 light:hover:text-black lg:flex"
            >
              <X size={17} />
            </button>
          </div>

          <h1 id="photo-title" className="font-serif text-3xl leading-tight tracking-tight sm:text-4xl">
            {photo.title}
          </h1>

          {forSale && pricing.from > 0 && (
            <p className="mt-3 text-lg">
              {pricing.hasOptions && <span className="text-sm text-white/50 light:text-black/50">From </span>}
              <span className="font-semibold">{money(pricing.from)}</span>
            </p>
          )}

          {description && (
            <div className="mt-6 border-t border-white/10 pt-6 light:border-black/10">
              <p className="font-serif text-base italic leading-relaxed text-white/70 light:text-black/70 sm:text-[1.05rem]">
                {shownDescription}
              </p>
              {isLong && (
                <button
                  type="button"
                  onClick={() => setExpanded((value) => !value)}
                  className="mt-2 text-sm font-medium text-[#c9a96e] underline underline-offset-4 light:text-[#8a6a35]"
                >
                  {expanded ? "Show less" : "Read more"}
                </button>
              )}
            </div>
          )}

          {forSale && pricing.sizes.length > 0 && (
            <div className="mt-6 border-t border-white/10 pt-6 light:border-black/10">
              <h2 className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/50 light:text-black/50">
                Print sizes
              </h2>
              <ul className="space-y-2">
                {pricing.sizes.map((size) => (
                  <li key={size.key} className="flex items-center justify-between gap-4 text-sm">
                    <span className="text-white/80 light:text-black/80">
                      {size.label}
                      {size.recommended && (
                        <span className="ml-2 rounded-full bg-[#c9a96e]/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#c9a96e] light:text-[#8a6a35]">
                          Popular
                        </span>
                      )}
                    </span>
                    <span className="tabular-nums text-white/60 light:text-black/60">{money(size.total)}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-white/40 light:text-black/45">Canvas or framed finish. You choose at checkout.</p>
            </div>
          )}
        </div>

        {/* Always-visible action */}
        <div className="border-t border-white/10 px-6 py-4 light:border-black/10 sm:px-8 lg:px-10 lg:py-6">
          {forSale ? (
            <button
              type="button"
              onClick={() => router.push(`/checkout?photo_id=${encodeURIComponent(String(photo.id))}`)}
              className="flex w-full items-center justify-center gap-3 rounded-lg bg-[#c9a96e] py-4 text-sm font-bold text-[#070708] transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white light:bg-[#8a6a35] light:text-white"
            >
              Buy this print
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          ) : (
            <p className="text-center text-sm text-white/50 light:text-black/50">This photo isn’t available as a print.</p>
          )}
        </div>
      </section>
    </div>
  );
};

export default PhotoDetailOverlay;
