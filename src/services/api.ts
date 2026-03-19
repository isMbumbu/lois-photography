
const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export const fetchPhotos = async () => {
  const response = await fetch(`${BASE_URL}/photos`);
  return response.json();
};