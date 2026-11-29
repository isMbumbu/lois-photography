"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";

/* The home page shows straight away. `ready` only times the hero's entrance:
   it turns true when the hero photo has loaded (so photo and headline fade in
   together), or after a short cap so a slow image never holds the text back.
   Everything below the hero loads as the visitor scrolls. */

const HomeReadyContext = createContext(true);
export const useHomeReady = () => useContext(HomeReadyContext);

const MAX_WAIT_MS = 1200;

const HomePreloader = ({ children }: { children: React.ReactNode }) => {
  const contentRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const done = () => setReady(true);
    const hero = contentRef.current?.querySelector("img");
    const cap = window.setTimeout(done, hero?.complete && hero.naturalWidth > 0 ? 0 : MAX_WAIT_MS);
    hero?.addEventListener("load", done, { once: true });
    hero?.addEventListener("error", done, { once: true });
    return () => {
      window.clearTimeout(cap);
      hero?.removeEventListener("load", done);
      hero?.removeEventListener("error", done);
    };
  }, []);

  return (
    <HomeReadyContext.Provider value={ready}>
      <div ref={contentRef}>{children}</div>
    </HomeReadyContext.Provider>
  );
};

export default HomePreloader;
