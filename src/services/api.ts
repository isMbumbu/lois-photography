
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";
const API_TOKEN = process.env.NEXT_PUBLIC_API_TOKEN;
export const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || `${API_BASE}/uploads`;

export interface CreateOrderPayload {
  photo_id: number;
  customer_email: string;
  customer_phone: string;
  amount: number;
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
  const storedToken = typeof window !== "undefined" ? window.localStorage.getItem("authToken") : null;
  const token = API_TOKEN || storedToken;

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return headers;
};

export const fetchPhotos = async () => {
  const headers = getAuthHeaders();

  // Use local API route to avoid CORS issues
  const response = await fetch('/api/photos', {
    headers,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch photos: ${response.status} ${response.statusText}`);
  }

  return response.json();
};

export const fetchPhoto = async (id: string | number) => {
  const headers = getAuthHeaders();

  const response = await fetch(`/api/photos/${encodeURIComponent(String(id))}`, {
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
    const message = data?.message || data?.error || `Order request failed: ${response.status}`;
    throw new ApiRequestError(message, response.status, data);
  }

  return {
    ...data,
    order_http: response.status,
  };
};

export const getImageUrl = (path: string) => {
  if (!path) return "";
  const url = /^https?:\/\//i.test(path)
    ? path
    : `${IMAGE_BASE}/${path.replace(/^\/+/, "")}`;
  const encodedUrl = encodeURI(url);
  console.log('getImageUrl:', { path, url, encodedUrl });
  return encodedUrl;
};
