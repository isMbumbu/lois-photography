"use client";

import React, { useState, useEffect, useMemo, Suspense, memo, useCallback } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Navbar from "@/components/Navbar";
import PhotoDetailOverlay from "@/components/PhotoDetailOverlay";
import { useAppDispatch, useAppSelector } from "@/hooks/store";
import { addToCart } from "@/lib/features/cartSlice";

const shimmerBlurData =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

const gridVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 50 },
  show: { opacity: 1, y: 0, transition: { duration: 1.1, ease: [0.16, 1, 0.3, 1] as const } },
};

/* ─────────────────────────────────────────
   GALLERY CONTENT
───────────────────────────────────────── */
const GalleryContent = () => {
  const searchParams = useSearchParams();
  const categoryQuery = searchParams.get("category");

  const [photos, setPhotos]               = useState<any[]>([]);
  const [filter, setFilter]               = useState<string>("");
  const [loading, setLoading]             = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<any>(null);

  const dispatch = useAppDispatch();

  useEffect(() => {
    const prevent = (e: MouseEvent) => e.preventDefault();
    document.addEventListener("contextmenu", prevent);
    return () => document.removeEventListener("contextmenu", prevent);
  }, []);

  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const res  = await fetch("https://api.isoi-photography.co.ke/photos");
        const data = await res.json();
        const valid = data
          .filter((p: any) => p.category)
          .map((p: any) => ({ ...p, category: p.category.trim().toLowerCase() }));
        setPhotos(valid);
        setFilter(categoryQuery ? categoryQuery.toLowerCase() : valid[0]?.category ?? "");
      } catch (e) {
        console.error("Gallery fetch error:", e);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, [categoryQuery]);

  const categories   = useMemo(() => Array.from(new Set(photos.map((p) => p.category))).filter(Boolean), [photos]);
  const activePhotos = useMemo(() => photos.filter((p) => p.category === filter), [photos, filter]);

  return (
    <main className="gal-root" aria-label="Photography gallery">

      {/* ── STICKY LEFT RAIL (desktop) ── */}
      <aside className="gal-rail" aria-hidden="true">
        <span className="gal-rail__text">ISOI LUSEKA — PORTFOLIO</span>
        <div className="gal-rail__line" />
        <span className="gal-rail__text" style={{ opacity: 0.06 }}>NAIROBI · KENYA</span>
      </aside>

      {/* ── MAIN COLUMN ── */}
      <div className="gal-col">

        {/* HEADER */}
        <header className="gal-header">

          {/* Category nav */}
          <nav className="gal-nav" aria-label="Filter by category">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                aria-pressed={filter === cat}
                className={`gal-nav__btn ${filter === cat ? "is-active" : ""}`}
              >
                {cat}
                {filter === cat && (
                  <motion.span
                    layoutId="tab-line"
                    className="gal-nav__indicator"
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Headline + ghost count */}
          <div className="gal-title-row">
            <AnimatePresence mode="wait">
              <motion.h1
                key={filter}
                initial={{ clipPath: "inset(100% 0 0 0)", y: 18 }}
                animate={{ clipPath: "inset(0% 0 0 0)", y: 0 }}
                exit={{ clipPath: "inset(0 0 100% 0)", y: -16 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="gal-title"
                aria-live="polite"
              >
                {filter || "Gallery"}
              </motion.h1>
            </AnimatePresence>

            <AnimatePresence mode="wait">
              <motion.span
                key={`count-${filter}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="gal-count"
                aria-label={`${activePhotos.length} works`}
              >
                {String(activePhotos.length).padStart(2, "0")}
              </motion.span>
            </AnimatePresence>
          </div>

          <div className="gal-rule" aria-hidden="true" />
        </header>

        {/* GRID */}
        {loading ? (
          <div className="gal-loading" role="status" aria-label="Loading photos">
            <div className="gal-bar"><div className="gal-bar__fill" /></div>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={filter}
              variants={gridVariants}
              initial="hidden"
              animate="show"
              className="gal-grid"
            >
              {activePhotos.map((photo, i) => (
                <PhotoCard
                  key={photo.id}
                  photo={photo}
                  index={i}
                  onSelect={() => setSelectedPhoto(photo)}
                  dispatch={dispatch}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        )}

        {/* FOOTER */}
        <footer className="gal-footer" aria-hidden="true">
          <span>© {new Date().getFullYear()} Isoi Luseka Photography</span>
          <span>All images protected · Reproduction prohibited</span>
        </footer>
      </div>

      {/* OVERLAY */}
      <AnimatePresence>
        {selectedPhoto && (
          <PhotoDetailOverlay photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />
        )}
      </AnimatePresence>

      <style jsx global>{`
        body { background: #060606; overscroll-behavior: none; }
        img  { -webkit-user-drag: none; user-drag: none; }

        /* ── Layout shell ── */
        .gal-root {
          display: flex;
          min-height: 100svh;
          background: #060606;
          color: #fff;
          user-select: none;
        }

        /* ── Left rail ── */
        .gal-rail {
          display: none;
        }
        @media (min-width: 1024px) {
          .gal-rail {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: space-between;
            width: 50px;
            flex-shrink: 0;
            padding: 9.5rem 0 3rem;
            border-right: 1px solid rgba(255,255,255,0.05);
            position: sticky;
            top: 0;
            height: 100vh;
          }
        }
        .gal-rail__text {
          writing-mode: vertical-rl;
          transform: rotate(180deg);
          font-size: 7px;
          letter-spacing: 0.5em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.14);
          font-weight: 700;
          white-space: nowrap;
        }
        .gal-rail__line {
          flex: 1;
          width: 1px;
          background: rgba(255,255,255,0.05);
          margin: 1.5rem 0;
        }

        /* ── Main column ── */
        .gal-col {
          flex: 1;
          min-width: 0;
          padding: 7.5rem 1.5rem 0;
        }
        @media (min-width: 768px)  { .gal-col { padding: 8.5rem 3.5rem 0; } }
        @media (min-width: 1280px) { .gal-col { padding: 9.5rem 5.5rem 0; } }

        /* ── Header ── */
        .gal-header {
          max-width: 1300px;
          margin: 0 auto 5rem;
        }
        @media (min-width: 768px) { .gal-header { margin-bottom: 7rem; } }

        /* Nav */
        .gal-nav {
          display: flex;
          gap: 2.5rem;
          overflow-x: auto;
          scrollbar-width: none;
          margin-bottom: 2.5rem;
          padding-bottom: 0.25rem;
        }
        .gal-nav::-webkit-scrollbar { display: none; }
        .gal-nav__btn {
          position: relative;
          font-size: 8.5px;
          letter-spacing: 0.44em;
          text-transform: uppercase;
          font-weight: 700;
          color: rgba(255,255,255,0.16);
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.25rem 0 0.7rem;
          white-space: nowrap;
          transition: color 0.22s ease;
          outline-offset: 4px;
        }
        .gal-nav__btn:focus-visible { outline: 1px solid rgba(255,255,255,0.3); }
        .gal-nav__btn:hover,
        .gal-nav__btn.is-active { color: #fff; }
        .gal-nav__indicator {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 1px;
          background: #fff;
          display: block;
        }

        /* Title row */
        .gal-title-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 1rem;
          overflow: hidden;
          margin-bottom: 1.5rem;
        }
        .gal-title {
          font-family: Georgia, 'Times New Roman', serif;
          font-size: clamp(4.5rem, 12vw, 10rem);
          font-style: italic;
          font-weight: 300;
          letter-spacing: -0.04em;
          line-height: 0.9;
          text-transform: capitalize;
          color: #fff;
          margin: 0;
        }
        .gal-count {
          font-family: Georgia, serif;
          font-size: clamp(3rem, 7vw, 6rem);
          font-weight: 200;
          color: rgba(255,255,255,0.06);
          letter-spacing: -0.05em;
          line-height: 1;
          flex-shrink: 0;
          padding-bottom: 0.08em;
        }
        .gal-rule {
          height: 1px;
          background: linear-gradient(to right, rgba(255,255,255,0.1) 0%, transparent 75%);
        }

        /* Loading */
        .gal-loading {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 50vh;
        }
        .gal-bar {
          width: 100px;
          height: 1px;
          background: rgba(255,255,255,0.07);
          overflow: hidden;
        }
        .gal-bar__fill {
          height: 100%;
          background: rgba(255,255,255,0.4);
          animation: barSlide 1.4s cubic-bezier(0.4,0,0.6,1) infinite;
        }
        @keyframes barSlide {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }

        /* ── Grid: 12-col fluid layout ──
           Each group of 4 cards follows the pattern:
           1: wide (cols 1-7), 2: narrow (cols 8-12, offset down)
           3: narrow (cols 1-5), 4: wide (cols 6-12, overlap up)
        ── */
        .gal-grid {
          max-width: 1300px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr;
          row-gap: 5rem;
        }
        @media (min-width: 768px) {
          .gal-grid {
            grid-template-columns: repeat(12, 1fr);
            column-gap: 2.5rem;
            row-gap: 0;
          }
          .gal-grid > *:nth-child(4n+1) { grid-column: 1/8;  margin-bottom: 9rem; }
          .gal-grid > *:nth-child(4n+2) { grid-column: 8/13; margin-top: 8rem; margin-bottom: 0; }
          .gal-grid > *:nth-child(4n+3) { grid-column: 1/6;  margin-bottom: 9rem; }
          .gal-grid > *:nth-child(4n+4) { grid-column: 6/13; margin-top: -2rem; margin-bottom: 0; }
        }
        @media (min-width: 1280px) {
          .gal-grid { column-gap: 4rem; }
          .gal-grid > *:nth-child(4n+2) { margin-top: 10rem; }
        }

        /* ── Card ── */
        .gal-card { display: flex; flex-direction: column; }

        /* Image wrapper */
        .gal-card__img-wrap {
          position: relative;
          overflow: hidden;
          background: #0d0d0d;
          cursor: pointer;
        }
        /* Aspect ratios by grid position */
        .gal-grid > *:nth-child(4n+1) .gal-card__img-wrap,
        .gal-grid > *:nth-child(4n+4) .gal-card__img-wrap { aspect-ratio: 3/4; }
        .gal-grid > *:nth-child(4n+2) .gal-card__img-wrap,
        .gal-grid > *:nth-child(4n+3) .gal-card__img-wrap { aspect-ratio: 4/5; }
        @media (max-width: 767px) {
          .gal-card__img-wrap { aspect-ratio: 4/5 !important; }
        }

        /* Inset glow on hover */
        .gal-card__img-wrap::before {
          content: '';
          position: absolute;
          inset: 0;
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0);
          z-index: 4;
          pointer-events: none;
          transition: box-shadow 0.5s ease;
        }
        .gal-card:hover .gal-card__img-wrap::before {
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.1);
        }

        /* Image */
        .gal-card__img {
          object-fit: cover;
          transition:
            transform 2.2s cubic-bezier(0.16, 1, 0.3, 1),
            filter 1s ease,
            opacity 0.7s ease;
          filter: saturate(0.68) brightness(0.9);
          will-change: transform;
        }
        .gal-card:hover .gal-card__img {
          transform: scale(1.07);
          filter: saturate(1.05) brightness(0.97);
        }
        .gal-card__img.is-loading { opacity: 0; }
        .gal-card__img.is-ready   { opacity: 1; }

        /* Shimmer */
        .gal-card__shimmer {
          position: absolute; inset: 0; z-index: 1;
          background: linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.03) 50%, transparent 100%);
          animation: shimmer 2.2s infinite;
        }
        @keyframes shimmer {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }

        /* Ghost index number */
        .gal-card__idx {
          position: absolute;
          top: 1.25rem; right: 1.4rem;
          font-family: Georgia, serif;
          font-size: clamp(2rem, 5vw, 4rem);
          font-weight: 200;
          font-style: italic;
          color: rgba(255,255,255,0.06);
          line-height: 1;
          pointer-events: none;
          z-index: 3;
          transition: color 0.4s ease;
          user-select: none;
        }
        .gal-card:hover .gal-card__idx { color: rgba(255,255,255,0.13); }

        /* Watermark */
        .gal-card__wm {
          position: absolute;
          bottom: 1rem; left: 1rem;
          font-size: 7px;
          letter-spacing: 0.45em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.07);
          pointer-events: none;
          z-index: 4;
          font-weight: 600;
        }

        /* Hover overlay */
        .gal-card__overlay {
          position: absolute; inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.1) 55%, transparent 75%);
          opacity: 0;
          z-index: 5;
          transition: opacity 0.5s ease;
          display: flex;
          align-items: flex-end;
          padding: 1.75rem;
          pointer-events: none;
        }
        .gal-card:hover .gal-card__overlay {
          opacity: 1;
          pointer-events: auto;
        }

        /* ── Meta ── */
        .gal-card__meta {
          padding: 1.25rem 0 0;
          display: flex;
          flex-direction: column;
          gap: 0.7rem;
        }
        .gal-card__row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 1rem;
        }
        .gal-card__title {
          font-family: Georgia, 'Times New Roman', serif;
          font-size: clamp(1.3rem, 3vw, 2.1rem);
          font-weight: 300;
          letter-spacing: -0.025em;
          line-height: 1.1;
          color: rgba(255,255,255,0.82);
          transition: font-style 0.35s ease, color 0.35s ease;
        }
        .gal-card:hover .gal-card__title { font-style: italic; color: #fff; }
        .gal-card__id {
          font-size: 7.5px;
          color: rgba(255,255,255,0.1);
          letter-spacing: 0.28em;
          font-weight: 600;
          flex-shrink: 0;
          font-variant-numeric: tabular-nums;
        }
        .gal-card__desc {
          font-size: 11px;
          line-height: 1.8;
          color: rgba(255,255,255,0.28);
          font-style: italic;
          font-weight: 300;
          border-left: 1px solid rgba(255,255,255,0.07);
          padding-left: 0.875rem;
        }
        .gal-card__actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 0.75rem;
          border-top: 1px solid rgba(255,255,255,0.05);
          margin-top: 0.1rem;
        }
        .gal-card__edition {
          font-size: 7px;
          letter-spacing: 0.38em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.1);
          font-weight: 700;
        }

        /* Buttons */
        .gal-btn {
          font-size: 7.5px;
          letter-spacing: 0.4em;
          text-transform: uppercase;
          font-weight: 700;
          background: none;
          border: none;
          cursor: pointer;
          outline-offset: 4px;
          transition: color 0.22s ease, border-color 0.22s ease;
          min-height: 44px;
          display: inline-flex;
          align-items: center;
        }
        .gal-btn:focus-visible { outline: 1px solid rgba(255,255,255,0.35); }

        .gal-btn--view {
          color: rgba(255,255,255,0.3);
          border-bottom: 1px solid rgba(255,255,255,0.1);
          padding-bottom: 1px;
        }
        .gal-btn--view:hover { color: rgba(255,255,255,0.8); border-color: rgba(255,255,255,0.4); }

        .gal-btn--mobile {
          color: rgba(255,255,255,0.45);
          border: 1px solid rgba(255,255,255,0.14);
          padding: 0.4rem 0.85rem;
          transition: color 0.22s, border-color 0.22s;
        }
        .gal-btn--mobile:hover { color: #fff; border-color: rgba(255,255,255,0.45); }
        .gal-btn--mobile.is-added { color: rgba(255,255,255,0.2); border-color: rgba(255,255,255,0.07); }

        .gal-btn--overlay {
          font-size: 7.5px;
          letter-spacing: 0.42em;
          text-transform: uppercase;
          font-weight: 700;
          background: #fff;
          color: #060606;
          border: none;
          cursor: pointer;
          padding: 0.85rem 1.6rem;
          min-height: 44px;
          display: inline-flex;
          align-items: center;
          transition: background 0.2s ease, transform 0.15s ease;
          outline-offset: 3px;
        }
        .gal-btn--overlay:hover   { background: rgba(255,255,255,0.88); }
        .gal-btn--overlay:active  { transform: scale(0.97); }
        .gal-btn--overlay:focus-visible { outline: 1px solid rgba(255,255,255,0.5); }
        .gal-btn--overlay.is-added {
          background: transparent;
          color: rgba(255,255,255,0.4);
          border: 1px solid rgba(255,255,255,0.16);
        }

        /* Footer */
        .gal-footer {
          max-width: 1300px;
          margin: 9rem auto 0;
          padding: 1.75rem 0 3rem;
          border-top: 1px solid rgba(255,255,255,0.05);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 2rem;
          font-size: 7.5px;
          letter-spacing: 0.32em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.1);
          font-weight: 600;
        }
        @media (max-width: 540px) {
          .gal-footer { flex-direction: column; align-items: flex-start; gap: 0.5rem; }
        }

        /* Reduced motion */
        @media (prefers-reduced-motion: reduce) {
          .gal-card__img   { transition: opacity 0.3s ease; }
          .gal-bar__fill   { animation: none; opacity: 0.3; }
          .gal-card__shimmer { animation: none; }
        }
      `}</style>
    </main>
  );
};

/* ─────────────────────────────────────────
   PHOTO CARD
───────────────────────────────────────── */
const PhotoCard = memo(({ photo, index, onSelect, dispatch }: any) => {
  const [isReady, setIsReady] = useState(false);
  const { items: cartItems } = useAppSelector((s: any) => s.cart);
  const isAdded = cartItems.some((item: any) => item.id === String(photo.id));

  const handleAcquire = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!isAdded) {
        dispatch(addToCart({
          id: String(photo.id),
          title: photo.title,
          price: 45000,
          src: photo.url,
          category: photo.category,
        }));
      }
    },
    [dispatch, isAdded, photo]
  );

  return (
    <motion.article variants={itemVariants} className="gal-card" aria-label={`Photo: ${photo.title}`}>

      <div
        className="gal-card__img-wrap"
        onClick={onSelect}
        role="button"
        tabIndex={0}
        aria-label={`Open ${photo.title}`}
        onKeyDown={(e) => e.key === "Enter" && onSelect()}
      >
        <Image
          src={photo.url}
          alt={photo.title}
          fill
          sizes="(max-width: 767px) 100vw, (max-width: 1024px) 50vw, 58vw"
          unoptimized
          loading={index < 2 ? "eager" : "lazy"}
          priority={index < 2}
          placeholder="blur"
          blurDataURL={shimmerBlurData}
          onLoad={() => setIsReady(true)}
          className={`gal-card__img ${isReady ? "is-ready" : "is-loading"}`}
        />

        {!isReady && <div className="gal-card__shimmer" aria-hidden="true" />}
        <span className="gal-card__idx" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        <div className="gal-card__wm" aria-hidden="true">© Isoi Luseka</div>

        {/* Desktop hover overlay */}
        <div className="gal-card__overlay hidden md:flex" aria-hidden="true">
          <button
            onClick={handleAcquire}
            className={`gal-btn--overlay ${isAdded ? "is-added" : ""}`}
          >
            {isAdded ? "In Collection" : "Acquire Print"}
          </button>
        </div>
      </div>

      <div className="gal-card__meta">
        <div className="gal-card__row">
          <h3 className="gal-card__title">{photo.title}</h3>
          <span className="gal-card__id" aria-hidden="true">#{String(photo.id).padStart(3, "0")}</span>
        </div>

        {photo.description && <p className="gal-card__desc">{photo.description}</p>}

        <div className="gal-card__actions">
          <span className="gal-card__edition">Limited Edition Print</span>
          <div style={{ display: "flex", alignItems: "center", gap: "0.875rem" }}>
            <button
              onClick={handleAcquire}
              className={`gal-btn gal-btn--mobile md:hidden ${isAdded ? "is-added" : ""}`}
              aria-label={isAdded ? "In collection" : `Acquire ${photo.title}`}
            >
              {isAdded ? "Added" : "Acquire"}
            </button>
            <button
              onClick={onSelect}
              className="gal-btn gal-btn--view"
              aria-label={`View ${photo.title}`}
            >
              View →
            </button>
          </div>
        </div>
      </div>
    </motion.article>
  );
});

PhotoCard.displayName = "PhotoCard";

/* ─────────────────────────────────────────
   PAGE EXPORT
───────────────────────────────────────── */
const GalleryPage = () => (
  <>
    <Navbar />
    <Suspense fallback={<div style={{ background: "#060606", minHeight: "100svh" }} />}>
      <GalleryContent />
    </Suspense>
  </>
);

export default GalleryPage;