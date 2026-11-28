"use client";

import { useState } from "react";
import Image, { type ImageLoader, type ImageProps } from "next/image";

/* How a remote photo is loaded, fastest first:
   1. "variant"  – the small WebP copies the API makes for every upload
                   (uploads/variants/<name>-thumb.webp ≈ 20 KB, -medium.webp ≈ 70 KB),
                   served straight from the API with long cache headers.
   2. "proxy"    – /api/images resizes the multi-MB original to WebP and caches it.
                   Used when a photo has no variants yet, or for displays wider than
                   the medium copy. It replaces the built-in optimizer, which aborts
                   after a hard-coded 7s, too short for the slow upload server.
   3. "original" – the untouched file, as a last resort so a frame is never blank. */
type Mode = "variant" | "proxy" | "original";

const THUMB_MAX = 600;   // must match ImageResizer::VARIANTS on the API
const MEDIUM_MAX = 1600;

const UPLOAD_FILE = /^(https?:\/\/[^?#]+\/uploads\/)([^/?#]+)\.(jpe?g|png|webp|gif)(?:[?#].*)?$/i;

const variantUrls = (src: string) => {
  const match = src.match(UPLOAD_FILE);
  if (!match) return null;
  const [, base, name] = match;
  return {
    thumb: `${base}variants/${name}-thumb.webp`,
    medium: `${base}variants/${name}-medium.webp`,
  };
};

const proxyLoader: ImageLoader = ({ src, width, quality }) =>
  `/api/images?url=${encodeURIComponent(src)}&w=${width}&q=${quality ?? 75}`;

const variantLoader: ImageLoader = (params) => {
  const variants = variantUrls(params.src);
  if (!variants) return proxyLoader(params);
  // ?w= keeps each srcset entry distinct; the API ignores it
  if (params.width <= THUMB_MAX) return `${variants.thumb}?w=${params.width}`;
  if (params.width <= MEDIUM_MAX) return `${variants.medium}?w=${params.width}`;
  return proxyLoader(params);
};

const isRemote = (src: ImageProps["src"]) =>
  typeof src === "string" && /^https?:\/\//i.test(src);

const SmartImage = ({ onError, unoptimized, ...props }: ImageProps) => {
  const remote = isRemote(props.src);
  const firstMode: Mode = unoptimized
    ? "original"
    : remote && variantUrls(String(props.src)) ? "variant" : "proxy";

  // Remember a failure per src, so a different photo starts again at the fastest mode
  const [fallback, setFallback] = useState<{ src: ImageProps["src"]; mode: Mode } | null>(null);
  const mode = fallback && fallback.src === props.src ? fallback.mode : firstMode;

  const loader = !remote || mode === "original"
    ? undefined
    : mode === "variant" ? variantLoader : proxyLoader;

  return (
    <Image
      {...props}
      alt={props.alt}
      loader={loader}
      unoptimized={mode === "original"}
      onError={(event) => {
        if (remote && mode === "variant") {
          setFallback({ src: props.src, mode: "proxy" });
          return;
        }
        if (remote && mode === "proxy") {
          setFallback({ src: props.src, mode: "original" });
          return;
        }
        onError?.(event);
      }}
    />
  );
};

export default SmartImage;
