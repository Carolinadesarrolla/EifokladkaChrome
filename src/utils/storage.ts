import { AppSettings, ShortcutSite } from '../types/app';
import { stripInlineImageData } from './localImageStore';

const STORAGE_KEY = 'eifokladka_settings_v1';
const STORAGE_META_KEY = 'eifokladka_settings_meta_v1';
const SYNC_CHANNEL_NAME = 'eifokladka_sync_v1';

export const TAB_INSTANCE_ID = `tab-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

interface SyncEnvelopeMeta {
  originTabId: string;
  updatedAt: number;
}

export type OptionalExtensionPermission = 'topSites' | 'search' | 'bookmarks';

export interface FirefoxSearchEngine {
  name: string;
  isDefault: boolean;
  favIconUrl?: string;
}

export interface FirefoxBookmarkLink {
  id: string;
  title: string;
  url: string;
}

export interface FirefoxBookmarkFolder {
  id: string;
  title: string;
  items: FirefoxBookmarkLink[];
}

interface BrowserTopSite {
  url: string;
  title?: string;
  favicon?: string;
}

interface BrowserSearchEngine {
  name: string;
  isDefault?: boolean;
  favIconUrl?: string;
}

interface BrowserBookmarkNode {
  id: string;
  title?: string;
  url?: string;
  type?: string;
  children?: BrowserBookmarkNode[];
}

interface StorageChangeItem {
  oldValue?: unknown;
  newValue?: unknown;
}

interface FirefoxBrowserApi {
  storage?: {
    local?: {
      get: (key: string | string[]) => Promise<Record<string, unknown>>;
      set: (obj: Record<string, unknown>) => Promise<void>;
    };
    onChanged?: {
      addListener: (
        cb: (changes: Record<string, StorageChangeItem>, areaName: string) => void
      ) => void;
      removeListener: (
        cb: (changes: Record<string, StorageChangeItem>, areaName: string) => void
      ) => void;
    };
  };
  permissions?: {
    contains: (perms: { permissions?: string[]; origins?: string[] }) => Promise<boolean>;
    request: (perms: { permissions?: string[]; origins?: string[] }) => Promise<boolean>;
    remove: (perms: { permissions?: string[]; origins?: string[] }) => Promise<boolean>;
  };
  tabs?: {
    create?: (props: { url?: string; active?: boolean }) => Promise<unknown>;
    update?: (props: { url?: string }) => Promise<unknown>;
  };
  topSites?: {
    get: (options?: { limit?: number; includeFavicon?: boolean }) => Promise<BrowserTopSite[]>;
  };
  search?: {
    get?: () => Promise<BrowserSearchEngine[]>;
    search?: (props: {
      query: string;
      engine?: string;
      disposition?: 'CURRENT_TAB' | 'NEW_TAB' | 'NEW_WINDOW';
    }) => Promise<unknown>;
  };
  bookmarks?: {
    getTree?: () => Promise<BrowserBookmarkNode[]>;
  };
}

function getBrowserApi(): FirefoxBrowserApi | null {
  const w = window as unknown as { browser?: FirefoxBrowserApi; chrome?: FirefoxBrowserApi };
  if (w.browser?.storage?.local) return w.browser;
  if (w.chrome?.storage?.local) return w.chrome;
  return null;
}

export function isExtensionEnvironment(): boolean {
  return Boolean(getBrowserApi()?.storage?.local);
}

export function safeDataImageUrl(raw?: string | null): string | null {
  if (!raw || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (/^data:image\/(png|jpeg|jpg|webp|gif|x-icon|vnd\.microsoft\.icon);base64,[a-z0-9+/=\s]+$/i.test(trimmed)) {
    return trimmed;
  }
  return null;
}

export async function hasPermission(perm: OptionalExtensionPermission): Promise<boolean> {
  const api = getBrowserApi();
  if (!api?.permissions?.contains) return false;
  try {
    return await api.permissions.contains({ permissions: [perm] });
  } catch {
    return false;
  }
}

export async function requestPermission(perm: OptionalExtensionPermission): Promise<boolean> {
  const api = getBrowserApi();
  if (!api?.permissions?.request) return false;
  try {
    return await api.permissions.request({ permissions: [perm] });
  } catch {
    return false;
  }
}

export async function removePermission(perm: OptionalExtensionPermission): Promise<boolean> {
  const api = getBrowserApi();
  if (!api?.permissions?.remove) return false;
  try {
    return await api.permissions.remove({ permissions: [perm] });
  } catch {
    return false;
  }
}

export async function hasHostPermission(origin: string): Promise<boolean> {
  const api = getBrowserApi();
  if (!api?.permissions?.contains) return false;
  try {
    return await api.permissions.contains({ origins: [origin] });
  } catch {
    return false;
  }
}

export async function requestHostPermission(origin: string): Promise<boolean> {
  const api = getBrowserApi();
  if (!api?.permissions?.request) return false;
  try {
    return await api.permissions.request({ origins: [origin] });
  } catch {
    return false;
  }
}

export async function removeHostPermission(origin: string): Promise<boolean> {
  const api = getBrowserApi();
  if (!api?.permissions?.remove) return false;
  try {
    return await api.permissions.remove({ origins: [origin] });
  } catch {
    return false;
  }
}

/**
 * Navigates to a validated http(s) URL using browser.tabs.create/update when running
 * as a Firefox extension (no "tabs" permission required for navigation).
 * Falls back to a safe anchor click / location.assign in web preview.
 */
export async function openUrlInTab(rawUrl: string, newTab = false): Promise<boolean> {
  const url = safeUrl(rawUrl);
  if (!url) return false;
  const api = getBrowserApi();
  try {
    if (newTab && api?.tabs?.create) {
      await api.tabs.create({ url, active: true });
      return true;
    }
    if (!newTab && api?.tabs?.update) {
      await api.tabs.update({ url });
      return true;
    }
  } catch {
    // Fall through to standard navigation
  }
  if (newTab) {
    const a = document.createElement('a');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
  } else {
    window.location.assign(url);
  }
  return true;
}

export async function loadSettings(): Promise<AppSettings | null> {
  try {
    const api = getBrowserApi();
    if (api?.storage?.local) {
      const result = await api.storage.local.get(STORAGE_KEY);
      if (result && result[STORAGE_KEY]) {
        return result[STORAGE_KEY] as AppSettings;
      }
      return null;
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AppSettings;
  } catch {
    return null;
  }
}

let lastLocalSaveAt = 0;

export async function saveSettings(settings: AppSettings): Promise<{ ok: boolean; error?: string }> {
  const sanitized = stripInlineImageData(settings);
  const meta: SyncEnvelopeMeta = {
    originTabId: TAB_INSTANCE_ID,
    updatedAt: Date.now(),
  };
  lastLocalSaveAt = meta.updatedAt;

  try {
    const api = getBrowserApi();
    if (api?.storage?.local) {
      await api.storage.local.set({
        [STORAGE_KEY]: sanitized,
        [STORAGE_META_KEY]: meta,
      });
      return { ok: true };
    }
    window.localStorage.setItem(STORAGE_META_KEY, JSON.stringify(meta));
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const bc = new BroadcastChannel(SYNC_CHANNEL_NAME);
        bc.postMessage({ meta, settings: sanitized });
        bc.close();
      } catch {
        // Ignore BroadcastChannel unavailability
      }
    }
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Storage quota exceeded';
    return { ok: false, error: msg };
  }
}

/**
 * Subscribes to live settings updates originating from OTHER open tabs/windows.
 * Ignores self-originated writes so saving never causes feedback loops.
 */
export function subscribeToExternalSettings(
  onExternalSettings: (incoming: AppSettings) => void
): () => void {
  let lastAppliedAt = lastLocalSaveAt;

  const deliverIfExternal = (incoming: unknown, meta?: Partial<SyncEnvelopeMeta> | null) => {
    if (!incoming || typeof incoming !== 'object') return;
    const candidate = incoming as AppSettings;
    if (!Array.isArray(candidate.widgets)) return;
    if (meta?.originTabId && meta.originTabId === TAB_INSTANCE_ID) return;
    const ts = typeof meta?.updatedAt === 'number' ? meta.updatedAt : Date.now();
    if (ts <= lastAppliedAt) return;
    lastAppliedAt = ts;
    onExternalSettings(candidate);
  };

  const api = getBrowserApi();
  const cleanups: Array<() => void> = [];

  if (api?.storage?.onChanged) {
    const onExtChange = (changes: Record<string, StorageChangeItem>, areaName: string) => {
      if (areaName !== 'local') return;
      const settingsChange = changes[STORAGE_KEY];
      if (!settingsChange?.newValue) return;
      const metaVal = changes[STORAGE_META_KEY]?.newValue as SyncEnvelopeMeta | undefined;
      deliverIfExternal(settingsChange.newValue, metaVal || null);
    };
    api.storage.onChanged.addListener(onExtChange);
    cleanups.push(() => {
      try {
        api.storage?.onChanged?.removeListener(onExtChange);
      } catch {
        // Ignore
      }
    });
  } else {
    const onWebStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const parsed = JSON.parse(e.newValue) as AppSettings;
        let meta: SyncEnvelopeMeta | null = null;
        const rawMeta = window.localStorage.getItem(STORAGE_META_KEY);
        if (rawMeta) {
          meta = JSON.parse(rawMeta) as SyncEnvelopeMeta;
        }
        deliverIfExternal(parsed, meta);
      } catch {
        // Ignore malformed cross-tab payloads
      }
    };
    window.addEventListener('storage', onWebStorage);
    cleanups.push(() => window.removeEventListener('storage', onWebStorage));

    if (typeof BroadcastChannel !== 'undefined') {
      try {
        const bc = new BroadcastChannel(SYNC_CHANNEL_NAME);
        bc.onmessage = (event: MessageEvent) => {
          const payload = event.data as { meta?: SyncEnvelopeMeta; settings?: AppSettings } | null;
          if (!payload?.settings) return;
          deliverIfExternal(payload.settings, payload.meta || null);
        };
        cleanups.push(() => bc.close());
      } catch {
        // Ignore BroadcastChannel errors
      }
    }
  }

  return () => {
    for (const fn of cleanups) fn();
  };
}

export async function loadFirefoxTopSites(limit = 8): Promise<ShortcutSite[] | null> {
  try {
    const api = getBrowserApi();
    if (!api?.topSites?.get) return null;
    const allowed = api.permissions?.contains
      ? await api.permissions.contains({ permissions: ['topSites'] })
      : true;
    if (!allowed) return null;
    const sites = await api.topSites.get({ limit, includeFavicon: true });
    if (!Array.isArray(sites) || sites.length === 0) return null;
    return sites
      .map((site, idx) => {
        const validUrl = safeUrl(site.url);
        if (!validUrl) return null;
        const localFavicon = safeDataImageUrl(site.favicon) || undefined;
        return {
          id: `ff-site-${idx}`,
          title: site.title?.trim() || getDomainLabel(validUrl),
          url: validUrl,
          favicon: localFavicon,
        } as ShortcutSite;
      })
      .filter((s): s is ShortcutSite => Boolean(s))
      .slice(0, limit);
  } catch {
    return null;
  }
}

export async function loadFirefoxSearchEngines(): Promise<FirefoxSearchEngine[] | null> {
  try {
    const api = getBrowserApi();
    if (!api?.search?.get) return null;
    const allowed = api.permissions?.contains
      ? await api.permissions.contains({ permissions: ['search'] })
      : true;
    if (!allowed) return null;
    const engines = await api.search.get();
    if (!Array.isArray(engines) || engines.length === 0) return null;
    return engines
      .filter((e) => e && typeof e.name === 'string' && e.name.trim())
      .map((e) => ({
        name: e.name.trim(),
        isDefault: Boolean(e.isDefault),
        favIconUrl: safeDataImageUrl(e.favIconUrl) || undefined,
      }));
  } catch {
    return null;
  }
}

export async function runFirefoxSearch(
  query: string,
  engineName?: string,
  openInNewTab = false
): Promise<boolean> {
  try {
    const api = getBrowserApi();
    if (!api?.search?.search) return false;
    const allowed = api.permissions?.contains
      ? await api.permissions.contains({ permissions: ['search'] })
      : true;
    if (!allowed) return false;
    await api.search.search({
      query,
      ...(engineName ? { engine: engineName } : {}),
      disposition: openInNewTab ? 'NEW_TAB' : 'CURRENT_TAB',
    });
    return true;
  } catch {
    return false;
  }
}

/**
 * Reads bookmark folders from Firefox using the optional `bookmarks` permission.
 * Returns null if outside Firefox extension or permission is not granted.
 */
export async function loadFirefoxBookmarkFolders(): Promise<FirefoxBookmarkFolder[] | null> {
  try {
    const api = getBrowserApi();
    if (!api?.bookmarks?.getTree) return null;
    const allowed = api.permissions?.contains
      ? await api.permissions.contains({ permissions: ['bookmarks'] })
      : true;
    if (!allowed) return null;

    const tree = await api.bookmarks.getTree();
    if (!Array.isArray(tree)) return null;

    const folders: FirefoxBookmarkFolder[] = [];
    const visit = (node: BrowserBookmarkNode, pathPrefix: string) => {
      if (!node || !Array.isArray(node.children)) return;
      const folderName = (node.title || '').trim();
      const nextPath =
        folderName && folderName !== 'root________'
          ? pathPrefix
            ? `${pathPrefix} / ${folderName}`
            : folderName
          : pathPrefix;

      const directLinks: FirefoxBookmarkLink[] = [];
      for (const child of node.children) {
        if (child.url) {
          const valid = safeUrl(child.url);
          if (valid) {
            directLinks.push({
              id: child.id || `bm-${directLinks.length}`,
              title: (child.title || '').trim() || getDomainLabel(valid),
              url: valid,
            });
          }
        } else if (Array.isArray(child.children)) {
          visit(child, nextPath);
        }
      }

      if (directLinks.length > 0) {
        folders.push({
          id: node.id || `folder-${folders.length}`,
          title: nextPath || folderName || 'Bookmarks',
          items: directLinks.slice(0, 80),
        });
      }
    };

    for (const root of tree) {
      visit(root, '');
    }
    return folders;
  } catch {
    return null;
  }
}

export function getDomainLabel(rawUrl: string): string {
  try {
    const u = new URL(rawUrl.startsWith('http') ? rawUrl : `https://${rawUrl}`);
    return u.hostname.replace(/^www\./, '').split('.')[0] || u.hostname;
  } catch {
    return rawUrl;
  }
}

export function safeUrl(rawUrl: string): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (/^(javascript|data|vbscript|file|blob):/i.test(trimmed)) return null;
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : /^[a-z0-9.-]+\.[a-z]{2,}(?:[/:?#]|$)/i.test(trimmed)
      ? `https://${trimmed}`
      : null;
  if (!candidate) return null;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.toString();
  } catch {
    return null;
  }
}
