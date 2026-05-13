"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { getImageUrl, fetchPhotos } from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";

const FineArtPrints: React.FC = () => {
  const defaultImages = [
    "iso-0385-1776791695.jpg",
    "0r6a4960-1776787210.jpg",
    "iso-0070-1776790914.jpg",
  ];
  const [currentImage, setCurrentImage] = useState(0);
  const [images, setImages] = useState<string[]>(defaultImages);

  const pickRandomImages = (items: string[], count: number) => {
    const shuffled = [...items];
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled.slice(0, count);
  };

  useEffect(() => {
    let active = true;
    const fetchRandomImages = async () => {
      try {
        const data = await fetchPhotos();
        if (!active || !Array.isArray(data) || data.length === 0) return;
        const imageUrls = data
          .filter((photo: any) => {
            const category = photo.category?.toString().trim();
            const filename = (photo.image_url || photo.url || "").toString().toLowerCase();
            const title = photo.title?.toString().toLowerCase() || "";
            return Boolean(category) && !title.includes("journey") && !filename.includes("thejourney");
          })
          .map((photo: any) => photo.image_url || photo.url || "")
          .filter((src: string) => typeof src === "string" && src.trim().length > 0);

        if (imageUrls.length > 0) {
          const maxCount = Math.min(5, imageUrls.length);
          const minCount = Math.min(3, maxCount);
          const pickCount = minCount === maxCount
            ? maxCount
            : Math.floor(Math.random() * (maxCount - minCount + 1)) + minCount;
          setImages(pickRandomImages(imageUrls, pickCount));
          setCurrentImage(0);
        }
      } catch (error) {
        console.error("FineArtPrints fetch error:", error);
      }
    };
    fetchRandomImages();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % images.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <section className="fap-section">

      {/* ── FRAME (dominant, left/top) ── */}
      <div className="fap-frame-col group/frame">
        <div className="fap-glow" aria-hidden="true" />

        <div className="fap-matte">
          {/* image */}
          <div className="fap-img-area">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentImage}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.8, ease: "easeInOut" }}
                style={{ position: "absolute", inset: 0 }}
              >
                <Image
                  src={getImageUrl(images[currentImage])}
                  alt="Fine Art Print"
                  fill
                  unoptimized
                  priority
                  sizes="(max-width: 1024px) 95vw, 65vw"
                  className="fap-img"
                  onContextMenu={(e) => e.preventDefault()}
                  onDragStart={(e) => e.preventDefault()}
                />
                <div className="fap-vignette" aria-hidden="true" />
              </motion.div>
            </AnimatePresence>
          </div>

          {/* mat label — inside white matte below image */}
          <div className="fap-mat-row" aria-hidden="true">
            <div>
              <p className="fap-mat-edition">Edition No. 0{currentImage + 1} / 25</p>
              <p className="fap-mat-series">Mount Kilimanjaro Series</p>
            </div>
            <p className="fap-mat-sig">I. Luseka</p>
          </div>
        </div>

        {/* dot nav */}
        <div className="fap-dots">
          {images.map((_, i) => (
            <button
              key={i}
              aria-label={`View print ${i + 1}`}
              onClick={() => setCurrentImage(i)}
              className={`fap-dot ${i === currentImage ? "is-active" : ""}`}
            />
          ))}
        </div>
      </div>

      {/* ── COPY (secondary, right/bottom) ── */}
      <div className="fap-copy-col">
        <div className="fap-eyebrow">
          <span className="fap-eyebrow__line" aria-hidden="true" />
          <span className="fap-eyebrow__text">Limited Acquisition</span>
        </div>

        <h2 className="fap-headline">
          Fine Art<br /><em>Prints</em>
        </h2>

        <div className="fap-rule" aria-hidden="true" />

        <p className="fap-lead">
          Each photograph is available as a carefully produced fine art print.
        </p>
        <p className="fap-body">
          Printed on museum-quality paper and available in limited editions,
          these pieces are created for collectors who wish to bring a piece
          of the wild into their space.
        </p>
      </div>

      {/* ════ STYLES ════ */}
      <style jsx>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Syne:wght@700&display=swap');

        /* section shell */
        .fap-section {
          background: #111111;
          padding: 6rem 2rem 7rem;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 4rem;
          color: #F9F8F3;
        }
        @media (min-width: 768px) { .fap-section { padding: 8rem 4rem 9rem; } }
        @media (min-width: 1024px) {
          .fap-section {
            flex-direction: row;
            align-items: flex-start;
            gap: 6rem;
            padding: 9rem 6rem 10rem;
          }
        }
        @media (min-width: 1280px) { .fap-section { padding: 11rem 9rem 12rem; gap: 8rem; } }

        /* ── Frame col ── */
        .fap-frame-col {
          position: relative;
          width: 100%;
          flex-shrink: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.75rem;
        }
        @media (min-width: 1024px) { .fap-frame-col { width: 60%; } }

        /* ambient glow behind frame */
        .fap-glow {
          position: absolute;
          inset: -80px;
          background: radial-gradient(ellipse at 50% 50%, rgba(255,255,255,0.035) 0%, transparent 68%);
          pointer-events: none;
          z-index: 0;
        }

        /* white matte */
        .fap-matte {
          position: relative;
          z-index: 1;
          width: 100%;
          background: #ede9df;
          padding: 1.75rem 1.75rem 0;
          box-shadow:
            0 2px 0 rgba(255,255,255,0.05) inset,
            0 0 0 1px rgba(255,255,255,0.03),
            0 40px 80px -10px rgba(0,0,0,0.65),
            0 80px 160px -30px rgba(0,0,0,0.5);
          transition: transform 1.2s cubic-bezier(0.16,1,0.3,1),
                      box-shadow 1.2s ease;
        }
        @media (min-width: 640px) { .fap-matte { padding: 2.25rem 2.25rem 0; } }

        .fap-frame-col:hover .fap-matte {
          transform: rotate(-0.7deg) translateY(-8px);
          box-shadow:
            0 2px 0 rgba(255,255,255,0.06) inset,
            0 0 0 1px rgba(255,255,255,0.04),
            0 70px 140px -10px rgba(0,0,0,0.8),
            0 120px 220px -40px rgba(0,0,0,0.6);
        }

        /* image zone */
        .fap-img-area {
          position: relative;
          aspect-ratio: 3 / 2;
          overflow: hidden;
          background: #1e1e1c;
        }

        .fap-img {
          object-fit: cover;
          user-select: none;
          pointer-events: none;
          filter: saturate(0.82) brightness(0.93);
          transition: transform 5s cubic-bezier(0.16,1,0.3,1),
                      filter 2s ease;
        }
        .fap-frame-col:hover .fap-img {
          transform: scale(1.05);
          filter: saturate(1) brightness(1);
        }

        /* inner image shadow */
        .fap-vignette {
          position: absolute;
          inset: 0;
          box-shadow: inset 0 0 60px rgba(0,0,0,0.25);
          pointer-events: none;
          z-index: 2;
        }

        /* mat caption row */
        .fap-mat-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          padding: 1.1rem 0.4rem 1.5rem;
          user-select: none;
        }
        @media (min-width: 640px) { .fap-mat-row { padding: 1.35rem 0.6rem 2rem; } }

        .fap-mat-edition {
          font-family: 'Syne', sans-serif;
          font-size: 6.5px;
          letter-spacing: 0.44em;
          text-transform: uppercase;
          font-weight: 700;
          color: rgba(0,0,0,0.2);
          margin-bottom: 0.35rem;
        }
        .fap-mat-series {
          font-family: 'Cormorant Garamond', serif;
          font-size: 10.5px;
          font-style: italic;
          color: rgba(0,0,0,0.26);
          font-weight: 300;
        }
        .fap-mat-sig {
          font-family: 'Cormorant Garamond', serif;
          font-size: 16px;
          font-style: italic;
          color: rgba(0,0,0,0.26);
          font-weight: 300;
        }

        /* dot nav */
        .fap-dots {
          display: flex;
          gap: 0.55rem;
          align-items: center;
          z-index: 1;
        }
        .fap-dot {
          height: 1px;
          width: 20px;
          padding: 7px 0;
          background-clip: content-box;
          background: rgba(249,248,243,0.14);
          border: none;
          cursor: pointer;
          transition: width 0.35s ease, background 0.35s ease;
        }
        .fap-dot.is-active {
          width: 42px;
          background: rgba(249,248,243,0.55);
          background-clip: content-box;
        }
        .fap-dot:focus-visible { outline: 1px solid rgba(249,248,243,0.3); outline-offset: 3px; }

        /* ── Copy col ── */
        .fap-copy-col {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 1.75rem;
        }
        @media (min-width: 1024px) {
          .fap-copy-col {
            width: 40%;
            flex-shrink: 0;
            padding-top: 2rem;
          }
        }

        .fap-eyebrow {
          display: flex;
          align-items: center;
          gap: 1rem;
        }
        .fap-eyebrow__line {
          display: block;
          height: 1px;
          width: 2rem;
          flex-shrink: 0;
          background: rgba(249,248,243,0.14);
        }
        .fap-eyebrow__text {
          font-family: 'Syne', sans-serif;
          font-size: 7.5px;
          letter-spacing: 0.52em;
          text-transform: uppercase;
          color: rgba(249,248,243,0.28);
          font-weight: 700;
        }

        .fap-headline {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(3.2rem, 6vw, 5.5rem);
          font-weight: 300;
          letter-spacing: -0.035em;
          line-height: 0.9;
          color: #F9F8F3;
          margin: 0;
        }
        .fap-headline em {
          font-style: italic;
          color: rgba(249,248,243,0.4);
        }

        .fap-rule {
          height: 1px;
          width: 3rem;
          background: rgba(249,248,243,0.08);
        }

        .fap-lead {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(1.05rem, 2vw, 1.3rem);
          font-style: italic;
          font-weight: 300;
          line-height: 1.75;
          color: rgba(249,248,243,0.65);
          letter-spacing: -0.01em;
        }
        .fap-body {
          font-size: 13.5px;
          line-height: 2.15;
          color: rgba(249,248,243,0.35);
          font-weight: 400;
          letter-spacing: 0.01em;
        }

        @media (prefers-reduced-motion: reduce) {
          .fap-matte, .fap-img { transition: opacity 0.3s ease; }
        }
      `}</style>
    </section>
  );
};

export default FineArtPrints;