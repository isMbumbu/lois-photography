const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";
const API_TOKEN = process.env.NEXT_PUBLIC_API_TOKEN;
export const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || `${API_BASE}/uploads`;

export interface CreateOrderPayload {
  photo_id: number;
  customer_email: string;
  customer_phone: string;
  amount: number;
  delivery_type?: "delivery" | "pickup";
  delivery_address?: string;
  delivery_city?: string;
  delivery_postal_code?: string;
  delivery_country?: string;
  pickup_location_id?: number | string;
  pickup_location_name?: string;
  payment_method?: string;
  customer_id?: number | string;
  customer_name?: string;
  size?: string;
  finish?: string;
  currency?: string;
  photo_title?: string;
  photo_category?: string;
  account_checkout?: boolean;
}

export interface OrderResult {
  order_http: number;
  order?: unknown;
  stk_response?: {
    ResponseCode?: string;
    CustomerMessage?: string;
    errorMessage?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
}

export class ApiRequestError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    this.payload = payload;
  }
}

const getAuthHeaders = () => {
  const headers: Record<string, string> = {};
  const storedToken =
    typeof window !== "undefined" ? window.localStorage.getItem("authToken") : null;
  const token = API_TOKEN || storedToken;
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
};

/* ─── In-memory photo cache ───────────────────────────────────────────────────
   All components (Navbar, Gallery, FineArtPrints) share one in-flight Promise,
   so only ONE network request fires per page load. Reused for 60 s; cleared on
   error so the next caller retries automatically.
──────────────────────────────────────────────────────────────────────────── */
const CACHE_TTL = 60_000;
let _photosCache: Promise<unknown> | null = null;
let _photosCacheTime = 0;

export const fetchPhotos = async () => {
  const now = Date.now();
  if (_photosCache && now - _photosCacheTime < CACHE_TTL) return _photosCache;

  const headers = getAuthHeaders();

  // Call the external API directly — it already sends Access-Control-Allow-Origin: *
  // so no Next.js proxy route is needed, and we avoid server-side timeout issues.
  _photosCache = fetch(`${API_BASE}/photos`, { headers }).then(async (response) => {
    if (!response.ok) {
      _photosCache = null;
      throw new Error(`Failed to fetch photos: ${response.status} ${response.statusText}`);
    }
    return response.json();
  });

  _photosCacheTime = now;
  return _photosCache;
};

export const invalidatePhotosCache = () => {
  _photosCache = null;
  _photosCacheTime = 0;
};

export const fetchPhoto = async (id: string | number) => {
  const headers = getAuthHeaders();

  // Also call the external API directly for single-photo fetches.
  const response = await fetch(`${API_BASE}/photos/${encodeURIComponent(String(id))}`, {
    headers,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch photo: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

export const createOrder = async (payload: CreateOrderPayload): Promise<OrderResult> => {
  const response = await fetch("/api/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.error || data?.message || `Order request failed: ${response.status}`;
    throw new ApiRequestError(message, response.status, data);
  }

  return {
    ...data,
    order_http: response.status,
  };
};

export interface InquiryPayload {
  name: string;
  email: string;
  phone?: string;
  topic: "print" | "commission" | "order" | "other";
  order_id?: string;
  message: string;
  website?: string; // honeypot, always empty for real visitors
}

/** Sends the contact form to the API, which emails the shop. */
export const submitInquiry = async (payload: InquiryPayload) => {
  const response = await fetch(`${API_BASE}/inquiries`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new ApiRequestError(data?.error || `Request failed: ${response.status}`, response.status, data);
  }
  return data as { success: boolean; delivered?: boolean };
};

export type PaymentMethodsAvailable = { mpesa: boolean; paypal: boolean; stripe?: boolean };

/** Which payment methods are set up on the server. If the check fails, assume all are. */
export const fetchPaymentMethods = async (): Promise<PaymentMethodsAvailable> => {
  try {
    const response = await fetch(`${API_BASE}/payments/methods`, { cache: "no-store" });
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    return { mpesa: data?.mpesa !== false, paypal: data?.paypal !== false, stripe: Boolean(data?.stripe) };
  } catch {
    return { mpesa: true, paypal: true };
  }
};

export const fetchPickupLocations = async () => {
  const response = await fetch("/api/pickup-locations", {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
    },
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.message || data?.error || `Pickup locations request failed: ${response.status}`;
    throw new ApiRequestError(message, response.status, data);
  }

  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.locations)) return data.locations;
  if (Array.isArray(data?.pickup_locations)) return data.pickup_locations;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};


export const getImageUrl = (path: string): string => {
  if (!path) return "";
  const url = /^https?:\/\//i.test(path)
    ? path
    : `${IMAGE_BASE}/${path.replace(/^\/+/, "")}`;
  return encodeURI(url);
};
