import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import PhotoPageClient from "./PhotoPageClient";
import {
  describePhoto, displayCategory, displayTitle, getPhotos, idFromSlug, isForSale,
  photoPath, priceRange, shareImage, SITE_URL,
} from "@/lib/photos";

type Props = { params: Promise<{ slug: string }> };

// Pages are built ahead for every photo and refreshed every 5 minutes;
// photos uploaded since then are rendered on first visit.
export const revalidate = 300;

export async function generateStaticParams() {
  const photos = await getPhotos();
  return photos.map((photo) => ({ slug: photoPath(photo).replace("/photos/", "") }));
}

const findPhoto = async (slug: string) => {
  const id = idFromSlug(slug);
  if (!id) return { photo: null, photos: [] };
  const photos = await getPhotos();
  return { photo: photos.find((p) => String(p.id) === id) ?? null, photos };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { photo } = await findPhoto((await params).slug);
  if (!photo) return { title: "Photo not found", robots: { index: false } };

  const title = displayTitle(photo.title);
  const description = describePhoto(photo);
  const image = { url: shareImage(photo), alt: title };
  return {
    title,
    description,
    alternates: { canonical: photoPath(photo) },
    openGraph: { type: "website", title, description, url: photoPath(photo), images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

const PhotoPage = async ({ params }: Props) => {
  const { slug } = await params;
  const { photo, photos } = await findPhoto(slug);
  if (!photo) notFound();

  // Old or mistyped words after the id: send people (and Google) to the real address
  const canonical = photoPath(photo);
  if (`/photos/${slug}` !== canonical) permanentRedirect(canonical);

  const collection = photos.filter((p) => p.category === photo.category);
  const range = isForSale(photo) ? priceRange(photo) : null;

  // Lets Google show the photo as a product with its price
  const structuredData = {
    "@context": "https://schema.org",
    "@type": range ? "Product" : "Photograph",
    name: displayTitle(photo.title),
    description: describePhoto(photo),
    image: [shareImage(photo)],
    url: `${SITE_URL}${canonical}`,
    category: displayCategory(photo.category),
    ...(range
      ? {
          brand: { "@type": "Brand", name: "Isoi Luseka Photography" },
          offers: {
            "@type": "AggregateOffer",
            priceCurrency: range.currency,
            lowPrice: range.low,
            highPrice: range.high,
            availability: "https://schema.org/InStock",
            url: `${SITE_URL}${canonical}`,
          },
        }
      : { creator: { "@type": "Person", name: "Isoi Luseka" } }),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <PhotoPageClient photo={photo} collection={collection} />
    </>
  );
};

export default PhotoPage;
