"use client";

import React, {
  useState, useEffect, useMemo, useRef,
  Suspense, memo, useCallback,
} from "react";
import SmartImage from "@/components/SmartImage";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import PhotoDetailOverlay from "@/components/PhotoDetailOverlay";
import { fetchPhotos, getImageUrl } from "@/services/api";

interface GalleryPhoto {
  id: string | number;
  url: string;
  src?: string;
  image_url?: string;
  title: string;
  category: string;
  description?: string;
  price?: string | number;
  amount?: string | number;
  currency?: string;
  canvas_price?: string | number;
  frame_price?: string | number;
  is_for_sale?: boolean | number;
  quantity_available?: number;
}

/* ─── blur placeholder ─────────────────────────── */
const shimmerBlurData =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";

/* ─── framer variants ───────────────────────────── */
const gridVariants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 40 },
  show:   { opacity: 1, y: 0, transition: { duration: 1.0, ease: [0.16, 1, 0.3, 1] as const } },
};

/* ─── Custom cursor ─────────────────────────────── */
const MagneticCursor = () => {
  const cursorX  = useMotionValue(-100);
  const cursorY  = useMotionValue(-100);
  const springX  = useSpring(cursorX,  { damping: 20, stiffness: 300 });
  const springY  = useSpring(cursorY,  { damping: 20, stiffness: 300 });
  const [isOver, setIsOver] = useState(false);

  useEffect(() => {
    const move = (e: MouseEvent) => { cursorX.set(e.clientX); cursorY.set(e.clientY); };
    const over = (e: MouseEvent) => {
      const el = e.target as HTMLElement;
      setIsOver(!!(el.closest("button") || el.closest("[role=button]") || el.closest(".gal-card__img-wrap")));
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseover", over);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseover", over);
    };
  }, [cursorX, cursorY]);

  return (
    <motion.div
      className="gal-cursor"
      style={{ x: springX, y: springY }}
      animate={{ scale: isOver ? 2.4 : 1, opacity: isOver ? 0.5 : 0.7 }}
      transition={{ duration: 0.2 }}
    />
  );
};

/* ─────────────────────────────────────────────────
   GALLERY CONTENT
───────────────────────────────────────────────── */
const GalleryContent = () => {
  const searchParams   = useSearchParams();
  const categoryQuery  = searchParams.get("category");

  const [photos, setPhotos]               = useState<GalleryPhoto[]>([]);
  const [filter, setFilter]               = useState<string>("");
  const [search, setSearch]               = useState<string>("");
  const [loading, setLoading]             = useState(true);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef                         = useRef<HTMLInputElement>(null);

  /* prevent right-click on images */
  useEffect(() => {
    const prevent = (e: MouseEvent) => e.preventDefault();
    document.addEventListener("contextmenu", prevent);
    return () => document.removeEventListener("contextmenu", prevent);
  }, []);

  /* keyboard shortcut: press / to focus search */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "/" && document.activeElement?.tagName !== "INPUT") {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* fetch */
  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const data = await fetchPhotos() as GalleryPhoto[];
        const valid = data
          .filter((p) => p.category)
          .map((p) => ({
            ...p,
            url: p.url || p.src || getImageUrl(p.image_url || ""),
            category: p.category.trim().toLowerCase(),
          }))
          .filter((p) => Boolean(p.url?.trim()));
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

  const categories = useMemo(
    () => Array.from(new Set(photos.map((p) => p.category))).filter(Boolean),
    [photos],
  );

  const activePhotos = useMemo(() => {
    let pool = photos.filter((p) => p.category === filter);
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      pool = pool.filter(
        (p) => p.title?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q),
      );
    }
    return pool;
  }, [photos, filter, search]);

  const clearSearch = () => { setSearch(""); searchRef.current?.focus(); };

  return (
    <main className="gal-root" aria-label="Photography gallery">

      {/* custom cursor (hidden on touch devices via CSS) */}
      <MagneticCursor />

      {/* ── LEFT RAIL (desktop only) ─────────────────── */}
      <aside className="gal-rail" aria-hidden="true">
        <span className="gal-rail__text">ISOI LUSEKA — PORTFOLIO</span>
        <div className="gal-rail__line" />
        <span className="gal-rail__text gal-rail__text--dim">NAIROBI · KENYA</span>
      </aside>

      {/* ── MAIN COLUMN ─────────────────────────────── */}
      <div className="gal-col">

        {/* ── HEADER ──────────────────────────────── */}
        <header className="gal-header">

          {/* top meta row */}
          <div className="gal-meta-row">
            <span className="gal-meta-label">Selected Works</span>
            <span className="gal-meta-label">{new Date().getFullYear()}</span>
          </div>

          {/* category nav */}
          <nav className="gal-nav" aria-label="Filter by category">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => { setFilter(cat); setSearch(""); }}
                aria-pressed={filter === cat}
                className={`gal-nav__btn ${filter === cat ? "is-active" : ""}`}
              >
                {cat}
                {filter === cat && (
                  <motion.span
                    layoutId="tab-line"
                    className="gal-nav__indicator"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </nav>

          {/* headline row */}
          <div className="gal-title-row">
            <AnimatePresence mode="wait">
              <motion.h1
                key={filter}
                initial={{ clipPath: "inset(100% 0 0 0)", y: 20 }}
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
                key={`count-${filter}-${search}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="gal-count"
              >
                {String(activePhotos.length).padStart(2, "0")}
              </motion.span>
            </AnimatePresence>
          </div>

          {/* ── SEARCH BAR ─────────────────────────── */}
          <div className={`gal-search-wrap ${searchFocused ? "is-focused" : ""}`}>
            <svg className="gal-search-icon" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <circle cx="8.5" cy="8.5" r="5.75" stroke="currentColor" strokeWidth="1.5"/>
              <path d="M13.5 13.5L17 17" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            <input
              ref={searchRef}
              className="gal-search-input"
              type="search"
              placeholder={`Search ${filter}…`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              aria-label="Search photos"
              autoComplete="off"
              spellCheck={false}
            />
            <AnimatePresence>
              {search ? (
                <motion.button
                  initial={{ opacity: 0, scale: 0.7 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.7 }}
                  transition={{ duration: 0.15 }}
                  className="gal-search-clear"
                  onClick={clearSearch}
                  aria-label="Clear search"
                >
                  ×
                </motion.button>
              ) : (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="gal-search-kbd"
                  aria-hidden="true"
                >
                  /
                </motion.span>
              )}
            </AnimatePresence>
          </div>

          <div className="gal-rule" aria-hidden="true" />
        </header>

        {/* ── GRID / STATES ────────────────────────── */}
        {loading ? (
          <div className="gal-loading" role="status" aria-label="Loading photos">
            <div className="gal-bar"><div className="gal-bar__fill" /></div>
            <span className="gal-loading__label">Curating collection…</span>
          </div>
        ) : activePhotos.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="gal-empty"
            role="status"
          >
            <span className="gal-empty__icon">∅</span>
            <p className="gal-empty__msg">No works match <em>{search}</em></p>
            <button className="gal-empty__clear" onClick={clearSearch}>Clear search</button>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={`${filter}-${search}`}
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
                />
              ))}
            </motion.div>
          </AnimatePresence>
        )}

        {/* ── FOOTER ──────────────────────────────── */}
        <footer className="gal-footer" aria-hidden="true">
          <span>© {new Date().getFullYear()} Isoi Luseka Photography</span>
          <span className="gal-footer__center">All Rights Reserved</span>
          <span>Reproduction Prohibited</span>
        </footer>
      </div>

      {/* OVERLAY */}
      <AnimatePresence>
        {selectedPhoto && (
          <PhotoDetailOverlay photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />
        )}
      </AnimatePresence>

      {/* ═══════════════ STYLES ═══════════════════ */}
      <style jsx global>{`
        /* ─── Reset / base ────────────────────── */
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Syne:wght@400;600;700&display=swap');

        body { overscroll-behavior: none; }

        /* ─── Theme tokens ────────────────────── */
        .gal-root {
          --gal-ink: 255,255,255;
          --gal-bg: #050505;
          --gal-surface: #0c0c0c;
        }
        [data-theme="light"] .gal-root {
          --gal-ink: 26,26,26;
          --gal-bg: #F9F8F3;
          --gal-surface: #EFECE6;
        }
        /* faint ink levels tuned for dark read too weak on cream; lift them */
        [data-theme="light"] .gal-root .gal-card__desc   { color: rgba(26,26,26,0.55); }
        [data-theme="light"] .gal-root .gal-card:not(:hover) .gal-card__title { color: rgba(26,26,26,0.85); }
        [data-theme="light"] .gal-root .gal-nav__btn:not(.is-active):not(:hover) { color: rgba(26,26,26,0.35); }
        [data-theme="light"] .gal-root .gal-meta-label,
        [data-theme="light"] .gal-root .gal-btn--view:not(:hover),
        [data-theme="light"] .gal-root .gal-btn--mobile:not(:hover) { color: rgba(26,26,26,0.45); }
        [data-theme="light"] .gal-root .gal-card:not(:hover) .gal-card__img { filter: saturate(0.85) brightness(1); }

        .gal-root img  { -webkit-user-drag: none; user-drag: none; }
        .gal-root *    { box-sizing: border-box; }
        .gal-root ::selection { background: rgba(var(--gal-ink),0.12); }

        /* cursor: none only within the gallery, not the navbar */
        .gal-root { cursor: none; }
        @media (pointer: coarse) { .gal-root { cursor: auto; } }

        /* ─── Custom cursor ───────────────────── */
        .gal-cursor {
          position: fixed;
          top: -6px; left: -6px;
          width: 12px; height: 12px;
          border-radius: 50%;
          background: #fff;
          pointer-events: none;
          z-index: 9999;
          mix-blend-mode: difference;
        }
        @media (pointer: coarse) { .gal-cursor { display: none; } }

        /* ─── Shell ───────────────────────────── */
        .gal-root {
          display: flex;
          min-height: 100svh;
          background: var(--gal-bg);
          color: rgb(var(--gal-ink));
          transition: background-color 0.4s ease, color 0.4s ease;
          user-select: none;
          font-family: 'Syne', sans-serif;
        }

        /* ─── Left rail ───────────────────────── */
        .gal-rail {
          display: none;
        }
        @media (min-width: 1024px) {
          .gal-rail {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: space-between;
            width: 52px;
            flex-shrink: 0;
            padding: 9.5rem 0 3rem;
            border-right: 1px solid rgba(var(--gal-ink),0.04);
            position: sticky;
            top: 0;
            height: 100vh;
          }
        }
        .gal-rail__text {
          writing-mode: vertical-rl;
          transform: rotate(180deg);
          font-family: 'Syne', sans-serif;
          font-size: 7px;
          letter-spacing: 0.55em;
          text-transform: uppercase;
          color: rgba(var(--gal-ink),0.18);
          font-weight: 700;
          white-space: nowrap;
        }
        .gal-rail__text--dim { color: rgba(var(--gal-ink),0.05); }
        .gal-rail__line {
          flex: 1;
          width: 1px;
          background: rgba(var(--gal-ink),0.04);
          margin: 1.5rem 0;
        }

        /* ─── Main col ────────────────────────── */
        .gal-col {
          flex: 1;
          min-width: 0;
          padding: 7rem 1.5rem 0;
        }
        @media (min-width: 640px)  { .gal-col { padding: 8rem 3rem 0; } }
        @media (min-width: 1024px) { .gal-col { padding: 9.5rem 4.5rem 0; } }
        @media (min-width: 1280px) { .gal-col { padding: 9.5rem 6rem 0; } }

        /* ─── Header ──────────────────────────── */
        .gal-header {
          max-width: 1320px;
          margin: 0 auto 5rem;
        }
        @media (min-width: 768px) { .gal-header { margin-bottom: 7rem; } }

        /* meta row */
        .gal-meta-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 2.5rem;
        }
        .gal-meta-label {
          font-family: 'Syne', sans-serif;
          font-size: 7.5px;
          letter-spacing: 0.5em;
          text-transform: uppercase;
          color: rgba(var(--gal-ink),0.15);
          font-weight: 700;
        }

        /* Nav */
        .gal-nav {
          display: flex;
          gap: 2rem;
          overflow-x: auto;
          scrollbar-width: none;
          margin-bottom: 2.5rem;
          padding-bottom: 0.25rem;
        }
        @media (min-width: 640px) { .gal-nav { gap: 3rem; } }
        .gal-nav::-webkit-scrollbar { display: none; }

        .gal-nav__btn {
          position: relative;
          font-family: 'Syne', sans-serif;
          font-size: 8px;
          letter-spacing: 0.48em;
          text-transform: uppercase;
          font-weight: 700;
          color: rgba(var(--gal-ink),0.18);
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.25rem 0 0.75rem;
          white-space: nowrap;
          transition: color 0.25s ease;
          outline-offset: 4px;
        }
        .gal-nav__btn:focus-visible { outline: 1px solid rgba(var(--gal-ink),0.25); }
        .gal-nav__btn:hover,
        .gal-nav__btn.is-active { color: rgb(var(--gal-ink)); }
        .gal-nav__indicator {
          position: absolute;
          bottom: 0; left: 0; right: 0;
          height: 1px;
          background: rgb(var(--gal-ink));
          display: block;
        }

        /* Title row */
        .gal-title-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 1rem;
          overflow: hidden;
          margin-bottom: 2rem;
        }
        .gal-title {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: clamp(4rem, 10vw, 9.5rem);
          font-style: italic;
          font-weight: 300;
          letter-spacing: -0.04em;
          line-height: 0.88;
          text-transform: capitalize;
          color: rgb(var(--gal-ink));
        }
        .gal-count {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(2.5rem, 6vw, 5.5rem);
          font-weight: 300;
          color: rgba(var(--gal-ink),0.05);
          letter-spacing: -0.05em;
          line-height: 1;
          flex-shrink: 0;
          padding-bottom: 0.06em;
        }

        /* ─── Search bar ──────────────────────── */
        .gal-search-wrap {
          position: relative;
          display: flex;
          align-items: center;
          gap: 0;
          border: 1px solid rgba(var(--gal-ink),0.07);
          background: rgba(var(--gal-ink),0.02);
          padding: 0 1.1rem;
          margin-bottom: 2rem;
          transition: border-color 0.25s ease, background 0.25s ease;
          max-width: 600px;
        }
        .gal-search-wrap.is-focused {
          border-color: rgba(var(--gal-ink),0.2);
          background: rgba(var(--gal-ink),0.035);
        }
        .gal-search-icon {
          width: 14px;
          height: 14px;
          color: rgba(var(--gal-ink),0.25);
          flex-shrink: 0;
          transition: color 0.25s;
        }
        .gal-search-wrap.is-focused .gal-search-icon { color: rgba(var(--gal-ink),0.5); }

        .gal-search-input {
          flex: 1;
          background: none;
          border: none;
          outline: none;
          color: rgba(var(--gal-ink),0.85);
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          letter-spacing: 0.1em;
          padding: 0.9rem 0.75rem;
          appearance: none;
          -webkit-appearance: none;
          caret-color: rgba(var(--gal-ink),0.6);
        }
        .gal-search-input::placeholder { color: rgba(var(--gal-ink),0.15); }
        .gal-search-input::-webkit-search-cancel-button { display: none; }

        .gal-search-kbd {
          font-family: 'Syne', sans-serif;
          font-size: 11px;
          font-weight: 600;
          color: rgba(var(--gal-ink),0.1);
          border: 1px solid rgba(var(--gal-ink),0.1);
          padding: 1px 5px;
          line-height: 1.5;
          flex-shrink: 0;
        }
        .gal-search-clear {
          font-size: 18px;
          color: rgba(var(--gal-ink),0.3);
          background: none;
          border: none;
          cursor: pointer;
          flex-shrink: 0;
          line-height: 1;
          padding: 0 2px;
          transition: color 0.2s;
        }
        .gal-search-clear:hover { color: rgba(var(--gal-ink),0.7); }

        /* rule */
        .gal-rule {
          height: 1px;
          background: linear-gradient(to right, rgba(var(--gal-ink),0.08) 0%, transparent 70%);
        }

        /* ─── Loading ─────────────────────────── */
        .gal-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1.5rem;
          height: 50vh;
        }
        .gal-bar {
          width: 80px;
          height: 1px;
          background: rgba(var(--gal-ink),0.06);
          overflow: hidden;
        }
        .gal-bar__fill {
          height: 100%;
          background: rgba(var(--gal-ink),0.35);
          animation: barSlide 1.6s cubic-bezier(0.4,0,0.6,1) infinite;
        }
        .gal-loading__label {
          font-family: 'Syne', sans-serif;
          font-size: 7.5px;
          letter-spacing: 0.45em;
          text-transform: uppercase;
          color: rgba(var(--gal-ink),0.1);
          font-weight: 700;
        }
        @keyframes barSlide {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }

        /* ─── Empty state ─────────────────────── */
        .gal-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          min-height: 40vh;
          text-align: center;
        }
        .gal-empty__icon {
          font-family: 'Cormorant Garamond', serif;
          font-size: 5rem;
          color: rgba(var(--gal-ink),0.04);
          line-height: 1;
        }
        .gal-empty__msg {
          font-family: 'Syne', sans-serif;
          font-size: 10px;
          letter-spacing: 0.35em;
          text-transform: uppercase;
          color: rgba(var(--gal-ink),0.2);
          font-weight: 600;
        }
        .gal-empty__msg em { font-style: italic; color: rgba(var(--gal-ink),0.35); }
        .gal-empty__clear {
          font-family: 'Syne', sans-serif;
          font-size: 8px;
          letter-spacing: 0.4em;
          text-transform: uppercase;
          font-weight: 700;
          color: rgba(var(--gal-ink),0.3);
          background: none;
          border-bottom: 1px solid rgba(var(--gal-ink),0.12);
          padding-bottom: 2px;
          cursor: pointer;
          transition: color 0.2s, border-color 0.2s;
        }
        .gal-empty__clear:hover { color: rgba(var(--gal-ink),0.7); border-color: rgba(var(--gal-ink),0.4); }

        /* ─── Grid: uniform 2-col ─────────────── */
        .gal-grid {
          max-width: 1320px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1fr;
          gap: 3rem;
        }
        @media (min-width: 640px) {
          .gal-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 2rem;
          }
        }
        @media (min-width: 1280px) {
          .gal-grid {
            gap: 2.5rem;
          }
        }

        /* ─── Card layout (portrait/landscape) ───────────────────────── */
        .gal-card {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          overflow: hidden;
          min-width: 0;
        }

        /* Landscape: keep tall wide image, put meta/description at bottom */
        .gal-card.is-landscape {
          display: flex;
          flex-direction: column;
        }

        @media (min-width: 640px) {
          .gal-card.is-landscape {
            grid-column: 1 / -1;
          }
        }

        .gal-card__img-wrap {
          position: relative;
          overflow: hidden;
          background: var(--gal-surface);
          cursor: none;
          min-height: 340px;
        }
        @media (pointer: coarse) { .gal-card__img-wrap { cursor: pointer; } }

        /* ─── Aspect ratios — flexible for full image display ─────────── */
        .gal-card__img-wrap            { aspect-ratio: auto; }
        .gal-card.is-landscape .gal-card__img-wrap { aspect-ratio: auto; }

        /* inset border on hover */
        .gal-card__img-wrap::after {
          content: '';
          position: absolute;
          inset: 0;
          box-shadow: inset 0 0 0 1px rgba(var(--gal-ink),0);
          z-index: 4;
          pointer-events: none;
          transition: box-shadow 0.5s ease;
        }
        .gal-card:hover .gal-card__img-wrap::after {
          box-shadow: inset 0 0 0 1px rgba(var(--gal-ink),0.12);
        }

        /* image — contain to show full image */
        .gal-card__img {
          object-fit: contain;
          transition: transform 2.4s cubic-bezier(0.16, 1, 0.3, 1), filter 0.9s ease, opacity 0.6s ease;
          filter: saturate(0.6) brightness(0.88);
          will-change: transform;
        }
        .gal-card:hover .gal-card__img {
          transform: scale(1.06);
          filter: saturate(1.0) brightness(0.95);
        }
        .gal-card__img.is-loading { opacity: 0; }
        .gal-card__img.is-ready   { opacity: 1; }

        /* shimmer while loading */
        .gal-card__shimmer {
          position: absolute; inset: 0; z-index: 1;
          background: linear-gradient(90deg, transparent 0%, rgba(var(--gal-ink),0.025) 50%, transparent 100%);
          animation: shimmer 2s infinite;
        }
        @keyframes shimmer {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }

        /* ghost index */
        .gal-card__idx {
          position: absolute;
          top: 1.25rem; right: 1.4rem;
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(1.8rem, 4vw, 3.5rem);
          font-weight: 300;
          font-style: italic;
          color: rgba(var(--gal-ink),0.05);
          line-height: 1;
          pointer-events: none;
          z-index: 3;
          transition: color 0.4s ease;
        }
        .gal-card:hover .gal-card__idx { color: rgba(var(--gal-ink),0.12); }

        /* watermark */
        .gal-card__wm {
          position: absolute;
          bottom: 1rem; left: 1rem;
          font-family: 'Syne', sans-serif;
          font-size: 6.5px;
          letter-spacing: 0.5em;
          text-transform: uppercase;
          color: rgba(var(--gal-ink),0.06);
          pointer-events: none;
          z-index: 4;
          font-weight: 700;
        }

        /* hover overlay */
        .gal-card__overlay {
          position: absolute; inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0.05) 55%, transparent 72%);
          opacity: 0;
          z-index: 5;
          transition: opacity 0.45s ease;
          display: flex;
          align-items: flex-end;
          padding: 1.75rem;
          pointer-events: none;
        }
        .gal-card:hover .gal-card__overlay {
          opacity: 1;
          pointer-events: auto;
        }

        /* ─── Meta ────────────────────────────── */
        .gal-card__meta {
          padding: 1.5rem 0 0;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
          min-width: 0;
        }
        .gal-card__row {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 1rem;
          min-width: 0;
        }
        .gal-card__title {
          font-family: 'Cormorant Garamond', Georgia, serif;
          font-size: clamp(1.25rem, 2.5vw, 2rem);
          font-weight: 300;
          letter-spacing: -0.02em;
          line-height: 1.1;
          color: rgba(var(--gal-ink),0.78);
          transition: font-style 0.3s ease, color 0.3s ease;
          min-width: 0;
          overflow-wrap: anywhere;
        }
        .gal-card:hover .gal-card__title { font-style: italic; color: rgb(var(--gal-ink)); }
        .gal-card__id {
          font-family: 'Syne', sans-serif;
          font-size: 7px;
          color: rgba(var(--gal-ink),0.08);
          letter-spacing: 0.3em;
          font-weight: 700;
          flex-shrink: 0;
        }
        .gal-card__desc {
          font-family: 'Cormorant Garamond', serif;
          font-size: 13px;
          line-height: 1.9;
          color: rgba(var(--gal-ink),0.25);
          font-style: italic;
          font-weight: 300;
          border-left: 1px solid rgba(var(--gal-ink),0.06);
          padding-left: 0.875rem;
          min-width: 0;
          overflow-wrap: anywhere;
        }
        .gal-card__actions {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 0.85rem;
          border-top: 1px solid rgba(var(--gal-ink),0.04);
          margin-top: 0.1rem;
          min-width: 0;
          flex-wrap: wrap;
          gap: 0.75rem;
        }
        .gal-card__edition {
          font-family: 'Syne', sans-serif;
          font-size: 6.5px;
          letter-spacing: 0.4em;
          text-transform: uppercase;
          color: rgba(var(--gal-ink),0.08);
          font-weight: 700;
        }

        /* ─── Buttons ─────────────────────────── */
        .gal-btn {
          font-family: 'Syne', sans-serif;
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
        .gal-btn:focus-visible { outline: 1px solid rgba(var(--gal-ink),0.3); }

        .gal-btn--view {
          color: rgba(var(--gal-ink),0.25);
          border-bottom: 1px solid rgba(var(--gal-ink),0.08);
          padding-bottom: 1px;
        }
        .gal-btn--view:hover { color: rgba(var(--gal-ink),0.75); border-color: rgba(var(--gal-ink),0.35); }

        .gal-btn--mobile {
          color: rgba(var(--gal-ink),0.35);
          border: 1px solid rgba(var(--gal-ink),0.1);
          padding: 0.45rem 1rem;
          transition: color 0.22s, border-color 0.22s;
        }
        .gal-btn--mobile:hover { color: rgb(var(--gal-ink)); border-color: rgba(var(--gal-ink),0.4); }
        .gal-btn--mobile.is-added { color: rgba(var(--gal-ink),0.18); border-color: rgba(var(--gal-ink),0.05); }

        /* overlay CTA — full white pill */
        .gal-btn--overlay {
          font-family: 'Syne', sans-serif;
          font-size: 7.5px;
          letter-spacing: 0.44em;
          text-transform: uppercase;
          font-weight: 700;
          background: #fff;
          color: #060606;
          border: none;
          cursor: pointer;
          padding: 0.9rem 1.75rem;
          min-height: 44px;
          display: inline-flex;
          align-items: center;
          transition: background 0.2s ease, transform 0.15s ease;
          outline-offset: 3px;
        }
        .gal-btn--overlay:hover  { background: rgba(255,255,255,0.9); }
        .gal-btn--overlay:active { transform: scale(0.97); }
        .gal-btn--overlay:focus-visible { outline: 1px solid rgba(255,255,255,0.5); }
        .gal-btn--overlay.is-added {
          background: transparent;
          color: rgba(255,255,255,0.35);
          border: 1px solid rgba(255,255,255,0.14);
        }

        /* ─── Footer ──────────────────────────── */
        .gal-footer {
          max-width: 1320px;
          margin: 10rem auto 0;
          padding: 1.75rem 0 3rem;
          border-top: 1px solid rgba(var(--gal-ink),0.04);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 1.5rem;
          font-family: 'Syne', sans-serif;
          font-size: 7px;
          letter-spacing: 0.38em;
          text-transform: uppercase;
          color: rgba(var(--gal-ink),0.08);
          font-weight: 700;
        }
        .gal-footer__center { opacity: 0.5; }
        @media (max-width: 540px) {
          .gal-footer { flex-direction: column; align-items: flex-start; gap: 0.4rem; }
          .gal-footer__center { display: none; }
        }

        /* ─── Reduced motion ──────────────────── */
        @media (prefers-reduced-motion: reduce) {
          .gal-card__img   { transition: opacity 0.3s ease; }
          .gal-bar__fill   { animation: none; opacity: 0.3; }
          .gal-card__shimmer { animation: none; }
          .gal-cursor      { display: none; }
        }
      `}</style>
    </main>
  );
};

/* ─────────────────────────────────────────────────
   PHOTO CARD
───────────────────────────────────────────────── */
interface PhotoCardProps {
  photo: GalleryPhoto;
  index: number;
  onSelect: () => void;
}

const PhotoCard = memo(({ photo, index, onSelect }: PhotoCardProps) => {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);
  const [isLandscape, setIsLandscape] = useState(false);

  const cardLayoutClass = isLandscape
    ? "is-landscape"
    : "is-portrait";

  const handleAcquire = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      router.push(`/checkout?photo_id=${encodeURIComponent(String(photo.id))}`);
    },
    [photo.id, router],
  );

  return (
    <motion.article
      variants={itemVariants}
      className={`gal-card ${cardLayoutClass}`}
      aria-label={`Photo: ${photo.title}`}
    >
      <div
        className="gal-card__img-wrap"
        onClick={onSelect}
        role="button"
        tabIndex={0}
        aria-label={`Open ${photo.title}`}
        onKeyDown={(e) => e.key === "Enter" && onSelect()}
      >
        {photo.url?.trim() ? (
          <SmartImage
            src={photo.url}
            alt={photo.title}
            fill
            sizes="(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 660px"
            loading={index < 2 ? "eager" : "lazy"}
            priority={index < 2}
            placeholder="blur"
            blurDataURL={shimmerBlurData}
            onLoad={(event) => {
              setIsReady(true);
              setIsLandscape(
                event.currentTarget.naturalWidth > event.currentTarget.naturalHeight,
              );
            }}
            className={`gal-card__img ${isReady ? "is-ready" : "is-loading"}`}
          />
        ) : (
          <div className="gal-card__img is-loading" aria-hidden="true" />
        )}

        {!isReady && <div className="gal-card__shimmer" aria-hidden="true" />}
        <span className="gal-card__idx" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        <div className="gal-card__wm" aria-hidden="true">© Isoi Luseka</div>

        {/* desktop hover overlay */}
        <div className="gal-card__overlay hidden md:flex" aria-hidden="true">
          <button
            onClick={handleAcquire}
            className="gal-btn--overlay"
          >
            Acquire Print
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
              className="gal-btn gal-btn--mobile md:hidden"
              aria-label={`Checkout ${photo.title}`}
            >
              Acquire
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

/* ─────────────────────────────────────────────────
   PAGE EXPORT
───────────────────────────────────────────────── */
const GalleryPage = () => (
  <>
    <Suspense fallback={<div style={{ background: "var(--background)", minHeight: "100svh" }} />}>
      <GalleryContent />
    </Suspense>
  </>
);

export default GalleryPage;
