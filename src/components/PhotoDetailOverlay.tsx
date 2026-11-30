"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type TouchEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, ChevronLeft, ChevronRight, Share2, X } from "lucide-react";
import SmartImage, { variantFor } from "@/components/SmartImage";
import { displayTitle, photoPath } from "@/lib/photos";
import { applyDiscount, lastDayLabel, percentLabel, usePromotion } from "@/lib/promotion";

/** `sizes` the gallery grid uses. The overlay reuses it so its first frame is the
    exact image the browser already downloaded for the grid: it appears instantly. */
export const GALLERY_GRID_SIZES = "(max-width: 767px) 50vw, (max-width: 1320px) 33vw, 440px";
const STAGE_SIZES = "(max-width: 1023px) 100vw, 70vw";

interface PhotoSize {
  key: string;
  label: string;
  price?: string | number | null;
  recommended?: boolean;
}

export interface OverlayPhoto {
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
}

interface PhotoDetailOverlayProps {
  photo: OverlayPhoto;
  /** The photos being browsed, in grid order, so the viewer can go back and forth */
  photos?: OverlayPhoto[];
  onNavigate?: (photo: OverlayPhoto) => void;
  onClose: () => void;
}

const toNumber = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : 0;
};

const isPriced = (size: PhotoSize) =>
  size.price !== null && size.price !== undefined && size.price !== "" && Number.isFinite(Number(size.price));

const LONG_DESCRIPTION = 220;

/** Grid image first (already cached, so instant), sharper copy fades in over it. */
const PhotoStage = ({ photo }: { photo: OverlayPhoto }) => {
  const [previewReady, setPreviewReady] = useState(false);
  const [fullReady, setFullReady] = useState(false);
  if (!photo.url?.trim()) return null;

  const common = {
    src: photo.url,
    alt: photo.title,
    fill: true,
    draggable: false,
    className: "select-none object-contain p-4 sm:p-8 lg:p-12 transition-opacity duration-300",
  } as const;

  return (
    <>
      {!previewReady && !fullReady && (
        <div className="absolute inset-0 animate-pulse bg-white/[0.03] light:bg-black/[0.04]" />
      )}
      <SmartImage
        {...common}
        alt=""
        aria-hidden="true"
        sizes={GALLERY_GRID_SIZES}
        priority
        onLoad={() => setPreviewReady(true)}
        className={`${common.className} ${previewReady && !fullReady ? "opacity-100" : "opacity-0"}`}
      />
      <SmartImage
        {...common}
        sizes={STAGE_SIZES}
        priority
        onLoad={() => setFullReady(true)}
        className={`${common.className} ${fullReady ? "opacity-100" : "opacity-0"}`}
      />
    </>
  );
};

const PhotoDetails = ({ photo }: { photo: OverlayPhoto }) => {
  const [expanded, setExpanded] = useState(false);
  const currency = photo.currency || "KES";
  const promo = usePromotion();
  const sale = (amount: number) => applyDiscount(amount, promo, currency);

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

  const forSale = isForSale(photo);
  const description = photo.description?.trim() || "";
  const isLong = description.length > LONG_DESCRIPTION;
  const shown = isLong && !expanded ? `${description.slice(0, LONG_DESCRIPTION).replace(/\s+\S*$/, "")}…` : description;

  return (
    <>
      <h1 id="photo-title" className="font-serif text-3xl leading-tight tracking-tight sm:text-4xl">
        {photo.title}
      </h1>

      {forSale && pricing.from > 0 && (
        <p className="mt-3 text-lg">
          {pricing.hasOptions && <span className="text-sm text-white/50 light:text-black/50">From </span>}
          {promo && (
            <s className="mr-2 text-base text-white/40 light:text-black/40">{money(pricing.from)}</s>
          )}
          <span className="font-semibold">{money(sale(pricing.from))}</span>
        </p>
      )}

      {forSale && pricing.from > 0 && promo && (
        <p className="mt-3 inline-flex flex-wrap items-center gap-x-2 rounded-full border border-[#c9a96e]/40 bg-[#c9a96e]/10 px-3 py-1 text-xs text-[#c9a96e] light:text-[#8a6a35]">
          <span className="font-semibold uppercase tracking-wider">{promo.label} · {percentLabel(promo)}</span>
          <span className="text-white/50 light:text-black/50">until {lastDayLabel(promo)}, applied at checkout</span>
        </p>
      )}

      {description && (
        <div className="mt-6 border-t border-white/10 pt-6 light:border-black/10">
          <p className="font-serif text-base italic leading-relaxed text-white/70 light:text-black/70 sm:text-[1.05rem]">
            {shown}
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
                <span className="tabular-nums text-white/60 light:text-black/60">
                  {promo && <s className="mr-2 text-white/35 light:text-black/35">{money(size.total)}</s>}
                  {money(sale(size.total))}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-white/40 light:text-black/45">Canvas or framed finish. You choose at checkout.</p>
        </div>
      )}
    </>
  );
};

const isForSale = (photo: OverlayPhoto) =>
  photo.is_for_sale === undefined
  || (photo.is_for_sale !== false && photo.is_for_sale !== 0 && photo.is_for_sale !== "0");

/** Native share sheet on phones, copy-the-link elsewhere. */
const ShareButton = ({ photo }: { photo: OverlayPhoto }) => {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    const url = `${window.location.origin}${photoPath(photo)}`;
    const title = displayTitle(photo.title);
    if (navigator.share) {
      try { await navigator.share({ title, text: `${title} by Isoi Luseka`, url }); } catch { /* dismissed */ }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard blocked */ }
  };
  return (
    <button
      type="button"
      onClick={share}
      aria-label={copied ? "Link copied" : "Share this photo"}
      className="flex h-10 items-center gap-2 rounded-full border border-white/15 px-4 text-xs font-medium text-white/70 transition hover:border-white/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a96e] light:border-black/15 light:text-black/60 light:hover:border-black/40 light:hover:text-black"
    >
      {copied ? <Check size={14} aria-hidden="true" /> : <Share2 size={14} aria-hidden="true" />}
      <span aria-live="polite">{copied ? "Link copied" : "Share"}</span>
    </button>
  );
};

const navButton =
  "absolute top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur transition hover:bg-black/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a96e] sm:flex";

/** Full-screen viewer: photo-first, browse with arrows/swipe, one clear buy action. */
const PhotoDetailOverlay = ({ photo, photos = [], onNavigate, onClose }: PhotoDetailOverlayProps) => {
  const router = useRouter();
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const index = photos.findIndex((item) => String(item.id) === String(photo.id));
  const canBrowse = Boolean(onNavigate) && index !== -1 && photos.length > 1;
  const prev = canBrowse ? photos[(index - 1 + photos.length) % photos.length] : null;
  const next = canBrowse ? photos[(index + 1) % photos.length] : null;

  const go = useCallback((target: OverlayPhoto | null) => {
    if (target && onNavigate) onNavigate(target);
  }, [onNavigate]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") go(prev);
      if (event.key === "ArrowRight") go(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, go, prev, next]);

  // Warm the cache with the neighbours' display copies, so the next swipe is instant
  useEffect(() => {
    [prev, next].forEach((neighbour) => {
      const url = neighbour?.url && variantFor(neighbour.url, 1600);
      if (url) new window.Image().src = url;
    });
  }, [prev, next]);

  const onTouchStart = (event: TouchEvent) => {
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };
  const onTouchEnd = (event: TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? next : prev);
  };

  const forSale = isForSale(photo);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="photo-title"
      className="fixed inset-0 z-[200] flex flex-col bg-[#070708] text-white light:bg-[#F9F8F3] light:text-[#1A1A1A] lg:flex-row"
    >
      {/* Photo */}
      <section
        className="relative h-[46svh] w-full shrink-0 overflow-hidden bg-black light:bg-[#EFECE4] lg:h-full lg:flex-1"
        onContextMenu={(event) => event.preventDefault()}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <PhotoStage key={String(photo.id)} photo={photo} />

        {canBrowse && (
          <>
            <button type="button" onClick={() => go(prev)} aria-label="Previous photo" className={`${navButton} left-4`}>
              <ChevronLeft size={22} />
            </button>
            <button type="button" onClick={() => go(next)} aria-label="Next photo" className={`${navButton} right-4`}>
              <ChevronRight size={22} />
            </button>
            <p className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/45 px-3 py-1 text-xs tabular-nums text-white/80 backdrop-blur" aria-live="polite">
              {index + 1} / {photos.length}
            </p>
          </>
        )}

        <button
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
            <div className="flex items-center gap-2">
            <ShareButton photo={photo} />
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:border-white/40 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#c9a96e] light:border-black/15 light:text-black/60 light:hover:border-black/40 light:hover:text-black max-lg:sr-only"
            >
              <X size={17} />
            </button>
            </div>
          </div>
          <PhotoDetails key={String(photo.id)} photo={photo} />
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
