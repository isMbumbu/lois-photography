import { getImageUrl } from "@/services/api";
import { applyDiscount, type Promotion } from "@/lib/promotion";

export type FinishType = "canvas" | "frame";
export type PaymentMethod = "mpesa" | "paypal";
export type DeliveryType = "delivery" | "pickup";
export type StepId = "print" | "details" | "payment";

export interface PhotoSize {
  key: string;
  label: string;
  description?: string;
  price?: string | number | null;
  recommended?: boolean;
}

export interface CheckoutPhoto {
  id: string | number;
  title: string;
  description?: string;
  category?: string;
  url?: string;
  src?: string;
  image_url?: string;
  price?: string | number;
  amount?: string | number;
  currency?: string;
  canvas_price?: string | number;
  frame_price?: string | number;
  sizes?: PhotoSize[];
  is_for_sale?: boolean | number | string;
  quantity_available?: number;
}

export interface PickupLocation {
  id: string | number;
  name: string;
  address?: string;
  city?: string;
  postal_code?: string;
  country?: string;
}

export interface CheckoutStatus {
  kind: "success" | "warning" | "error";
  title: string;
  body: string;
  orderId?: string;
}

/** Everything the buyer fills in, kept in one object so steps can share it. */
export interface CheckoutForm {
  size: PhotoSize | null;
  finish: FinishType;
  name: string;
  email: string;
  phone: string;
  deliveryType: DeliveryType;
  address: string;
  city: string;
  postalCode: string;
  country: string;
  pickupLocationId: string;
  paymentMethod: PaymentMethod | null;
}

export const emptyForm: CheckoutForm = {
  size: null,
  finish: "canvas",
  name: "",
  email: "",
  phone: "",
  deliveryType: "delivery",
  address: "",
  city: "",
  postalCode: "",
  country: "Kenya",
  pickupLocationId: "",
  paymentMethod: null,
};

export const parseMoney = (value: string | number | null | undefined) => {
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
};

export const hasSizePrice = (size: PhotoSize | null | undefined) => (
  Boolean(size) && size!.price !== null && size!.price !== undefined && size!.price !== ""
  && Number.isFinite(Number(size!.price))
);

export const getDefaultSize = (sizes: PhotoSize[] | undefined) => {
  const priced = (sizes || []).filter(hasSizePrice);
  return priced.find((size) => size.recommended) || priced[0] || null;
};

export const formatMoney = (amount: number, currency: string) => (
  `${currency} ${amount.toLocaleString(undefined, {
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
  })}`
);

export const getPhotoUrl = (photo: CheckoutPhoto) => (
  photo.url || photo.src || getImageUrl(photo.image_url || "")
);

export const isPhotoForSale = (photo: CheckoutPhoto | null) => (
  Boolean(photo) && photo!.is_for_sale !== false && photo!.is_for_sale !== 0 && photo!.is_for_sale !== "0"
);

export interface PriceBreakdown {
  base: number;
  sizePrice: number;
  finishPrice: number;
  /** base + size + finish, before any sale */
  subtotal: number;
  /** what the buyer pays */
  total: number;
  discount: number;
}

/** Same formula the API uses: base + size + finish, less any running sale. The API recomputes it; this is for display. */
export const computePrice = (photo: CheckoutPhoto | null, form: CheckoutForm, promo: Promotion | null = null): PriceBreakdown => {
  const base = parseMoney(photo?.price ?? photo?.amount);
  const sizePrice = hasSizePrice(form.size) ? Number(form.size!.price) : 0;
  const finishPrice = form.finish === "canvas" ? parseMoney(photo?.canvas_price) : parseMoney(photo?.frame_price);
  const subtotal = Math.round((base + sizePrice + finishPrice) * 100) / 100;
  const total = applyDiscount(subtotal, promo, photo?.currency || "KES");
  return { base, sizePrice, finishPrice, subtotal, total, discount: Math.round((subtotal - total) * 100) / 100 };
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Kenyan mobile numbers M-Pesa accepts: 07xx/01xx, 2547xx/2541xx, +254… */
export const isKenyanMobile = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return /^(?:254|0)?[17]\d{8}$/.test(digits);
};

export type FieldErrors = Partial<Record<keyof CheckoutForm, string>>;

export const validatePrint = (photo: CheckoutPhoto | null, form: CheckoutForm): FieldErrors => {
  const errors: FieldErrors = {};
  const pricedSizes = (photo?.sizes || []).filter(hasSizePrice);
  if (pricedSizes.length && !hasSizePrice(form.size)) errors.size = "Choose a print size.";
  return errors;
};

export const validateDetails = (form: CheckoutForm, pickupLocations: PickupLocation[]): FieldErrors => {
  const errors: FieldErrors = {};
  if (!form.name.trim()) errors.name = "Enter your full name.";
  if (!EMAIL.test(form.email.trim())) errors.email = "Enter a valid email address.";
  if (form.phone.replace(/\D/g, "").length < 9) errors.phone = "Enter a phone number we can reach you on.";
  if (form.deliveryType === "delivery") {
    if (!form.address.trim()) errors.address = "Enter the delivery address.";
    if (!form.city.trim()) errors.city = "Enter the city or region.";
    if (!form.country.trim()) errors.country = "Enter the country.";
  } else if (!pickupLocations.some((location) => String(location.id) === form.pickupLocationId)) {
    errors.pickupLocationId = "Choose a pickup location.";
  }
  return errors;
};

export const validatePayment = (form: CheckoutForm): FieldErrors => {
  const errors: FieldErrors = {};
  if (!form.paymentMethod) errors.paymentMethod = "Choose how you'd like to pay.";
  if (form.paymentMethod === "mpesa" && !isKenyanMobile(form.phone)) {
    errors.phone = "M-Pesa needs a Kenyan mobile number, e.g. 0712 345 678.";
  }
  return errors;
};

/* ── Reading loosely-shaped API responses ─────────────────────────────── */

const recordCandidates = (payload: unknown): Array<Record<string, unknown>> => {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return [];
  const record = payload as Record<string, unknown>;
  const candidates = [record];
  for (const key of ["order", "data"]) {
    const nested = record[key];
    if (nested && typeof nested === "object" && !Array.isArray(nested)) {
      candidates.push(nested as Record<string, unknown>);
    }
  }
  return candidates;
};

export const getOrderId = (payload: unknown): string | undefined => {
  for (const record of recordCandidates(payload)) {
    const direct = record.order_id ?? record.orderId ?? record.id;
    if (typeof direct === "string" || typeof direct === "number") return String(direct);
  }
  return undefined;
};

export const getPayPalOrderId = (payload: unknown): string | undefined => {
  for (const record of recordCandidates(payload)) {
    const value = record.paypal_order_id ?? record.paypalOrderId;
    if (typeof value === "string" && value.trim()) return value;
  }
  return undefined;
};

export const getField = (record: Record<string, unknown> | null, keys: string[]) => {
  if (!record) return undefined;
  for (const key of keys) {
    const value = record[key];
    if (value !== null && value !== undefined && value !== "") return value;
  }
  return undefined;
};

export const normalizePhotoResponse = (payload: unknown): CheckoutPhoto | null => {
  if (!payload || typeof payload !== "object") return null;
  const record = payload as Record<string, unknown>;
  const nested = record.photo || record.data;
  if (nested && typeof nested === "object" && !Array.isArray(nested)) return nested as CheckoutPhoto;
  return record as unknown as CheckoutPhoto;
};
