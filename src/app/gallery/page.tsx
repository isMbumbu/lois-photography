import type { Metadata } from "next";
import GalleryClient from "./GalleryClient";
import { displayCategory, getPhotos, shareImage } from "@/lib/photos";

type Props = { searchParams: Promise<{ category?: string | string[] }> };

const pickCategory = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) || null;

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const category = pickCategory((await searchParams).category);
  const photos = await getPhotos();
  const inCategory = category ? photos.filter((p) => p.category === category.toLowerCase()) : [];
  const cover = inCategory[0] ?? photos[0];
  const title = inCategory.length ? `${displayCategory(category!)} prints` : "Gallery";
  const description = inCategory.length
    ? `${inCategory.length} fine-art ${displayCategory(category!).toLowerCase()} photographs by Isoi Luseka, available as canvas or framed prints.`
    : `Browse ${photos.length ? `${photos.length} ` : ""}fine-art photographs by Isoi Luseka, Nairobi, and order them as canvas or framed prints.`;

  return {
    title,
    description,
    alternates: { canonical: inCategory.length ? `/gallery?category=${encodeURIComponent(category!)}` : "/gallery" },
    openGraph: {
      title,
      description,
      url: "/gallery",
      ...(cover ? { images: [{ url: shareImage(cover), alt: cover.title }] } : {}),
    },
  };
}

const GalleryPage = async ({ searchParams }: Props) => {
  const category = pickCategory((await searchParams).category);
  const photos = await getPhotos();
  // key: following a category link from the menu while on the gallery starts it fresh
  return <GalleryClient key={category ?? "all"} initialPhotos={photos} initialCategory={category} />;
};

export default GalleryPage;
