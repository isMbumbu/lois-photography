"use client";

import { useState } from "react";
import Image, { type ImageLoader, type ImageProps } from "next/image";

/* Remote photos go through /api/images, which resizes to WebP and caches.
   It replaces the built-in optimizer, which aborts after a hard-coded 7s,
   too short for the slow upload server. */
const photoLoader: ImageLoader = ({ src, width, quality }) =>
  `/api/images?url=${encodeURIComponent(src)}&w=${width}&q=${quality ?? 75}`;

const isRemote = (src: ImageProps["src"]) =>
  typeof src === "string" && /^https?:\/\//i.test(src);

/* If the resized request still fails, retry with the original file so the
   photo appears instead of leaving a blank frame. */
const SmartImage = ({ onError, unoptimized, ...props }: ImageProps) => {
  const [failedSrc, setFailedSrc] = useState<ImageProps["src"] | null>(null);
  const useOriginal = unoptimized || failedSrc === props.src;

  return (
    <Image
      {...props}
      alt={props.alt}
      loader={isRemote(props.src) ? photoLoader : undefined}
      unoptimized={useOriginal}
      onError={(event) => {
        if (!useOriginal) {
          setFailedSrc(props.src);
          return;
        }
        onError?.(event);
      }}
    />
  );
};

export default SmartImage;
