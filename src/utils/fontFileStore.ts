export interface StoredFontBlob {
  id: string;
  name: string;
  format: string;
  dataUrl: string;
}

const DB_NAME = 'eifokladka_fonts_v1';
const STORE_NAME = 'fonts';

export const MAX_CUSTOM_FONT_BYTES = 8 * 1024 * 1024; // 8 MB per uploaded font file

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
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

/**
 * Verifies the uploaded file's binary magic bytes match a valid font container
 * (WOFF2, WOFF, TrueType, OpenType, or TrueType Collection) and stays within size limits.
 */
export async function validateFontFile(file: File): Promise<boolean> {
  if (!file || file.size < 16 || file.size > MAX_CUSTOM_FONT_BYTES) return false;
  if (!/\.(ttf|otf|woff2?)$/i.test(file.name)) return false;
  try {
    const header = new Uint8Array(await file.slice(0, 4).arrayBuffer());
    if (header.length < 4) return false;
    const tag = String.fromCharCode(header[0], header[1], header[2], header[3]);
    if (tag === 'wOF2' || tag === 'wOFF' || tag === 'OTTO' || tag === 'true' || tag === 'ttcf') {
      return true;
    }
    // Standard TrueType sfnt version 0x00010000
    if (header[0] === 0x00 && header[1] === 0x01 && header[2] === 0x00 && header[3] === 0x00) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function putCustomFontFile(entry: StoredFontBlob): Promise<boolean> {
  if (!entry?.id || !entry?.dataUrl) return false;
  const db = await openDb();
  if (!db) return false;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(entry);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch {
      dbPromise = null;
      resolve(false);
    }
  });
}

export async function deleteCustomFontFile(id: string): Promise<boolean> {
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

export async function getAllCustomFontFiles(): Promise<StoredFontBlob[]> {
  const db = await openDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const rows = Array.isArray(req.result) ? (req.result as StoredFontBlob[]) : [];
        resolve(rows.filter((r) => r && r.id && r.dataUrl));
      };
      req.onerror = () => resolve([]);
    } catch {
      dbPromise = null;
      resolve([]);
    }
  });
}

export async function clearCustomFontFiles(): Promise<void> {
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

export function inferFontFormat(fileName: string): string {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.woff2')) return 'woff2';
  if (lower.endsWith('.woff')) return 'woff';
  if (lower.endsWith('.otf')) return 'opentype';
  return 'truetype';
}
