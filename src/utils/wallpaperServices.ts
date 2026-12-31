import { PicsumOptions, PreloadedWallpaper, UnsplashOptions } from '../types/app';
import { safeUrl } from './storage';

export interface FetchedWallpaper {
  url: string;
  author: string;
  authorUrl?: string;
}

const API_FETCH_TIMEOUT_MS = 12_000;

function safeHttpsUrl(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const validated = safeUrl(raw);
  if (!validated) return null;
  return validated.startsWith('https://') ? validated : null;
}

async function fetchWithTimeout(input: string, init: RequestInit = {}): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), API_FETCH_TIMEOUT_MS);
  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal,
      referrerPolicy: 'no-referrer',
    });
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Warms the browser image cache for a URL so switching wallpapers renders instantaneously
 * with zero black screen. Resolves quietly on error.
 */
export function preloadImageUrl(url: string): Promise<boolean> {
  return new Promise((resolve) => {
    const valid = safeUrl(url);
    if (!valid || typeof Image === 'undefined') {
      resolve(false);
      return;
    }
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      img.onload = null;
      img.onerror = null;
      resolve(ok);
    };
    const timer = window.setTimeout(() => finish(false), API_FETCH_TIMEOUT_MS);
    img.onload = () => {
      window.clearTimeout(timer);
      finish(true);
    };
    img.onerror = () => {
      window.clearTimeout(timer);
      finish(false);
    };
    img.src = valid;
  });
}

/**
 * Fetches a random photo from Unsplash API GET /photos/random
 * strictly following the OpenAPI spec and validating all returned URLs.
 */
export async function fetchUnsplashBatch(
  opts: UnsplashOptions,
  count: number = 1
): Promise<PreloadedWallpaper[]> {
  const key = opts.accessKey.trim();
  if (!key) {
    throw new Error('Missing Unsplash Access Key');
  }

  const safeCount = Math.max(1, Math.min(30, Math.round(count)));
  const params = new URLSearchParams();
  params.set('orientation', opts.orientation || 'landscape');
  params.set('content_filter', opts.contentFilter || 'low');
  if (safeCount > 1) {
    params.set('count', String(safeCount));
  }

  if (opts.filterMode === 'collections' && opts.collections.trim()) {
    params.set('collections', opts.collections.trim());
  } else if (opts.filterMode === 'query' && opts.query.trim()) {
    params.set('query', opts.query.trim());
  }

  if (opts.topics.trim()) {
    params.set('topics', opts.topics.trim());
  }
  if (opts.username.trim()) {
    params.set('username', opts.username.trim().replace(/^@/, ''));
  }
  if (opts.featured) {
    params.set('featured', 'true');
  }

  const res = await fetchWithTimeout(
    `https://api.unsplash.com/photos/random?${params.toString()}`,
    {
      headers: {
        Authorization: `Client-ID ${key}`,
        'Accept-Version': 'v1',
      },
    }
  );

  if (!res.ok) {
    throw new Error(`Unsplash HTTP ${res.status}`);
  }

  type UnsplashItem = {
    urls?: { full?: string; regular?: string };
    user?: { name?: string; links?: { html?: string } };
  };

  const json = (await res.json()) as UnsplashItem | UnsplashItem[];
  const items = Array.isArray(json) ? json : [json];

  const mapped: PreloadedWallpaper[] = items
    .map((data) => {
      const url = safeHttpsUrl(data?.urls?.regular) || safeHttpsUrl(data?.urls?.full);
      if (!url) return null;
      const authorUrl = safeHttpsUrl(data?.user?.links?.html) || 'https://unsplash.com';
      return {
        url,
        author: typeof data?.user?.name === 'string' ? data.user.name.slice(0, 100) : '',
        authorUrl,
        source: 'unsplash' as const,
        createdAt: Date.now(),
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  if (mapped.length === 0) {
    throw new Error('No image URLs returned by Unsplash');
  }

  return mapped;
}

export async function fetchUnsplashRandom(opts: UnsplashOptions): Promise<FetchedWallpaper> {
  const batch = await fetchUnsplashBatch(opts, 1);
  return {
    url: batch[0].url,
    author: batch[0].author,
    authorUrl: batch[0].authorUrl,
  };
}

/**
 * Builds or fetches one or more photos from Picsum Photos (https://picsum.photos/).
 */
export async function fetchPicsumBatch(
  opts: PicsumOptions,
  count: number = 1
): Promise<PreloadedWallpaper[]> {
  const safeCount = Math.max(1, Math.min(20, Math.round(count)));
  const w = Math.max(200, Math.min(3840, Math.round(opts.width || 1920)));
  const h = Math.max(200, Math.min(2160, Math.round(opts.height || 1080)));
  const ext = opts.format === 'jpg' ? '.jpg' : '.webp';

  const query = new URLSearchParams();
  if (opts.grayscale) {
    query.set('grayscale', '');
  }
  if (opts.blur && opts.blur >= 1 && opts.blur <= 10) {
    query.set('blur', String(Math.round(opts.blur)));
  }

  const buildSuffix = (salt?: string) => {
    const q = new URLSearchParams(query);
    if (salt) {
      q.set('random', salt);
    }
    const raw = q.toString().replace(/grayscale=/g, 'grayscale');
    return raw ? `?${raw}` : '';
  };

  if (opts.mode === 'list') {
    const page = Math.max(1, Math.round(opts.listPage || 1));
    const limit = Math.max(1, Math.min(100, Math.round(opts.listLimit || 30)));
    const res = await fetchWithTimeout(`https://picsum.photos/v2/list?page=${page}&limit=${limit}`);
    if (!res.ok) {
      throw new Error(`Picsum HTTP ${res.status}`);
    }
    const list = (await res.json()) as {
      id: string;
      author: string;
      url?: string;
    }[];
    if (!Array.isArray(list) || list.length === 0) {
      throw new Error('Picsum list returned empty');
    }
    // Fisher-Yates partial shuffle for unbiased random selection
    const copy = [...list];
    const take = Math.min(safeCount, copy.length);
    for (let i = 0; i < take; i++) {
      const j = i + Math.floor(Math.random() * (copy.length - i));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy.slice(0, take).map((picked) => ({
      url: `https://picsum.photos/id/${encodeURIComponent(String(picked.id || ''))}/${w}/${h}${ext}${buildSuffix()}`,
      author:
        typeof picked.author === 'string' && picked.author.trim()
          ? picked.author.trim().slice(0, 100)
          : 'Picsum Photos',
      authorUrl: safeHttpsUrl(picked.url) || 'https://picsum.photos',
      source: 'picsum',
      createdAt: Date.now(),
    }));
  }

  if (opts.mode === 'seed' && opts.seed.trim()) {
    const base = opts.seed.trim();
    const results: PreloadedWallpaper[] = [];
    for (let i = 0; i < safeCount; i++) {
      const seedVal = i === 0 && safeCount === 1 ? base : `${base}-${Date.now().toString(36)}-${i}`;
      results.push({
        url: `https://picsum.photos/seed/${encodeURIComponent(seedVal)}/${w}/${h}${ext}${buildSuffix()}`,
        author: 'Picsum Photos',
        authorUrl: 'https://picsum.photos',
        source: 'picsum',
        createdAt: Date.now(),
      });
    }
    return results;
  }

  if (opts.mode === 'id' && opts.imageId.trim()) {
    return [
      {
        url: `https://picsum.photos/id/${encodeURIComponent(opts.imageId.trim())}/${w}/${h}${ext}${buildSuffix()}`,
        author: 'Picsum Photos',
        authorUrl: 'https://picsum.photos',
        source: 'picsum',
        createdAt: Date.now(),
      },
    ];
  }

  const results: PreloadedWallpaper[] = [];
  const baseTs = Date.now();
  for (let i = 0; i < safeCount; i++) {
    const salt = `${baseTs}-${i}-${Math.floor(Math.random() * 100000)}`;
    results.push({
      url: `https://picsum.photos/${w}/${h}${ext}${buildSuffix(salt)}`,
      author: 'Picsum Photos',
      authorUrl: 'https://picsum.photos',
      source: 'picsum',
      createdAt: Date.now(),
    });
  }
  return results;
}

export async function fetchPicsumPhoto(opts: PicsumOptions): Promise<FetchedWallpaper> {
  const batch = await fetchPicsumBatch(opts, 1);
  return {
    url: batch[0].url,
    author: batch[0].author,
    authorUrl: batch[0].authorUrl,
  };
}
