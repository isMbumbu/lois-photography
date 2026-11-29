/* Shared photo helpers: safe on the server (pages, metadata, sitemap) and the client. */

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.isoi-photography.co.ke").replace(/\/+$/, "");
export const SITE_NAME = "Isoi Luseka Photography";

const API_BASE = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";
const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || `${API_BASE}/uploads`;

export interface PhotoSize {
  key: string;
  label: string;
  description?: string;
  price?: string | number | null;
  recommended?: boolean;
}

export interface Photo {
  id: string | number;
  url: string;
  thumb_url?: string;
  medium_url?: string;
  image_url?: string;
  title: string;
  /** Lower-cased, trimmed */
  category: string;
  description?: string;
  price?: string | number;
  amount?: string | number;
  currency?: string;
  canvas_price?: string | number | null;
  frame_price?: string | number | null;
  is_for_sale?: boolean | number | string;
  quantity_available?: number;
  sizes?: PhotoSize[];
  created_at?: string;
  updated_at?: string;
}

const imageUrl = (path: string) => {
  if (!path) return "";
  const url = /^https?:\/\//i.test(path) ? path : `${IMAGE_BASE}/${path.replace(/^\/+/, "")}`;
  return encodeURI(url);
};

type RawPhoto = Partial<Photo> & { src?: string };

/** Same clean-up the gallery always did: a usable url and a normalised category. */
export const normalizePhotos = (data: unknown): Photo[] => {
  const list = Array.isArray(data)
    ? data
    : Array.isArray((data as { data?: unknown })?.data) ? (data as { data: unknown[] }).data : [];
  return (list as RawPhoto[])
    .filter((p) => p && p.id !== undefined && typeof p.category === "string" && p.category.trim())
    .map((p) => ({
      ...p,
      id: p.id as Photo["id"],
      title: String(p.title || "Untitled"),
      url: p.url || p.src || imageUrl(p.image_url || ""),
      category: String(p.category).trim().toLowerCase(),
    }))
    .filter((p) => Boolean(p.url?.trim()));
};

/** Photo list for server rendering. Cached for 5 minutes, so new uploads appear quickly. */
export const getPhotos = async (): Promise<Photo[]> => {
  try {
    const response = await fetch(`${API_BASE}/photos`, {
      next: { revalidate: 300 },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) return [];
    return normalizePhotos(await response.json());
  } catch {
    return [];
  }
};

export const slugify = (text: string) =>
  text
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70) || "photo";

/** `/photos/84-solitude-and-tranquility`: the id keeps it unique, the words make it readable. */
export const photoPath = (photo: Pick<Photo, "id" | "title">) => `/photos/${photo.id}-${slugify(photo.title || "")}`;

export const idFromSlug = (slug: string) => slug.match(/^(\d+)/)?.[1] ?? null;

export const galleryPath = (category?: string | null) =>
  category ? `/gallery?category=${encodeURIComponent(category)}` : "/gallery";

/** "SOLITUDE AND TRANQUILITY" → "Solitude and Tranquility" (titles are stored in capitals) */
export const displayTitle = (title: string) => {
  const small = new Set(["a", "an", "and", "at", "by", "for", "in", "of", "on", "or", "the", "to", "with"]);
  const text = title.trim();
  if (text !== text.toUpperCase()) return text;
  return text
    .toLowerCase()
    .split(/\s+/)
    .map((word, i) => (i > 0 && small.has(word) ? word : word.charAt(0).toUpperCase() + word.slice(1)))
    .join(" ");
};

export const displayCategory = (category: string) => displayTitle(category.toUpperCase());

export const isForSale = (photo: Pick<Photo, "is_for_sale">) =>
  photo.is_for_sale === undefined
  || (photo.is_for_sale !== false && photo.is_for_sale !== 0 && String(photo.is_for_sale) !== "0");

const positive = (value: unknown) => (Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : 0);

/** Lowest and highest checkout total (base + size + finish), or null when unpriced. */
export const priceRange = (photo: Photo) => {
  const base = positive(photo.price ?? photo.amount);
  const sizes = (photo.sizes || [])
    .filter((s) => s.price !== null && s.price !== undefined && s.price !== "")
    .map((s) => positive(s.price));
  const finishes = [positive(photo.canvas_price), positive(photo.frame_price)];
  const low = base + (sizes.length ? Math.min(...sizes) : 0) + Math.min(...finishes);
  const high = base + (sizes.length ? Math.max(...sizes) : 0) + Math.max(...finishes);
  return low > 0 ? { low, high, currency: photo.currency || "KES" } : null;
};

export const formatMoney = (amount: number, currency = "KES") =>
  new Intl.NumberFormat("en-KE", { style: "currency", currency, maximumFractionDigits: 0 }).format(amount);

/** Best image for link previews: the 1600px copy when it exists. */
export const shareImage = (photo: Photo) => photo.medium_url || photo.url;

export const describePhoto = (photo: Photo) => {
  const text = photo.description?.trim();
  const base = text && text.length > 20 ? text : `${displayTitle(photo.title)}, a fine-art ${displayCategory(photo.category).toLowerCase()} photograph by Isoi Luseka.`;
  return `${base.length > 155 ? `${base.slice(0, 152).replace(/\s+\S*$/, "")}…` : base}${isForSale(photo) ? " Available as a canvas or framed print." : ""}`;
};
