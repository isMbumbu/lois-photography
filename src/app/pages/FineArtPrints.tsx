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
            const filename = (photo.image_url || photo.url || "").toString().toLowerCase();
            return !filename.includes("journey");
          })
          .map((photo: any) => photo.image_url || photo.url || "");

        if (imageUrls.length > 0) {
          setImages(pickRandomImages(imageUrls, 5));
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
      <div className="fap-frame-col">
        <div className="fap-glow" />

        <div className="fap-matte">
          <div className="fap-img-area">
            {/* popLayout prevents the container from jumping during transition */}
            <AnimatePresence mode="popLayout">
              <motion.div
                key={images[currentImage]}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, ease: "easeInOut" }}
                className="fap-motion-container"
              >
                <Image
                  src={getImageUrl(images[currentImage])}
                  alt="Fine Art"
                  fill
                  unoptimized
                  priority
                  className="fap-img"
                />
                <div className="fap-vignette" />
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="fap-mat-row">
            <div>
              <p className="fap-mat-edition">Edition No. 0{currentImage + 1} / 25</p>
              <p className="fap-mat-series">Mount Kilimanjaro Series</p>
            </div>
            <p className="fap-mat-sig">I. Luseka</p>
          </div>
        </div>

        <div className="fap-dots">
          {images.map((_, i) => (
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

        /* Essential for Framer Motion + Next Image Fill */
        :global(.fap-motion-container) {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
        }

        /* This fixes the stretching */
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

        .fap-mat-edition { font-size: 8px; text-transform: uppercase; letter-spacing: 2px; font-weight: bold; }
        .fap-mat-sig { font-style: italic; font-size: 1.2rem; }

        .fap-dots { display: flex; gap: 10px; }
        .fap-dot {
          height: 2px; width: 20px; background: rgba(255,255,255,0.2);
          border: none; cursor: pointer; transition: 0.3s;
        }
        .fap-dot.is-active { width: 40px; background: #fff; }

        .fap-copy-col { max-width: 450px; }
        .fap-headline { font-size: 4rem; font-family: serif; line-height: 1; margin: 1rem 0; }
        .fap-headline em { font-style: italic; opacity: 0.5; }
        .fap-rule { height: 1px; width: 40px; background: rgba(255,255,255,0.2); margin: 2rem 0; }
        .fap-body { opacity: 0.4; line-height: 1.8; }
      `}</style>
    </section>
  );
};

export default FineArtPrints;