
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";
const API_TOKEN = process.env.NEXT_PUBLIC_API_TOKEN;
export const IMAGE_BASE = process.env.NEXT_PUBLIC_IMAGE_BASE_URL || `${API_BASE}/uploads`;

export const fetchPhotos = async () => {
  const headers: Record<string, string> = {};
  const storedToken = typeof window !== "undefined" ? window.localStorage.getItem("authToken") : null;
  const token = API_TOKEN || storedToken;

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  // Use local API route to avoid CORS issues
  const response = await fetch('/api/photos', {
    headers,
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch photos: ${response.status} ${response.statusText}`);
  }

  return response.json();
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