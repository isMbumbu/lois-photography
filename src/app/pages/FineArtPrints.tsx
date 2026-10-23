"use client";

import React, { useState, useEffect } from "react";
import SmartImage from "@/components/SmartImage";
import { getImageUrl, fetchPhotos } from "@/services/api";
import { motion, AnimatePresence } from "framer-motion";

const FineArtPrints: React.FC = () => {
  const [currentImage, setCurrentImage] = useState(0);
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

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
        if (!active || !Array.isArray(data) || data.length === 0) {
          setLoading(false);
          return;
        }

        const imageUrls = data
          .filter((photo: any) => {
            const filename = (photo.image_url || photo.url || "").toString().toLowerCase();
            return !filename.includes("journey");
          })
          .map((photo: any) => photo.image_url || photo.url || "")
          .filter(Boolean);

        if (imageUrls.length > 0) {
          setImages(pickRandomImages(imageUrls, 5));
          setCurrentImage(0);
        }
      } catch (error) {
        console.error("FineArtPrints fetch error:", error);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchRandomImages();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (images.length === 0) return;
    const interval = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % images.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <section className="fap-section">
      <div className="fap-frame-col">
        <div className="fap-glow" />

        <div className="fap-matte">
          <div className="fap-img-area">
            {loading ? (
              <div className="fap-skeleton">
                <div className="fap-skeleton__shimmer" />
                <div className="fap-skeleton__label">
                  <span className="fap-skeleton__dot" />
                  <span className="fap-skeleton__dot" />
                  <span className="fap-skeleton__dot" />
                  <span className="fap-skeleton__text">Sourcing photographs…</span>
                </div>
              </div>
            ) : (
              <AnimatePresence mode="popLayout">
                <motion.div
                  key={images[currentImage]}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                  className="fap-motion-container"
                >
                  <SmartImage
                    src={getImageUrl(images[currentImage])}
                    alt="Fine Art"
                    fill
                    sizes="(max-width: 767px) 100vw, 700px"
                    loading="eager"
                    className="fap-img"
                  />
                  <div className="fap-vignette" />
                </motion.div>
              </AnimatePresence>
            )}
          </div>

          <div className="fap-mat-row">
            <div>
              <p className="fap-mat-edition">
                {loading ? <span className="fap-mat-placeholder" /> : `Edition No. 0${currentImage + 1} / 25`}
              </p>
              <p className="fap-mat-series">Mount Kilimanjaro Series</p>
            </div>
            <p className="fap-mat-sig">I. Luseka</p>
          </div>
        </div>

        <div className="fap-dots">
          {loading
            ? Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="fap-dot fap-dot--ghost" />
              ))
            : images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentImage(i)}
                  className={`fap-dot ${i === currentImage ? "is-active" : ""}`}
                />
              ))}
        </div>
      </div>

      <div className="fap-copy-col">
        <div className="fap-eyebrow">
          <span className="fap-eyebrow__line" />
          <span className="fap-eyebrow__text">Limited Acquisition</span>
        </div>
        <h2 className="fap-headline">Fine Art<br /><em>Prints</em></h2>
        <div className="fap-rule" />
        <p className="fap-lead">Each photograph is available as a carefully produced fine art print.</p>
        <p className="fap-body">
          Printed on museum-quality paper and available in limited editions, these pieces are created for collectors who wish to bring a piece of the wild into their space.
        </p>
      </div>

      <style jsx>{`
        .fap-section {
          background: #111;
          padding: 6rem 2rem;
          display: flex;
          flex-direction: column;
          gap: 4rem;
          color: #F9F8F3;
          min-height: 100vh;
          justify-content: center;
        }

        @media (min-width: 1024px) {
          .fap-section { flex-direction: row; align-items: center; gap: 8rem; padding: 0 10%; }
        }

        .fap-frame-col {
          position: relative;
          width: 100%;
          max-width: 700px;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2rem;
        }

        .fap-matte {
          background: #ede9df;
          width: 100%;
          padding: 2rem 2rem 0;
          box-shadow: 0 50px 100px -20px rgba(0,0,0,0.7);
          position: relative;
          z-index: 2;
        }

        .fap-img-area {
          position: relative;
          width: 100%;
          aspect-ratio: 3 / 2;
          overflow: hidden;
          background: #000;
        }

        /* ── Loading skeleton ── */
        .fap-skeleton {
          position: absolute;
          inset: 0;
          background: #1a1a1a;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .fap-skeleton__shimmer {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            105deg,
            transparent 40%,
            rgba(255, 255, 255, 0.04) 50%,
            transparent 60%
          );
          background-size: 200% 100%;
          animation: shimmer 1.8s infinite;
        }

        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        .fap-skeleton__label {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          z-index: 1;
        }

        .fap-skeleton__dot {
          display: inline-block;
          width: 4px;
          height: 4px;
          border-radius: 50%;
          background: rgba(255,255,255,0.25);
          animation: pulse-dot 1.4s ease-in-out infinite;
        }
        .fap-skeleton__dot:nth-child(2) { animation-delay: 0.2s; }
        .fap-skeleton__dot:nth-child(3) { animation-delay: 0.4s; }

        .fap-skeleton__label {
          flex-direction: row;
          gap: 6px;
          align-items: center;
        }

        .fap-skeleton__text {
          font-size: 10px;
          letter-spacing: 2px;
          text-transform: uppercase;
          color: rgba(255,255,255,0.2);
          font-family: serif;
          margin-left: 6px;
        }

        @keyframes pulse-dot {
          0%, 80%, 100% { opacity: 0.2; transform: scale(1); }
          40%            { opacity: 1;   transform: scale(1.4); }
        }

        .fap-mat-placeholder {
          display: inline-block;
          width: 80px;
          height: 8px;
          background: rgba(0,0,0,0.1);
          border-radius: 2px;
          animation: pulse-bar 1.6s ease-in-out infinite;
        }
        @keyframes pulse-bar {
          0%, 100% { opacity: 0.4; }
          50%       { opacity: 0.15; }
        }

        :global(.fap-motion-container) {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }

        :global(.fap-img) {
          object-fit: cover !important;
          object-position: center;
        }

        .fap-vignette {
          position: absolute;
          inset: 0;
          box-shadow: inset 0 0 50px rgba(0,0,0,0.3);
          pointer-events: none;
        }

        .fap-mat-row {
          display: flex;
          justify-content: space-between;
          padding: 1.5rem 0.5rem 2rem;
          color: rgba(0,0,0,0.3);
          font-family: serif;
        }

        .fap-mat-edition { font-size: 8px; text-transform: uppercase; letter-spacing: 2px; font-weight: bold; min-height: 12px; }
        .fap-mat-series  { font-size: 8px; text-transform: uppercase; letter-spacing: 2px; margin-top: 4px; }
        .fap-mat-sig { font-style: italic; font-size: 1.2rem; }

        .fap-dots { display: flex; gap: 10px; }
        .fap-dot {
          height: 2px; width: 20px; background: rgba(255,255,255,0.2);
          border: none; cursor: pointer; transition: 0.3s;
        }
        .fap-dot.is-active { width: 40px; background: #fff; }
        .fap-dot--ghost { height: 2px; width: 20px; background: rgba(255,255,255,0.08); border-radius: 1px; }

        .fap-copy-col { max-width: 450px; }

        .fap-eyebrow { display: flex; align-items: center; gap: 12px; }
        .fap-eyebrow__line { display: block; width: 24px; height: 1px; background: rgba(255,255,255,0.3); }
        .fap-eyebrow__text { font-size: 10px; text-transform: uppercase; letter-spacing: 3px; opacity: 0.4; }

        :global([data-theme="light"]) .fap-section { background: #EFECE6; color: #1A1A1A; }
        :global([data-theme="light"]) .fap-matte { background: #FFFFFF; box-shadow: 0 50px 100px -30px rgba(0,0,0,0.25); }
        :global([data-theme="light"]) .fap-dot { background: rgba(26,26,26,0.2); }
        :global([data-theme="light"]) .fap-dot.is-active { background: #1A1A1A; }
        :global([data-theme="light"]) .fap-dot--ghost { background: rgba(26,26,26,0.08); }
        :global([data-theme="light"]) .fap-eyebrow__line,
        :global([data-theme="light"]) .fap-rule { background: rgba(26,26,26,0.3); }

        .fap-headline { font-size: 4rem; font-family: serif; line-height: 1; margin: 1rem 0; }
        .fap-headline em { font-style: italic; opacity: 0.5; }
        .fap-rule { height: 1px; width: 40px; background: rgba(255,255,255,0.2); margin: 2rem 0; }
        .fap-lead { opacity: 0.7; line-height: 1.6; margin-bottom: 1rem; }
        .fap-body { opacity: 0.4; line-height: 1.8; }
      `}</style>
    </section>
  );
};

export default FineArtPrints;