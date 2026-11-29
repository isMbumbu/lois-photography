"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { fetchPhotos } from "@/services/api";

/* Holds the home page behind a full-screen loader until the photo list has
   arrived and every <img> on the page has finished loading, so the page is
   revealed complete instead of text first and images popping in later. */

const HomeReadyContext = createContext(true);
export const useHomeReady = () => useContext(HomeReadyContext);

// Never hold the page longer than this, even if the image origin is slow.
const MAX_WAIT_MS = 10000;
const POLL_MS = 120;

const isSettled = (img: HTMLImageElement) =>
  img.complete && (img.naturalWidth > 0 || img.dataset.failed === "1");

const HomePreloader = ({ children }: { children: React.ReactNode }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let photosDone = false;
    let stableTicks = 0;
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      setProgress(100);
      setReady(true);
    };

    fetchPhotos()
      .catch(() => null)
      .finally(() => { photosDone = true; });

    // Mark images whose (fallback) load failed so they don't block forever.
    const root = contentRef.current;
    const onError = (e: Event) => {
      const img = e.target as HTMLImageElement;
      if (img.tagName === "IMG") img.dataset.failed = "1";
    };
    const onLoad = (e: Event) => {
      const img = e.target as HTMLImageElement;
      if (img.tagName === "IMG") delete img.dataset.failed;
    };
    root?.addEventListener("error", onError, true);
    root?.addEventListener("load", onLoad, true);

    const poll = window.setInterval(() => {
      const imgs = Array.from(root?.querySelectorAll("img") ?? []);
      const settled = imgs.filter(isSettled).length;
      // Photos API counts as one unit of progress alongside the images.
      const total = imgs.length + 1;
      const done = settled + (photosDone ? 1 : 0);
      setProgress(Math.max(5, Math.round((done / total) * 100)));

      // Require a couple of quiet ticks: sections mount new images after
      // the photo list resolves.
      if (photosDone && settled === imgs.length) {
        stableTicks += 1;
        if (stableTicks >= 3) finish();
      } else {
        stableTicks = 0;
      }
    }, POLL_MS);

    const cap = window.setTimeout(finish, MAX_WAIT_MS);

    return () => {
      window.clearInterval(poll);
      window.clearTimeout(cap);
      root?.removeEventListener("error", onError, true);
      root?.removeEventListener("load", onLoad, true);
    };
  }, []);

  useEffect(() => {
    if (ready) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [ready]);

  return (
    <HomeReadyContext.Provider value={ready}>
      <div
        className={`home-preloader ${ready ? "is-done" : ""}`}
        role="status"
        aria-live="polite"
        aria-hidden={ready}
      >
        <Image
          src="/logo2.png"
          alt="Isoi Luseka"
          width={160}
          height={126}
          priority
          className="home-preloader__logo"
        />
        <div className="home-preloader__bar">
          <div className="home-preloader__fill" style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
        <span className="home-preloader__pct">{String(progress).padStart(2, "0")}%</span>
      </div>
      <noscript>
        <style>{`.home-preloader{display:none!important}`}</style>
      </noscript>

      <div ref={contentRef}>{children}</div>

    </HomeReadyContext.Provider>
  );
};

export default HomePreloader;
