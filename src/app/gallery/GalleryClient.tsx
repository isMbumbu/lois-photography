"use client";

import React, {
  useState, useEffect, useMemo, useRef, useCallback,
  memo, type MouseEvent as ReactMouseEvent,
} from "react";
import SmartImage from "@/components/SmartImage";
import { motion, AnimatePresence, useMotionValue, useSpring } from "framer-motion";
import PhotoDetailOverlay, { GALLERY_GRID_SIZES } from "@/components/PhotoDetailOverlay";
import { fetchPhotos } from "@/services/api";
import { applyDiscount, usePromotion } from "@/lib/promotion";
import {
  displayTitle, formatMoney, isForSale, normalizePhotos, photoPath, priceRange, SITE_NAME,
  type Photo,
} from "@/lib/photos";

type GalleryPhoto = Photo;
const ALL = "";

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
const matchCategory = (photos: GalleryPhoto[], wanted?: string | null) => {
  const key = wanted?.trim().toLowerCase();
  return key && photos.some((p) => p.category === key) ? key : ALL;
};

interface GalleryClientProps {
  /** Rendered on the server so the photos are in the page for search engines */
  initialPhotos: GalleryPhoto[];
  initialCategory?: string | null;
}

const GalleryClient = ({ initialPhotos, initialCategory }: GalleryClientProps) => {
  const [photos, setPhotos]               = useState<GalleryPhoto[]>(initialPhotos);
  const [filter, setFilter]               = useState<string>(() => matchCategory(initialPhotos, initialCategory));
  const [search, setSearch]               = useState<string>("");
  const [loading, setLoading]             = useState(initialPhotos.length === 0);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  const [searchFocused, setSearchFocused] = useState(false);
  const searchRef                         = useRef<HTMLInputElement>(null);
  // URL the gallery was on when a photo was opened, so closing puts it back
  const openedFrom                        = useRef<string | null>(null);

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

  /* Only when the server couldn't reach the API: load the photos in the browser instead */
  useEffect(() => {
    if (initialPhotos.length) return;
    let active = true;
    fetchPhotos()
      .then((data) => {
        if (!active) return;
        const valid = normalizePhotos(data);
        setPhotos(valid);
        setFilter(matchCategory(valid, initialCategory));
      })
      .catch((e) => console.error("Gallery fetch error:", e))
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [initialPhotos, initialCategory]);

  /* Opening a photo gives it its own address (/photos/…), so it can be shared
     or reopened, and the phone's back button closes it. */
  const openPhoto = useCallback((photo: GalleryPhoto) => {
    openedFrom.current = window.location.pathname + window.location.search;
    window.history.pushState(null, "", photoPath(photo));
    document.title = `${displayTitle(photo.title)} | ${SITE_NAME}`;
    setSelectedPhoto(photo);
  }, []);

  const showPhoto = useCallback((photo: GalleryPhoto) => {
    window.history.replaceState(null, "", photoPath(photo));
    document.title = `${displayTitle(photo.title)} | ${SITE_NAME}`;
    setSelectedPhoto(photo);
  }, []);

  const closePhoto = useCallback(() => {
    if (openedFrom.current) window.history.back(); // popstate below closes it
    else setSelectedPhoto(null);
  }, []);

  useEffect(() => {
    const galleryTitle = document.title;
    const onPop = () => {
      if (!openedFrom.current) return;
      openedFrom.current = null;
      document.title = galleryTitle;
      setSelectedPhoto(null);
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(photos.map((p) => p.category))).filter(Boolean),
    [photos],
  );

  // Search always looks through every work, whatever collection is selected
  const query = search.trim().toLowerCase();
  const activePhotos = useMemo(() => {
    if (query) {
      return photos.filter((p) =>
        p.title?.toLowerCase().includes(query)
        || p.description?.toLowerCase().includes(query)
        || p.category.includes(query));
    }
    return filter === ALL ? photos : photos.filter((p) => p.category === filter);
  }, [photos, filter, query]);

  const heading = query ? "Search" : filter || "All works";

  const clearSearch = () => { setSearch(""); searchRef.current?.focus(); };

  return (
    <div className="gal-root">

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
            {[ALL, ...categories].map((cat) => (
              <button
                key={cat || "all"}
                onClick={() => { setFilter(cat); setSearch(""); }}
                aria-pressed={!query && filter === cat}
                className={`gal-nav__btn ${!query && filter === cat ? "is-active" : ""}`}
              >
                {cat || "All"}
                {!query && filter === cat && (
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
                key={heading}
                initial={{ clipPath: "inset(100% 0 0 0)", y: 20 }}
                animate={{ clipPath: "inset(0% 0 0 0)", y: 0 }}
                exit={{ clipPath: "inset(0 0 100% 0)", y: -16 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="gal-title"
                aria-live="polite"
              >
                {heading}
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
              placeholder="Search all works…"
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
            {query ? (
              <>
                <p className="gal-empty__msg">No works match <em>{search}</em></p>
                <button className="gal-empty__clear" onClick={clearSearch}>Clear search</button>
              </>
            ) : (
              <>
                <p className="gal-empty__msg">No works here yet</p>
                <button className="gal-empty__clear" onClick={() => setFilter(ALL)}>See all works</button>
              </>
            )}
          </motion.div>
        ) : (
          <div className="gal-grid">
            {activePhotos.map((photo, i) => (
              <PhotoCard
                key={photo.id}
                photo={photo}
                index={i}
                onSelect={openPhoto}
              />
            ))}
          </div>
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
          <PhotoDetailOverlay
            photo={selectedPhoto}
            photos={activePhotos}
            onNavigate={(next) => showPhoto(next as GalleryPhoto)}
            onClose={closePhoto}
          />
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

        /* ─── Grid: Instagram-style uniform tiles ─────────────── */
        .gal-grid {
          max-width: 1320px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.75rem 0.5rem;
        }
        @media (min-width: 768px) {
          .gal-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.75rem 1rem; }
        }

        .gal-tile { min-width: 0; }
        .gal-tile__btn {
          display: block;
          width: 100%;
          padding: 0;
          border: 0;
          background: none;
          color: inherit;
          text-align: left;
          text-decoration: none;
          cursor: pointer;
        }
        .gal-tile__btn:focus-visible { outline: 2px solid #c9a96e; outline-offset: 3px; }

        /* Fixed 4:5 frame: the layout never jumps while images load */
        .gal-tile__frame {
          position: relative;
          aspect-ratio: 4 / 5;
          overflow: hidden;
          border-radius: 4px;
          background: rgba(var(--gal-ink), 0.06);
        }
        .gal-tile__img {
          object-fit: cover;
          transition: opacity 0.35s ease, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .gal-tile__img.is-loading { opacity: 0; }
        .gal-tile__img.is-ready { opacity: 1; }
        @media (hover: hover) {
          .gal-tile__btn:hover .gal-tile__img { transform: scale(1.03); }
        }
        .gal-tile__shimmer {
          position: absolute; inset: 0;
          background: linear-gradient(90deg, transparent 0%, rgba(var(--gal-ink),0.05) 50%, transparent 100%);
          animation: shimmer 1.6s infinite;
        }
        @keyframes shimmer {
          0%   { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }

        .gal-tile__meta {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 0.75rem;
          padding-top: 0.6rem;
        }
        .gal-tile__title {
          font-size: 0.9rem;
          font-weight: 500;
          color: rgb(var(--gal-ink));
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }
        .gal-tile__price {
          flex-shrink: 0;
          font-size: 0.8rem;
          color: rgba(var(--gal-ink), 0.55);
          font-variant-numeric: tabular-nums;
        }
        .gal-tile__was { color: rgba(var(--gal-ink), 0.35); margin-right: 0.15rem; }
        @media (max-width: 767px) {
          .gal-tile__meta { flex-direction: column; gap: 0.1rem; padding-top: 0.45rem; }
          .gal-tile__title { font-size: 0.82rem; max-width: 100%; }
          .gal-tile__price { font-size: 0.74rem; }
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
          .gal-tile__img   { transition: none; }
          .gal-bar__fill   { animation: none; opacity: 0.3; }
          .gal-tile__shimmer { animation: none; }
          .gal-cursor      { display: none; }
        }
      `}</style>
    </div>
  );
};

/* ─────────────────────────────────────────────────
   PHOTO CARD
───────────────────────────────────────────────── */
interface PhotoCardProps {
  photo: GalleryPhoto;
  index: number;
  onSelect: (photo: GalleryPhoto) => void;
}

const PhotoCard = memo(({ photo, index, onSelect }: PhotoCardProps) => {
  const [isReady, setIsReady] = useState(false);
  const promo = usePromotion();
  const range = isForSale(photo) ? priceRange(photo) : null;
  const price = range ? formatMoney(applyDiscount(range.low, promo, range.currency), range.currency) : null;
  const wasPrice = range && promo ? formatMoney(range.low, range.currency) : null;

  // A real link (new tab, copy link, search engines), opened in place on a plain click
  const onClick = (event: ReactMouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    onSelect(photo);
  };

  return (
    <article className="gal-tile">
      <a href={photoPath(photo)} className="gal-tile__btn" onClick={onClick} aria-label={`View ${displayTitle(photo.title)}`}>
        <div className="gal-tile__frame">
          {photo.url?.trim() && (
            <SmartImage
              src={photo.url}
              alt={photo.title}
              fill
              sizes={GALLERY_GRID_SIZES}
              priority={index < 6}
              loading={index < 6 ? "eager" : "lazy"}
              draggable={false}
              onLoad={() => setIsReady(true)}
              className={`gal-tile__img ${isReady ? "is-ready" : "is-loading"}`}
            />
          )}
          {!isReady && <div className="gal-tile__shimmer" aria-hidden="true" />}
        </div>
        <div className="gal-tile__meta">
          <h3 className="gal-tile__title">{photo.title}</h3>
          {price && (
            <span className="gal-tile__price">
              from {wasPrice && <s className="gal-tile__was">{wasPrice}</s>} {price}
            </span>
          )}
        </div>
      </a>
    </article>
  );
});

PhotoCard.displayName = "PhotoCard";

export default GalleryClient;
