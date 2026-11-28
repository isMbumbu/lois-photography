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

// Widths (in image pixels the browser asks for) each variant is used up to. The
// variants are 600px / 1600px on their long side (ImageResizer::VARIANTS on the API);
// slight upscaling is invisible and far faster than resizing the multi-MB original.
const THUMB_UP_TO = 640;
const MEDIUM_UP_TO = 2048;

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

/** The variant a given width resolves to, or null when the original must be resized. */
export const variantFor = (src: string, width: number) => {
  const variants = variantUrls(src);
  if (!variants) return null;
  if (width <= THUMB_UP_TO) return variants.thumb;
  if (width <= MEDIUM_UP_TO) return variants.medium;
  return null;
};

const variantLoader: ImageLoader = (params) => {
  const url = variantFor(params.src, params.width);
  // The #w fragment satisfies next/image's "loader uses width" check without changing
  // the request: every width that maps to the same variant shares one cached download.
  return url ? `${url}#w=${params.width}` : proxyLoader(params);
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
