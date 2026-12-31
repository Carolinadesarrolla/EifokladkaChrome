import { safeDataImageUrl, safeUrl } from './storage';

const IMAGE_EXT_RE = /\.(jpe?g|png|webp|avif|gif|bmp)$/i;

export function isImageFileName(name: string): boolean {
  return IMAGE_EXT_RE.test(name.trim());
}

/**
 * Normalizes a local filesystem path into a browser-friendly file:// URI
 * (or preserves validated http(s) / raster data URIs). Rejects unsafe schemes
 * such as javascript: or scriptable data:image/svg+xml.
 */
export function toLocalFileUrl(rawPath: string): string {
  const trimmed = rawPath.trim();
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) {
    return safeUrl(trimmed) || '';
  }
  if (/^data:/i.test(trimmed)) {
    return safeDataImageUrl(trimmed) || '';
  }
  if (/^(javascript|vbscript):/i.test(trimmed)) {
    return '';
  }
  if (/^(file|blob):\/\//i.test(trimmed)) {
    return trimmed;
  }
  let normalized = trimmed.replace(/\\/g, '/');
  if (/^[a-zA-Z]:\//.test(normalized)) {
    normalized = `/${normalized}`;
  }
  if (!normalized.startsWith('/')) {
    return '';
  }
  const encoded = normalized
    .split('/')
    .map((seg, i) => (i === 1 && /^[a-zA-Z]:$/.test(seg) ? seg : encodeURIComponent(seg)))
    .join('/');
  return `file://${encoded}`;
}

/**
 * Joins a folder path string with a relative file entry and returns a file:// URI.
 */
export function joinFolderEntryUrl(folderPath: string, entry: string): string {
  const base = folderPath.trim();
  const rel = entry.trim();
  if (!rel) return '';
  if (/^(file|blob|data|https?):/i.test(rel)) return toLocalFileUrl(rel);
  if (!base) return toLocalFileUrl(rel);
  const sep = base.includes('\\') && !base.includes('/') ? '\\' : '/';
  const cleanedBase = base.replace(/[\\/]+$/, '');
  const cleanedRel = rel.replace(/^[\\/]+/, '');
  return toLocalFileUrl(`${cleanedBase}${sep}${cleanedRel}`);
}
