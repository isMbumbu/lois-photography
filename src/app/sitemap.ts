import type { MetadataRoute } from "next";
import { getPhotos, photoPath, SITE_URL } from "@/lib/photos";

export const revalidate = 3600;

const parseDate = (value?: string) => {
  const date = value ? new Date(value.replace(" ", "T")) : null;
  return date && !Number.isNaN(date.getTime()) ? date : undefined;
};

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const photos = await getPhotos();
  const categories = Array.from(new Set(photos.map((p) => p.category)));

  return [
    { url: `${SITE_URL}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/gallery`, changeFrequency: "daily", priority: 0.9 },
    ...categories.map((category) => ({
      url: `${SITE_URL}/gallery?category=${encodeURIComponent(category)}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...photos.map((photo) => ({
      url: `${SITE_URL}${photoPath(photo)}`,
      lastModified: parseDate(photo.updated_at || photo.created_at),
      changeFrequency: "monthly" as const,
      priority: 0.8,
      images: [photo.medium_url || photo.url],
    })),
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.5 },
  ];
}
