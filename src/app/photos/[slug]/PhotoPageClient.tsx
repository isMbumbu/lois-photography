"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import PhotoDetailOverlay from "@/components/PhotoDetailOverlay";
import { displayTitle, galleryPath, photoPath, SITE_NAME, type Photo } from "@/lib/photos";

/** A photo's own page: the same viewer as the gallery, browsing its collection. */
const PhotoPageClient = ({ photo, collection }: { photo: Photo; collection: Photo[] }) => {
  const router = useRouter();
  const [current, setCurrent] = useState(photo);

  const show = (next: Photo) => {
    window.history.replaceState(null, "", photoPath(next));
    document.title = `${displayTitle(next.title)} | ${SITE_NAME}`;
    setCurrent(next);
  };

  return (
    <PhotoDetailOverlay
      photo={current}
      photos={collection}
      onNavigate={(next) => show(next as Photo)}
      onClose={() => router.push(galleryPath(current.category))}
    />
  );
};

export default PhotoPageClient;
