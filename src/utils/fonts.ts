import {
  AppLanguage,
  BuiltinFontId,
  CustomFontMix,
  CustomUserFont,
  WidgetFontFamily,
} from '../types/app';
import { StoredFontBlob } from './fontFileStore';

// Import Vite-resolved local woff2 asset URLs so custom unicode-range font mixes work 100% offline
import kalam300 from '@fontsource/kalam/files/kalam-latin-300-normal.woff2?url';
import kalam400 from '@fontsource/kalam/files/kalam-latin-400-normal.woff2?url';
import kalam700 from '@fontsource/kalam/files/kalam-latin-700-normal.woff2?url';
import comfortaaLatin400 from '@fontsource/comfortaa/files/comfortaa-latin-400-normal.woff2?url';
import comfortaaLatin500 from '@fontsource/comfortaa/files/comfortaa-latin-500-normal.woff2?url';
import comfortaaLatin700 from '@fontsource/comfortaa/files/comfortaa-latin-700-normal.woff2?url';
import comfortaaCyr400 from '@fontsource/comfortaa/files/comfortaa-cyrillic-400-normal.woff2?url';
import comfortaaCyr500 from '@fontsource/comfortaa/files/comfortaa-cyrillic-500-normal.woff2?url';
import comfortaaCyr700 from '@fontsource/comfortaa/files/comfortaa-cyrillic-700-normal.woff2?url';
import comfortaaCyrExt400 from '@fontsource/comfortaa/files/comfortaa-cyrillic-ext-400-normal.woff2?url';
import comfortaaCyrExt700 from '@fontsource/comfortaa/files/comfortaa-cyrillic-ext-700-normal.woff2?url';
import montserratLatin400 from '@fontsource/montserrat-alternates/files/montserrat-alternates-latin-400-normal.woff2?url';
import montserratLatin500 from '@fontsource/montserrat-alternates/files/montserrat-alternates-latin-500-normal.woff2?url';
import montserratLatin700 from '@fontsource/montserrat-alternates/files/montserrat-alternates-latin-700-normal.woff2?url';
import montserratCyr400 from '@fontsource/montserrat-alternates/files/montserrat-alternates-cyrillic-400-normal.woff2?url';
import montserratCyr500 from '@fontsource/montserrat-alternates/files/montserrat-alternates-cyrillic-500-normal.woff2?url';
import montserratCyr700 from '@fontsource/montserrat-alternates/files/montserrat-alternates-cyrillic-700-normal.woff2?url';
import playfairLatin400 from '@fontsource/playfair-display/files/playfair-display-latin-400-normal.woff2?url';
import playfairLatin700 from '@fontsource/playfair-display/files/playfair-display-latin-700-normal.woff2?url';
import playfairCyr400 from '@fontsource/playfair-display/files/playfair-display-cyrillic-400-normal.woff2?url';
import playfairCyr700 from '@fontsource/playfair-display/files/playfair-display-cyrillic-700-normal.woff2?url';

export const EXTENSION_DEFAULT_FONT_STACK =
  "'KalamDigits', 'ComfortaaCyrillic', 'Montserrat Alternates', sans-serif";

export const BUILTIN_FONT_CSS: Record<BuiltinFontId, string> = {
  comfortaa: "'Comfortaa', sans-serif",
  kalam: "'Kalam', cursive, sans-serif",
  montserrat: "'Montserrat Alternates', sans-serif",
  playfair: "'Playfair Display', Georgia, serif",
  mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
  system: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
};

export const FONT_WEIGHT_OPTIONS = [300, 400, 600, 700] as const;

export const UNICODE_RANGE_PRESETS: {
  id: string;
  label: Record<AppLanguage, string>;
  sample: string;
  range: string;
}[] = [
  {
    id: 'digits',
    label: {
      es: 'Números y signos',
      en: 'Digits & signs',
      ru: 'Цифры и знаки',
      pl: 'Cyfry i znaki',
      de: 'Ziffern & Zeichen',
      pt: 'Números e sinais',
    },
    sample: '0–9 , . % :',
    range: 'U+0030-0039, U+002C, U+002E, U+0025, U+003A',
  },
  {
    id: 'latin',
    label: {
      es: 'Latino (ES/EN/DE/PL/PT)',
      en: 'Latin (ES/EN/DE/PL/PT)',
      ru: 'Латиница',
      pl: 'Łaciński',
      de: 'Lateinisch',
      pt: 'Latino',
    },
    sample: 'A–Z ñ ä ß ł ã',
    range: 'U+0000-024F, U+1E00-1EFF',
  },
  {
    id: 'cyrillic',
    label: {
      es: 'Cirílico (RU)',
      en: 'Cyrillic (RU)',
      ru: 'Кириллица',
      pl: 'Cyrylica',
      de: 'Kyrillisch',
      pt: 'Cirílico',
    },
    sample: 'А–Я ё ї ґ',
    range: 'U+0400-052F, U+1C80-1C8A, U+20B4, U+2DE0-2DFF, U+A640-A69F',
  },
  {
    id: 'punctuation',
    label: {
      es: 'Puntuación general',
      en: 'General punctuation',
      ru: 'Пунктуация',
      pl: 'Interpunkcja',
      de: 'Satzzeichen',
      pt: 'Pontuação',
    },
    sample: '– — « » … ·',
    range: 'U+2000-206F, U+00A0-00BF',
  },
  {
    id: 'currency',
    label: {
      es: 'Moneda y símbolos',
      en: 'Currency & symbols',
      ru: 'Валюта и символы',
      pl: 'Waluty i symbole',
      de: 'Währung & Symbole',
      pt: 'Moeda e símbolos',
    },
    sample: '€ $ £ ¥ ° © ®',
    range: 'U+20A0-20CF, U+00A2-00A9, U+00AE, U+00B0, U+2122',
  },
  {
    id: 'mathArrows',
    label: {
      es: 'Flechas y mates',
      en: 'Arrows & math',
      ru: 'Стрелки и математика',
      pl: 'Strzałki i matematyka',
      de: 'Pfeile & Mathe',
      pt: 'Setas e matemática',
    },
    sample: '← → ↑ ↓ ± × ÷ ∞',
    range: 'U+2190-21FF, U+2200-22FF',
  },
  {
    id: 'emoji',
    label: {
      es: 'Símbolos y emojis',
      en: 'Symbols & emojis',
      ru: 'Символы и эмодзи',
      pl: 'Symbole i emoji',
      de: 'Symbole & Emojis',
      pt: 'Símbolos e emojis',
    },
    sample: '★ ♥ ✨ ☀ ☾',
    range: 'U+2600-27BF, U+1F300-1FAFF',
  },
  {
    id: 'all',
    label: {
      es: 'Todo',
      en: 'All characters',
      ru: 'Все символы',
      pl: 'Wszystko',
      de: 'Alle',
      pt: 'Tudo',
    },
    sample: '*',
    range: '',
  },
];

export const BUILTIN_FONT_OPTIONS: {
  id: BuiltinFontId;
  label: string;
  previewSample: string;
}[] = [
  { id: 'comfortaa', label: 'Comfortaa', previewSample: 'Comfortaa · 123' },
  { id: 'kalam', label: 'Kalam', previewSample: 'Kalam · 123' },
  { id: 'montserrat', label: 'Montserrat Alternates', previewSample: 'Montserrat · 123' },
  { id: 'playfair', label: 'Playfair Display', previewSample: 'Playfair · 123' },
  { id: 'mono', label: 'Monospace', previewSample: 'Mono · 123' },
  { id: 'system', label: 'System UI', previewSample: 'System · 123' },
];

export function getCustomMixFamilyName(mixId: string): string {
  return `EifokladkaMix_${mixId.replace(/[^a-zA-Z0-9_]/g, '_')}`;
}

export function sanitizeCssFontFamily(raw: string): string {
  return String(raw || '')
    .replace(/['"\\;{}\n\r<>()]/g, '')
    .trim()
    .slice(0, 80);
}

function sanitizeFontFormat(raw: string | undefined): string {
  const allowed = new Set(['woff2', 'woff', 'truetype', 'opentype']);
  const v = (raw || '').toLowerCase().trim();
  return allowed.has(v) ? v : 'truetype';
}

const FONT_DATA_HEADER_RE =
  /^data:(font\/(?:woff2?|ttf|otf|sfnt)|application\/(?:font-woff2?|x-font-(?:woff|ttf|otf|truetype|opentype)|octet-stream));base64,/i;

function isValidFontDataUrl(raw: string | undefined): raw is string {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  const match = FONT_DATA_HEADER_RE.exec(trimmed);
  if (!match) return false;
  const payloadStart = match[0].length;
  if (trimmed.length <= payloadStart + 16) return false;
  // Fast linear scan without catastrophic backtracking regex on multi-MB strings
  for (let i = payloadStart; i < trimmed.length; i++) {
    const c = trimmed.charCodeAt(i);
    const ok =
      (c >= 65 && c <= 90) || // A-Z
      (c >= 97 && c <= 122) || // a-z
      (c >= 48 && c <= 57) || // 0-9
      c === 43 || // +
      c === 47 || // /
      c === 61 || // =
      c === 10 ||
      c === 13 ||
      c === 32;
    if (!ok) return false;
  }
  return true;
}

export function sanitizeUnicodeRange(raw: string | undefined): string {
  const cleaned = (raw || '').trim().slice(0, 240);
  if (!cleaned) return '';
  return /^[U+0-9A-Fa-f,\-\s?]+$/.test(cleaned) ? cleaned : '';
}

// Convert stored base64 font data URLs into lightweight Blob Object URLs
// so <style> tags never embed megabytes of base64 text on every re-parse.
const fontBlobUrlCache = new Map<string, { dataUrl: string; objectUrl: string }>();

function getFontObjectUrl(fontId: string, dataUrl: string | undefined): string | null {
  if (!isValidFontDataUrl(dataUrl)) return null;
  const cached = fontBlobUrlCache.get(fontId);
  if (cached && cached.dataUrl === dataUrl) {
    return cached.objectUrl;
  }
  if (cached) {
    URL.revokeObjectURL(cached.objectUrl);
    fontBlobUrlCache.delete(fontId);
  }
  try {
    const commaIdx = dataUrl.indexOf(',');
    const header = dataUrl.slice(5, commaIdx);
    const mime = header.split(';')[0] || 'application/octet-stream';
    const b64 = dataUrl.slice(commaIdx + 1).replace(/\s+/g, '');
    const binary = atob(b64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mime });
    const objectUrl = URL.createObjectURL(blob);
    fontBlobUrlCache.set(fontId, { dataUrl, objectUrl });
    return objectUrl;
  } catch {
    return null;
  }
}

function pruneUnusedFontObjectUrls(activeFontIds: Set<string>): void {
  for (const [id, entry] of fontBlobUrlCache.entries()) {
    if (!activeFontIds.has(id)) {
      URL.revokeObjectURL(entry.objectUrl);
      fontBlobUrlCache.delete(id);
    }
  }
}

export function getUserFontFamilyName(font: CustomUserFont): string {
  if (font.source === 'system') return sanitizeCssFontFamily(font.familyName) || 'system-ui';
  return `EifokladkaUser_${font.id.replace(/[^a-zA-Z0-9_]/g, '_')}`;
}

export function resolveFontFamily(
  widgetFont: WidgetFontFamily | undefined,
  globalFont: WidgetFontFamily | undefined,
  customMixes: CustomFontMix[] = [],
  customFonts: CustomUserFont[] = []
): string {
  const effective = !widgetFont || widgetFont === 'default' ? globalFont || 'default' : widgetFont;
  if (effective === 'default') return EXTENSION_DEFAULT_FONT_STACK;

  if (effective.startsWith('userfont:')) {
    const id = effective.slice(9);
    const found = customFonts.find((f) => f.id === id);
    if (found) {
      const fam = sanitizeCssFontFamily(getUserFontFamilyName(found));
      if (fam) return `'${fam}', ${EXTENSION_DEFAULT_FONT_STACK}`;
    }
    return EXTENSION_DEFAULT_FONT_STACK;
  }

  if (effective.startsWith('custom:')) {
    const id = effective.slice(7);
    const mix = customMixes.find((m) => m.id === id);
    if (mix) {
      const customName = `'${getCustomMixFamilyName(mix.id)}'`;
      const layerNames: string[] = [];
      for (const l of mix.layers) {
        const base = `${getCustomMixFamilyName(mix.id)}_${l.id.replace(/[^a-zA-Z0-9_]/g, '_')}`;
        if (l.font === 'comfortaa' || l.font === 'montserrat' || l.font === 'playfair') {
          layerNames.push(`'${base}_cyr'`, `'${base}_cyrext'`, `'${base}_lat'`);
        } else {
          layerNames.push(`'${base}'`);
        }
      }
      return [...layerNames, customName, EXTENSION_DEFAULT_FONT_STACK].join(', ');
    }
    return EXTENSION_DEFAULT_FONT_STACK;
  }

  return BUILTIN_FONT_CSS[effective as BuiltinFontId] || EXTENSION_DEFAULT_FONT_STACK;
}

let lastUserFontCss = '';
let lastMixFontCss = '';

/**
 * Generates real @font-face CSS rules for user-uploaded font files (.ttf/.otf/.woff/.woff2)
 * using Blob Object URLs and skips DOM writes when generated CSS is unchanged.
 */
export function injectCustomUserFontStyles(
  customFonts: CustomUserFont[],
  fontBlobs: Record<string, StoredFontBlob>
): void {
  if (typeof document === 'undefined') return;
  const activeIds = new Set(customFonts.filter((f) => f.source === 'file').map((f) => f.id));
  pruneUnusedFontObjectUrls(activeIds);

  const rules: string[] = [];
  for (const font of customFonts) {
    if (font.source !== 'file') continue;
    const blob = fontBlobs[font.id];
    const srcUrl = getFontObjectUrl(font.id, blob?.dataUrl);
    if (!srcUrl) continue;
    const fam = sanitizeCssFontFamily(getUserFontFamilyName(font));
    if (!fam) continue;
    const fmt = sanitizeFontFormat(font.fileFormat || blob.format);
    rules.push(
      `@font-face { font-family: '${fam}'; font-style: normal; font-weight: 100 900; font-display: swap; src: url('${srcUrl}') format('${fmt}'); }`
    );
  }

  const nextCss = rules.join('\n');
  if (nextCss === lastUserFontCss) return;
  lastUserFontCss = nextCss;

  const styleId = 'eifokladka-custom-user-fonts';
  let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
  if (!nextCss) {
    if (styleEl) styleEl.remove();
    return;
  }
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = nextCss;
}

/**
 * Generates real @font-face CSS rules for user-created font mixes with editable unicode-range.
 */
function buildFontFaceForLayer(
  familyName: string,
  font: BuiltinFontId | `userfont:${string}`,
  range: string,
  customFonts: CustomUserFont[] = [],
  fontBlobs: Record<string, StoredFontBlob> = {}
): string {
  const safeFamily = sanitizeCssFontFamily(familyName);
  if (!safeFamily) return '';
  const safeRange = sanitizeUnicodeRange(range);
  const rangeRule = safeRange ? `unicode-range: ${safeRange};` : '';
  const mkFace = (fam: string, url: string, weight: string, customRange?: string) => {
    const rr = customRange !== undefined ? (customRange ? `unicode-range: ${customRange};` : '') : rangeRule;
    return [
      `@font-face { font-family: '${fam}'; font-style: normal; font-weight: ${weight}; font-display: swap; src: url('${url}') format('woff2'); ${rr} }`,
      `@font-face { font-family: '${fam}'; font-style: italic; font-weight: ${weight}; font-display: swap; src: url('${url}') format('woff2'); ${rr} }`,
    ].join('\n');
  };

  if (font.startsWith('userfont:')) {
    const id = font.slice(9);
    const userFont = customFonts.find((f) => f.id === id);
    if (!userFont) return '';
    if (userFont.source === 'system') {
      const safeName = sanitizeCssFontFamily(userFont.familyName);
      if (!safeName) return '';
      return `@font-face { font-family: '${safeFamily}'; src: local('${safeName}'); ${rangeRule} }`;
    }
    const blob = fontBlobs[userFont.id];
    const srcUrl = getFontObjectUrl(userFont.id, blob?.dataUrl);
    if (!srcUrl) return '';
    const fmt = sanitizeFontFormat(userFont.fileFormat || blob.format);
    return [
      `@font-face { font-family: '${safeFamily}'; font-style: normal; font-weight: 100 900; font-display: swap; src: url('${srcUrl}') format('${fmt}'); ${rangeRule} }`,
      `@font-face { font-family: '${safeFamily}'; font-style: italic; font-weight: 100 900; font-display: swap; src: url('${srcUrl}') format('${fmt}'); ${rangeRule} }`,
    ].join('\n');
  }

  // Separate Latin and Cyrillic sub-families so identical weights/ranges never overwrite one another
  const cyrDefaultRange = safeRange || 'U+0400-045F, U+0490-0491, U+04B0-04B1, U+2116';
  const cyrExtDefaultRange = safeRange || 'U+0460-052F, U+1C80-1C8F, U+20B4, U+2DE0-2DFF, U+A640-A69F, U+FE2E-FE2F';
  const latDefaultRange = safeRange || '';

  switch (font) {
    case 'kalam':
      return [
        mkFace(safeFamily, kalam300, '100 350'),
        mkFace(safeFamily, kalam400, '351 549'),
        mkFace(safeFamily, kalam700, '550 900'),
      ].join('\n');
    case 'comfortaa':
      return [
        mkFace(`${safeFamily}_cyr`, comfortaaCyr400, '100 449', cyrDefaultRange),
        mkFace(`${safeFamily}_cyr`, comfortaaCyr500, '450 549', cyrDefaultRange),
        mkFace(`${safeFamily}_cyr`, comfortaaCyr700, '550 900', cyrDefaultRange),
        mkFace(`${safeFamily}_cyrext`, comfortaaCyrExt400, '100 549', cyrExtDefaultRange),
        mkFace(`${safeFamily}_cyrext`, comfortaaCyrExt700, '550 900', cyrExtDefaultRange),
        mkFace(`${safeFamily}_lat`, comfortaaLatin400, '100 449', latDefaultRange),
        mkFace(`${safeFamily}_lat`, comfortaaLatin500, '450 549', latDefaultRange),
        mkFace(`${safeFamily}_lat`, comfortaaLatin700, '550 900', latDefaultRange),
      ].join('\n');
    case 'montserrat':
      return [
        mkFace(`${safeFamily}_cyr`, montserratCyr400, '100 449', cyrDefaultRange),
        mkFace(`${safeFamily}_cyr`, montserratCyr500, '450 549', cyrDefaultRange),
        mkFace(`${safeFamily}_cyr`, montserratCyr700, '550 900', cyrDefaultRange),
        mkFace(`${safeFamily}_lat`, montserratLatin400, '100 449', latDefaultRange),
        mkFace(`${safeFamily}_lat`, montserratLatin500, '450 549', latDefaultRange),
        mkFace(`${safeFamily}_lat`, montserratLatin700, '550 900', latDefaultRange),
      ].join('\n');
    case 'playfair':
      return [
        mkFace(`${safeFamily}_cyr`, playfairCyr400, '100 549', cyrDefaultRange),
        mkFace(`${safeFamily}_cyr`, playfairCyr700, '550 900', cyrDefaultRange),
        mkFace(`${safeFamily}_lat`, playfairLatin400, '100 549', latDefaultRange),
        mkFace(`${safeFamily}_lat`, playfairLatin700, '550 900', latDefaultRange),
      ].join('\n');
    case 'mono':
      return `@font-face { font-family: '${safeFamily}'; src: local('JetBrains Mono'), local('Fira Code'), local('Consolas'), local('Courier New'); ${rangeRule} }`;
    case 'system':
      return `@font-face { font-family: '${safeFamily}'; src: local('Segoe UI'), local('San Francisco'), local('Roboto'), local('Arial'); ${rangeRule} }`;
    default:
      return '';
  }
}

export function injectCustomFontMixStyles(
  customMixes: CustomFontMix[],
  customFonts: CustomUserFont[] = [],
  fontBlobs: Record<string, StoredFontBlob> = {}
): void {
  if (typeof document === 'undefined') return;
  const rules: string[] = [];
  for (const mix of customMixes) {
    const base = getCustomMixFamilyName(mix.id);
    for (const layer of mix.layers) {
      const layerFamily = `${base}_${layer.id.replace(/[^a-zA-Z0-9_]/g, '_')}`;
      const rule = buildFontFaceForLayer(
        layerFamily,
        layer.font,
        layer.unicodeRange,
        customFonts,
        fontBlobs
      );
      if (rule) rules.push(rule);
    }
  }

  const nextCss = rules.join('\n');
  if (nextCss === lastMixFontCss) return;
  lastMixFontCss = nextCss;

  const styleId = 'eifokladka-custom-font-mixes';
  let styleEl = document.getElementById(styleId) as HTMLStyleElement | null;
  if (!nextCss) {
    if (styleEl) styleEl.remove();
    return;
  }
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = styleId;
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = nextCss;
}

/**
 * Generic localized default title for the elapsed-time counter widget (no acronyms).
 */
export const EUFORIA_LOCALIZED_TITLE: Record<AppLanguage, string> = {
  ru: 'Время',
  es: 'Tiempo',
  en: 'Time',
  pt: 'Tempo',
  de: 'Zeit',
  pl: 'Czas',
};

export const LEGACY_ELAPSED_TITLES = new Set(['TRH', 'HRT', 'ЗГТ', 'HTZ']);
