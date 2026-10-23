// Pre-generates resized photos so the first visitor never waits on the slow
// upload server. Run after deploying or uploading new photos:
//   npm run warm-images -- https://your-site.com
const site = (process.argv[2] || "http://localhost:3000").replace(/\/$/, "");
const API = process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";
// Widths next/image picks most often for these layouts (phone → desktop retina).
const WIDTHS = [640, 750, 828, 1080, 1200, 1920, 2048, 3840];
const CONCURRENCY = 4;

const photos = await (await fetch(`${API}/photos`)).json();
const urls = photos
  .map((p) => p.url || (p.image_url ? `${API}/uploads/${p.image_url}` : ""))
  .filter(Boolean);

// Hero and lightbox use q=85, everything else the default q=75.
const jobs = urls.flatMap((url) =>
  WIDTHS.flatMap((w) => [75, 85].map((q) => `${site}/api/images?url=${encodeURIComponent(url)}&w=${w}&q=${q}`)),
);

let done = 0;
let failed = 0;
const worker = async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const res = await fetch(job).catch(() => null);
    if (!res?.ok) failed += 1;
    await res?.arrayBuffer();
    done += 1;
    if (done % 25 === 0) console.log(`${done} variants warmed…`);
  }
};

console.log(`Warming ${urls.length} photos × ${WIDTHS.length} widths on ${site}`);
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
console.log(`Done: ${done} variants, ${failed} failed`);
