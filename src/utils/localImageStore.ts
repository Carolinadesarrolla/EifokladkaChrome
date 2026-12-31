import { LocalWallpaperItem } from '../types/app';

const DB_NAME = 'eifokladka_media_v1';
const STORE_NAME = 'wallpapers';

export const MAX_LOCAL_IMAGE_BYTES = 15 * 1024 * 1024; // 15 MB per local wallpaper

const SAFE_RASTER_DATA_PREFIX_RE =
  /^data:image\/(png|jpeg|jpg|webp|avif|gif|bmp);base64,/i;

export function isSafeLocalWallpaperDataUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  if (!SAFE_RASTER_DATA_PREFIX_RE.test(trimmed)) return false;
  return trimmed.length > 32 && trimmed.length <= Math.ceil(MAX_LOCAL_IMAGE_BYTES * 1.4);
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onclose = () => {
          dbPromise = null;
        };
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => {
        dbPromise = null;
        resolve(null);
      };
    } catch {
      dbPromise = null;
      resolve(null);
    }
  });
  return dbPromise;
}

export async function putLocalWallpaper(item: LocalWallpaperItem): Promise<boolean> {
  if (!item?.id || !isSafeLocalWallpaperDataUrl(item.dataUrl)) return false;
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(item);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      dbPromise = null;
      resolve(false);
    }
  });
}

/**
 * Stores multiple local wallpapers in a single IndexedDB write transaction
 * to avoid per-file open/commit overhead when importing folders.
 */
export async function putLocalWallpapersBatch(items: LocalWallpaperItem[]): Promise<LocalWallpaperItem[]> {
  const valid = items.filter((item) => Boolean(item?.id) && isSafeLocalWallpaperDataUrl(item.dataUrl));
  if (valid.length === 0) return [];
  const db = await openDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      for (const item of valid) {
        store.put(item);
      }
      tx.oncomplete = () => resolve(valid);
      tx.onerror = () => resolve([]);
    } catch {
      dbPromise = null;
      resolve([]);
    }
  });
}

export async function deleteLocalWallpaper(id: string): Promise<boolean> {
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      dbPromise = null;
      resolve(false);
    }
  });
}

export async function getAllLocalWallpapers(): Promise<LocalWallpaperItem[]> {
  const db = await openDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? (req.result as LocalWallpaperItem[]) : [];
        resolve(rows.filter((r) => r && r.id && isSafeLocalWallpaperDataUrl(r.dataUrl)));
      };
      req.onerror = () => resolve([]);
    } catch {
      dbPromise = null;
      resolve([]);
    }
  });
}

export async function clearLocalWallpapers(): Promise<void> {
  const db = await openDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      dbPromise = null;
      resolve();
    }
  });
}

/**
 * Strips heavy base64 dataURLs from localGallery & localDataUrl before persisting JSON
 * to localStorage / browser.storage.local or Undo snapshots so quota and RAM stay minimal.
 */
export function stripInlineImageData<
  T extends { background: { localDataUrl: string; localGallery?: LocalWallpaperItem[] } },
>(settings: T): T {
  const gallery = settings.background.localGallery || [];
  const hasGallery = gallery.length > 0;
  return {
    ...settings,
    background: {
      ...settings.background,
      localDataUrl: hasGallery
        ? ''
        : settings.background.localDataUrl && settings.background.localDataUrl.length < 180_000
          ? settings.background.localDataUrl
          : '',
      localGallery: gallery.map((item) => ({
        id: item.id,
        name: item.name,
        dataUrl: '',
      })),
    },
  };
}
