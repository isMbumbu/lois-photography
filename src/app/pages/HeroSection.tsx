"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getImageUrl } from "@/services/api";

const HeroSection: React.FC = () => {
  const [mounted, setMounted] = useState(false);
  const [textVisible, setTextVisible] = useState(false);

  useEffect(() => {
    setMounted(true);
    const t = setTimeout(() => setTextVisible(true), 400);
    return () => clearTimeout(t);
  }, []);

  return (
    <section
      className="hero-root"
      aria-label="Hero – Isoi Luseka Photography"
    >
      {/* FILM GRAIN */}
      <div className="hero-grain" aria-hidden="true" />

      {/* BACKGROUND IMAGE */}
      <div className="hero-bg" aria-hidden="true">
        {mounted && (
          <div className="hero-img-wrap">
            <Image
              src={getImageUrl("thejourney-2-1778354211.jpg")}
              alt=""
              fill
              priority
              unoptimized
              className="hero-img"
              sizes="100vw"
            />
          </div>
        )}
        <div className="hero-overlay hero-overlay--left"   />
        <div className="hero-overlay hero-overlay--bottom" />
        <div className="hero-overlay hero-overlay--top"    />
      </div>

      {/* MAIN CONTENT – centred horizontally & vertically */}
      <div className="hero-body">
        <div className="hero-content">

          {/* Provenance tag */}
          <p
            className={`hero-tag ${textVisible ? "is-visible" : ""}`}
            style={{ transitionDelay: "0.1s" }}
          >
            <span className="hero-tag__dash" aria-hidden="true" />
            <span>Est. 2025 &nbsp;·&nbsp; Nairobi, Kenya</span>
            <span className="hero-tag__dash" aria-hidden="true" />
          </p>

          {/* Headline */}
          <h1 className="hero-headline" aria-label="Capturing the quiet power of the wild.">
            <span
              className={`hero-line hero-line--1 ${textVisible ? "is-visible" : ""}`}
              style={{ transitionDelay: "0.25s" }}
              aria-hidden="true"
            >
              Capturing the
            </span>
            <span
              className={`hero-line hero-line--2 ${textVisible ? "is-visible" : ""}`}
              style={{ transitionDelay: "0.45s" }}
              aria-hidden="true"
            >
              <em>quiet power</em>
            </span>
            <span
              className={`hero-line hero-line--3 ${textVisible ? "is-visible" : ""}`}
              style={{ transitionDelay: "0.65s" }}
              aria-hidden="true"
            >
              of the wild.
            </span>
          </h1>

          {/* Sub-copy */}
          <p
            className={`hero-sub ${textVisible ? "is-visible" : ""}`}
            style={{ transitionDelay: "0.85s" }}
          >
            Wildlife &amp; landscape photography from East Africa.
          </p>

          {/* CTA */}
          <div
            className={`hero-cta ${textVisible ? "is-visible" : ""}`}
            style={{ transitionDelay: "1.05s" }}
          >
            <Link href="/pages/gallery" className="hero-btn">
              <span>Explore Gallery</span>
              <ArrowRight size={14} className="hero-btn__arrow" aria-hidden="true" />
            </Link>
          </div>

        </div>
      </div>

      {/* BOTTOM BAR */}
      <footer
        className={`hero-footer ${textVisible ? "is-visible" : ""}`}
        style={{ transitionDelay: "1.3s" }}
        aria-hidden="true"
      >
        <div className="hero-footer__line" />
        <span className="hero-footer__label">Scroll to discover</span>
        <div className="hero-footer__line" />
      </footer>

      {/* IMAGE CREDIT */}
      <p
        className={`hero-credit ${textVisible ? "is-visible" : ""}`}
        style={{ transitionDelay: "1.5s" }}
        aria-label="Photo credit: Isoi Luseka"
      >
        © Isoi Luseka
      </p>

      <style jsx global>{`
        /* ─────────────────────────────────────────
           ROOT
        ───────────────────────────────────────── */
        .hero-root {
          position: relative;
          height: 100vh;
          height: 100svh;
          width: 100%;
          display: flex;
          flex-direction: column;
          background: #060606;
          overflow: hidden;
          contain: layout paint;
        }

        /* ─────────────────────────────────────────
           FILM GRAIN
        ───────────────────────────────────────── */
        .hero-grain {
          position: absolute;
          inset: 0;
          z-index: 50;
          pointer-events: none;
          background-image: url('https://grainy-gradients.vercel.app/noise.svg');
          opacity: 0.045;
          mix-blend-mode: overlay;
        }

        /* ─────────────────────────────────────────
           BACKGROUND & ZOOM-OUT
           hero-bg clips the scaled image so it
           never bleeds outside the section bounds.
        ───────────────────────────────────────── */
        .hero-bg {
          position: absolute;
          inset: 0;
          z-index: 0;
          overflow: hidden;
        }

        .hero-img-wrap {
          position: absolute;
          inset: 0;
          will-change: transform, opacity;
          transform-origin: 62% 50%;
          animation: heroZoom 42s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }

        @media (max-width: 767px) {
          .hero-img-wrap {
            transform-origin: 50% 42%;
            animation-duration: 52s;
          }
        }

        @keyframes heroZoom {
          0%   { transform: scale(1.28); opacity: 0.6; }
          10%  { opacity: 1; }
          100% { transform: scale(1.0); opacity: 1; }
        }

        .hero-img {
          object-fit: cover;
          object-position: 62% center;
          filter: saturate(1.08) contrast(1.03) brightness(0.88);
        }
        @media (max-width: 767px) {
          .hero-img {
            object-position: 50% 42%;
          }
        }

        /* ─────────────────────────────────────────
           GRADIENT OVERLAYS
        ───────────────────────────────────────── */
        .hero-overlay {
          position: absolute;
          inset: 0;
          z-index: 1;
          pointer-events: none;
        }

        .hero-overlay--left {
          background: linear-gradient(
            to right,
            rgba(4,4,4,0.55) 0%,
            rgba(4,4,4,0.25) 42%,
            transparent 68%
          );
        }
        @media (max-width: 767px) {
          .hero-overlay--left {
            background: linear-gradient(
              to right,
              rgba(4,4,4,0.45) 0%,
              transparent 100%
            );
          }
        }

        /* Strong bottom vignette ensures centred text always reads */
        .hero-overlay--bottom {
          background: linear-gradient(
            to top,
            rgba(4,4,4,0.97) 0%,
            rgba(4,4,4,0.7)  18%,
            rgba(4,4,4,0.3)  42%,
            transparent      65%
          );
        }
        @media (max-width: 767px) {
          /* Radial centre-bottom pull on mobile for centred layout */
          .hero-overlay--bottom {
            background:
              linear-gradient(to top, rgba(4,4,4,0.97) 0%, rgba(4,4,4,0.5) 22%, transparent 50%),
              radial-gradient(ellipse 140% 80% at 50% 100%, rgba(4,4,4,0.6) 0%, transparent 70%);
          }
        }

        .hero-overlay--top {
          background: linear-gradient(
            to bottom,
            rgba(4,4,4,0.5) 0%,
            transparent 28%
          );
        }

        /* ─────────────────────────────────────────
           BODY  – full-height flex, content centred
        ───────────────────────────────────────── */
        .hero-body {
          position: relative;
          z-index: 20;
          flex: 1;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 1.5rem 3.5rem;
        }
        @media (min-width: 768px) {
          .hero-body {
            padding: 0 5rem 4.5rem;
            align-items: flex-end;
            justify-content: flex-start;
          }
        }

        /* ─────────────────────────────────────────
           CONTENT BLOCK
        ───────────────────────────────────────── */
        .hero-content {
          width: 100%;
          max-width: 52rem;
          text-align: center;
        }
        @media (min-width: 768px) {
          .hero-content { text-align: left; }
        }

        /* ─────────────────────────────────────────
           PROVENANCE TAG
        ───────────────────────────────────────── */
        .hero-tag {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          font-size: 9px;
          letter-spacing: 0.38em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.38);
          font-weight: 600;
          margin: 0 0 1.4rem;
          opacity: 0;
          transform: translateY(8px);
          transition: opacity 0.8s ease, transform 0.8s ease;
        }
        @media (min-width: 768px) {
          .hero-tag {
            justify-content: flex-start;
          }
          /* Hide the right dash on desktop */
          .hero-tag .hero-tag__dash:last-of-type { display: none; }
        }
        .hero-tag.is-visible { opacity: 1; transform: none; }
        .hero-tag__dash {
          display: block;
          width: 22px;
          height: 1px;
          background: rgba(255,255,255,0.22);
          flex-shrink: 0;
        }

        /* ─────────────────────────────────────────
           HEADLINE
        ───────────────────────────────────────── */
        .hero-headline {
          display: flex;
          flex-direction: column;
          gap: 0.06em;
          margin: 0 0 1.6rem;
          font-weight: 300;
          line-height: 1.06;
          letter-spacing: -0.02em;
        }

        .hero-line {
          display: block;
          color: #fff;
          font-family: Georgia, 'Times New Roman', serif;
          font-size: clamp(2.4rem, 8.5vw, 5rem);
          font-weight: 300;
          opacity: 0;
          transform: translateY(24px) skewY(1.5deg);
          transition:
            opacity  0.9s cubic-bezier(0.22, 1, 0.36, 1),
            transform 0.9s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .hero-line.is-visible { opacity: 1; transform: none; }

        .hero-line--2 {
          font-style: italic;
          font-weight: 400;
          color: rgba(255,255,255,0.82);
          font-size: clamp(2.9rem, 10vw, 6rem);
          letter-spacing: -0.03em;
        }
        .hero-line--3 {
          font-weight: 200;
          color: rgba(255,255,255,0.5);
          font-size: clamp(1.9rem, 5.8vw, 3.6rem);
          letter-spacing: -0.01em;
        }

        /* ─────────────────────────────────────────
           SUB-COPY
        ───────────────────────────────────────── */
        .hero-sub {
          font-size: 10px;
          letter-spacing: 0.26em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.28);
          font-weight: 500;
          margin: 0 0 2.2rem;
          opacity: 0;
          transform: translateY(8px);
          transition: opacity 0.8s ease, transform 0.8s ease;
        }
        .hero-sub.is-visible { opacity: 1; transform: none; }

        /* ─────────────────────────────────────────
           CTA
        ───────────────────────────────────────── */
        .hero-cta {
          display: flex;
          justify-content: center;
          opacity: 0;
          transform: translateY(10px);
          transition: opacity 0.8s ease, transform 0.8s ease;
        }
        @media (min-width: 768px) {
          .hero-cta { justify-content: flex-start; }
        }
        .hero-cta.is-visible { opacity: 1; transform: none; }

        .hero-btn {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          padding: 14px 30px;
          border: 1px solid rgba(255,255,255,0.85);
          color: #fff;
          font-size: 9px;
          letter-spacing: 0.35em;
          text-transform: uppercase;
          font-weight: 700;
          text-decoration: none;
          position: relative;
          overflow: hidden;
          /* Touch target minimum */
          min-height: 44px;
          outline-offset: 3px;
        }
        .hero-btn:focus-visible {
          outline: 2px solid rgba(255,255,255,0.8);
        }
        .hero-btn::before {
          content: '';
          position: absolute;
          inset: 0;
          background: #fff;
          transform: translateX(-101%);
          transition: transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
          pointer-events: none;
        }
        .hero-btn:hover::before,
        .hero-btn:focus-visible::before { transform: translateX(0); }
        .hero-btn:hover,
        .hero-btn:focus-visible { color: #060606; }
        .hero-btn span,
        .hero-btn__arrow { position: relative; z-index: 1; }
        .hero-btn__arrow {
          flex-shrink: 0;
          transition: transform 0.3s ease;
        }
        .hero-btn:hover .hero-btn__arrow { transform: translateX(4px); }
        @media (hover: none) {
          .hero-btn:active { background: rgba(255,255,255,0.12); }
        }

        /* ─────────────────────────────────────────
           FOOTER BAR
        ───────────────────────────────────────── */
        .hero-footer {
          position: relative;
          z-index: 20;
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 0 1.5rem 1.6rem;
          opacity: 0;
          transform: translateY(6px);
          transition: opacity 0.9s ease, transform 0.9s ease;
        }
        @media (min-width: 768px) {
          .hero-footer { padding: 0 5rem 1.8rem; }
        }
        .hero-footer.is-visible { opacity: 1; transform: none; }
        .hero-footer__line {
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,0.1);
          max-width: 80px;
        }
        .hero-footer__label {
          font-size: 8px;
          letter-spacing: 0.48em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.2);
          font-weight: 600;
          white-space: nowrap;
        }

        /* ─────────────────────────────────────────
           IMAGE CREDIT
        ───────────────────────────────────────── */
        .hero-credit {
          position: absolute;
          z-index: 20;
          bottom: 1.4rem;
          right: 1.5rem;
          font-size: 8px;
          letter-spacing: 0.2em;
          text-transform: uppercase;
          color: rgba(255,255,255,0.16);
          font-weight: 500;
          opacity: 0;
          transition: opacity 1.2s ease;
          pointer-events: none;
          user-select: none;
        }
        .hero-credit.is-visible { opacity: 1; }

        /* ─────────────────────────────────────────
           REDUCED MOTION
        ───────────────────────────────────────── */
        @media (prefers-reduced-motion: reduce) {
          .hero-img-wrap {
            animation: none;
            opacity: 1;
            transform: scale(1);
          }
          .hero-line,
          .hero-tag,
          .hero-sub,
          .hero-cta,
          .hero-footer,
          .hero-credit {
            transition-duration: 0.2s !important;
            transform: none !important;
          }
        }
      `}</style>
    </section>
  );
};

export default HeroSection;