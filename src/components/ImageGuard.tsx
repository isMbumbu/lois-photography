"use client";

import { useEffect } from "react";

/* Site-wide deterrents against casually saving or capturing the photographs.
   No website can fully prevent screenshots (they happen outside the browser);
   the watermark on every file is the real protection. This stops the easy ways:
   - right-click / long-press "Save image", dragging images out
   - Ctrl/Cmd+S (save page), view-source and dev-tools shortcuts
   - printing (images are hidden in print, see globals.css)
   - screenshots taken while the window is unfocused (snipping tools, app
     switcher previews) and the PrintScreen key: photos blur via html.img-shield */

const SHIELD_CLASS = "img-shield";
const isImageTarget = (target: EventTarget | null) =>
  target instanceof Element && Boolean(target.closest("img, picture, video, [data-protect]"));

const ImageGuard = () => {
  useEffect(() => {
    const root = document.documentElement;
    const shield = () => root.classList.add(SHIELD_CLASS);
    const unshield = () => root.classList.remove(SHIELD_CLASS);

    const onContextMenu = (event: MouseEvent) => {
      if (isImageTarget(event.target)) event.preventDefault();
    };
    const onDragStart = (event: DragEvent) => {
      if (isImageTarget(event.target)) event.preventDefault();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      const key = event.key.toLowerCase();
      if (
        (mod && (key === "s" || key === "u")) ||
        event.key === "F12" ||
        (mod && event.shiftKey && (key === "i" || key === "j" || key === "c")) ||
        (event.metaKey && event.altKey && (key === "i" || key === "j" || key === "u"))
      ) {
        event.preventDefault();
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.key === "PrintScreen") {
        shield();
        navigator.clipboard?.writeText("").catch(() => {});
        window.setTimeout(unshield, 1500);
      }
    };
    // Paying with PayPal moves focus into its iframe; don't blur the page for that
    const onBlur = () => {
      window.setTimeout(() => {
        if (document.activeElement?.tagName !== "IFRAME") shield();
      }, 0);
    };
    const onVisibility = () => (document.visibilityState === "hidden" ? shield() : unshield());

    document.addEventListener("contextmenu", onContextMenu);
    document.addEventListener("dragstart", onDragStart);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("keyup", onKeyUp);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", unshield);

    return () => {
      document.removeEventListener("contextmenu", onContextMenu);
      document.removeEventListener("dragstart", onDragStart);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", unshield);
      unshield();
    };
  }, []);

  return null;
};

export default ImageGuard;
