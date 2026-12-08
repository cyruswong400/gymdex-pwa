import type { AppSettings, Exercise } from '../types';

export const THUMB_CACHE_NAME = 'gymdex-thumbs-v1';
export const GIF_CACHE_NAME = 'gymdex-gifs-v1';

const APP_BASE = import.meta.env.BASE_URL || '/';
const JSDELIVR_BASE = 'https://cdn.jsdelivr.net/gh/hasaneyldrm/exercises-dataset@main';
const REMOTE_REPO_BASE = 'https://raw.githubusercontent.com/hasaneyldrm/exercises-dataset/main';
const BACKUP_FORK_BASE = 'https://cdn.jsdelivr.net/gh/Aleyhan/exercises-dataset@main';
const MEDIA_BASE = ((import.meta.env.VITE_MEDIA_BASE as string | undefined) || '').replace(/\/$/, '');

export function getPrimaryThumbUrl(img: string): string {
  if (MEDIA_BASE) return `${MEDIA_BASE}/images/${img}`;
  return `${APP_BASE}media/images/${img}`;
}

export function getPrimaryGifUrl(gif: string): string {
  if (MEDIA_BASE) return `${MEDIA_BASE}/videos/${gif}`;
  return `${APP_BASE}media/videos/${gif}`;
}

/**
 * Returns an ordered list of fast, resilient candidate media URLs.
 * Uses jsDelivr global edge CDN first (fast on Asia/HK/TW 5G), cascading cleanly
 * to GitHub Raw -> Fork CDN -> ExerciseDB CDN if any host stalls or fails.
 */
export function getMediaCandidates(
  ex: Exercise,
  mode: 'thumb' | 'gif',
  settings: AppSettings
): string[] {
  const urls: string[] = [];
  const pushUnique = (u: string) => {
    if (u && !urls.includes(u)) urls.push(u);
  };

  if (mode === 'thumb') {
    if (ex.img) {
      pushUnique(getPrimaryThumbUrl(ex.img));
      pushUnique(`${JSDELIVR_BASE}/images/${ex.img}`);
      pushUnique(`${REMOTE_REPO_BASE}/images/${ex.img}`);
      pushUnique(`${BACKUP_FORK_BASE}/images/${ex.img}`);
    }
    if (ex.mid) {
      pushUnique(`https://static.exercisedb.dev/media/${ex.mid}.gif`);
    }
    return urls;
  }

  // Animated GIF mode:
  if (ex.gif) {
    pushUnique(getPrimaryGifUrl(ex.gif));
    pushUnique(`${JSDELIVR_BASE}/videos/${ex.gif}`);
  }
  if (ex.mid) {
    pushUnique(`https://static.exercisedb.dev/media/${ex.mid}.gif`);
  }
  if (ex.gif) {
    pushUnique(`${REMOTE_REPO_BASE}/videos/${ex.gif}`);
    pushUnique(`${BACKUP_FORK_BASE}/videos/${ex.gif}`);
  }
  if (ex.img) {
    pushUnique(getPrimaryThumbUrl(ex.img));
    pushUnique(`${JSDELIVR_BASE}/images/${ex.img}`);
  }

  void settings;
  return urls;
}

/**
 * Optional RapidAPI ExerciseDB HD GIF fetcher (360p / 720p) when user provides their own RapidAPI key.
 */
export async function fetchRapidApiGifBlobUrl(
  exerciseId: string,
  rapidApiKey: string,
  resolution: '180' | '360' | '720',
  signal?: AbortSignal
): Promise<string | null> {
  if (!rapidApiKey.trim()) return null;
  try {
    const url = `https://exercisedb.p.rapidapi.com/image?exerciseId=${encodeURIComponent(exerciseId)}&resolution=${resolution}`;
    const res = await fetch(url, {
      headers: {
        'x-rapidapi-key': rapidApiKey.trim(),
        'x-rapidapi-host': 'exercisedb.p.rapidapi.com',
      },
      signal,
    });
    if (!res.ok) return null;
    const blob = await res.blob();
    return URL.createObjectURL(blob);
  } catch {
    return null;
  }
}

/**
 * 1-tap offline pack downloader: caches all 1,324 JPG thumbnails (~11 MB)
 * into Cache Storage so even zero-signal basement gyms have crisp visuals.
 */
export async function precacheAllThumbnails(
  exercises: Exercise[],
  onProgress: (done: number, total: number) => void,
  signal?: AbortSignal
): Promise<{ cached: number; failed: number }> {
  if (!('caches' in window)) {
    throw new Error('此瀏覽器不支援離線 Cache Storage');
  }
  const cache = await caches.open(THUMB_CACHE_NAME);
  const urls = exercises.filter((e) => e.img).map((e) => getPrimaryThumbUrl(e.img));
  const total = urls.length;
  let done = 0;
  let failed = 0;

  const CONCURRENCY = 14;
  let cursor = 0;

  async function worker() {
    while (cursor < total) {
      if (signal?.aborted) return;
      const idx = cursor++;
      const url = urls[idx];
      try {
        const existing = await cache.match(url);
        if (!existing) {
          const res = await fetch(url, { signal, mode: 'cors' });
          if (res.ok) {
            await cache.put(url, res);
          } else {
            failed++;
          }
        }
      } catch {
        failed++;
      } finally {
        done++;
        if (done % 12 === 0 || done === total) {
          onProgress(done, total);
        }
      }
    }
  }

  await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
  return { cached: total - failed, failed };
}

export async function getOfflineCacheStats(): Promise<{ thumbs: number; gifs: number }> {
  if (!('caches' in window)) return { thumbs: 0, gifs: 0 };
  try {
    const [tCache, gCache] = await Promise.all([
      caches.open(THUMB_CACHE_NAME),
      caches.open(GIF_CACHE_NAME),
    ]);
    const [tKeys, gKeys] = await Promise.all([tCache.keys(), gCache.keys()]);
    return { thumbs: tKeys.length, gifs: gKeys.length };
  } catch {
    return { thumbs: 0, gifs: 0 };
  }
}

export async function clearMediaCaches(): Promise<void> {
  if (!('caches' in window)) return;
  await Promise.all([
    caches.delete(THUMB_CACHE_NAME),
    caches.delete(GIF_CACHE_NAME),
    caches.delete('gymdex-cdn-gifs-v1'),
    caches.delete('gymdex-hd-photos-v1'),
  ]);
}
