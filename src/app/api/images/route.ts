import { NextRequest, NextResponse } from 'next/server';
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import sharp from 'sharp';

/* Resizing image proxy used by SmartImage's loader.
   The upload server is slow (multi-MB originals can take 10s+), and the
   built-in /_next/image optimizer aborts upstream fetches after a hard-coded
   7s. This route waits longer, resizes to WebP once, caches the result on
   disk, and sends a long-lived Cache-Control so browsers/CDN reuse it. */

export const runtime = 'nodejs';
export const maxDuration = 60;

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "https://api.isoi-photography.co.ke";
const ALLOWED_PREFIXES = [
  `${API_BASE}/uploads/`,
  process.env.NEXT_PUBLIC_IMAGE_BASE_URL ? `${process.env.NEXT_PUBLIC_IMAGE_BASE_URL}/` : null,
].filter((p): p is string => Boolean(p));

const ORIGIN_TIMEOUT_MS = 55_000;
const CACHE_DIR = path.join(os.tmpdir(), 'isoi-image-cache');
// s-maxage lets Vercel's CDN keep the resized image too; max-age alone only
// caches it in each visitor's browser, so every new visitor re-ran the resize.
const CACHE_CONTROL = 'public, max-age=31536000, s-maxage=31536000, immutable';

// Concurrent requests share one fetch/resize per original and per variant.
const inflight = new Map<string, Promise<Buffer>>();

const hash = (value: string) => createHash('sha1').update(value).digest('hex');

const dedupe = (key: string, work: () => Promise<Buffer>) => {
  let job = inflight.get(key);
  if (!job) {
    job = work().finally(() => inflight.delete(key));
    inflight.set(key, job);
  }
  return job;
};

const writeCache = (file: string, data: Buffer) =>
  // Best effort: a read-only filesystem just means no disk cache.
  fs.mkdir(CACHE_DIR, { recursive: true })
    .then(() => fs.writeFile(file, data))
    .catch(() => {});

const readCache = (file: string) => fs.readFile(file).catch(() => null);

const fetchOriginal = async (url: string) => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(ORIGIN_TIMEOUT_MS),
    cache: 'no-store',
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch image: ${response.status}`);
  }
  return response;
};

// The origin sometimes drops the connection mid-transfer; reject short
// bodies so a truncated JPEG is never cached. One retry covers blips.
const downloadOriginal = async (url: string) => {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetchOriginal(url);
      const body = Buffer.from(await response.arrayBuffer());
      const expected = Number(response.headers.get('content-length'));
      if (expected && body.length !== expected) {
        throw new Error(`Truncated image: ${body.length}/${expected} bytes`);
      }
      return body;
    } catch (error) {
      lastError = error;
      if (error instanceof Error && error.name === 'TimeoutError') break;
    }
  }
  throw lastError;
};

// The slow part is downloading the original, so keep it: every other
// width of the same photo is then generated locally.
const originalCacheFile = (url: string) => path.join(CACHE_DIR, `orig-${hash(url)}`);

const getOriginal = (url: string) => {
  const file = originalCacheFile(url);
  return dedupe(file, async () => {
    const cached = await readCache(file);
    if (cached) return cached;
    const original = await downloadOriginal(url);
    writeCache(file, original);
    return original;
  });
};

const renderVariant = async (url: string, width: number, quality: number, file: string) => {
  try {
    const output = await sharp(await getOriginal(url))
      .rotate()
      .resize({ width, withoutEnlargement: true })
      .webp({ quality })
      .toBuffer();
    writeCache(file, output);
    return output;
  } catch (error) {
    // Drop a cached original sharp can't decode so the next request refetches.
    await fs.unlink(originalCacheFile(url)).catch(() => {});
    throw error;
  }
};

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const rawUrl = searchParams.get('url');

  if (!rawUrl) {
    return NextResponse.json({ error: 'Missing image URL' }, { status: 400 });
  }

  let imageUrl: string;
  try {
    imageUrl = new URL(rawUrl).href;
  } catch {
    return NextResponse.json({ error: 'Invalid image URL' }, { status: 400 });
  }

  // Ensure the image URL is from our trusted domain
  if (!ALLOWED_PREFIXES.some((prefix) => imageUrl.startsWith(prefix))) {
    return NextResponse.json({ error: 'Invalid image URL' }, { status: 400 });
  }

  try {
    // No width: pass the original through unchanged.
    if (!searchParams.has('w')) {
      const response = await fetchOriginal(imageUrl);
      return new NextResponse(await response.arrayBuffer(), {
        headers: {
          'Content-Type': response.headers.get('content-type') || 'image/jpeg',
          'Cache-Control': CACHE_CONTROL,
        },
      });
    }

    const width = Number(searchParams.get('w'));
    if (!Number.isInteger(width) || width < 16 || width > 3840) {
      return NextResponse.json({ error: 'Invalid width' }, { status: 400 });
    }
    const quality = Math.min(100, Math.max(30, Number(searchParams.get('q')) || 75));

    const file = path.join(CACHE_DIR, `${hash(`${imageUrl}|${width}|${quality}`)}.webp`);
    const headers = { 'Content-Type': 'image/webp', 'Cache-Control': CACHE_CONTROL };

    const cached = await readCache(file);
    if (cached) {
      return new NextResponse(new Uint8Array(cached), { headers });
    }

    const output = await dedupe(file, () => renderVariant(imageUrl, width, quality, file));
    return new NextResponse(new Uint8Array(output), { headers });
  } catch (error) {
    console.error('Error proxying image:', error);
    return NextResponse.json(
      { error: 'Failed to fetch image' },
      { status: 502 }
    );
  }
}
