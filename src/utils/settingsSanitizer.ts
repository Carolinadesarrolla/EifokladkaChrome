import {
  AmbientSoundId,
  AppSettings,
  BackgroundSource,
  BuiltinFontId,
  CreditsPosition,
  CreditsSize,
  CustomFontMix,
  CustomUserFont,
  FontMixLayer,
  NumberFormatId,
  PreloadedWallpaper,
  SaludoTimeSlot,
  SavedLayoutProfile,
  TabTitleMode,
  WallpaperTransitionDirection,
  WallpaperTransitionType,
  WidgetFontFamily,
  WidgetInstance,
  WidgetType,
} from '../types/app';
import { isTabTitleMode, MAX_CUSTOM_TAB_TITLE } from './tabTitle';
import {
  BUILTIN_WALLPAPERS,
  createInitialSettings,
  DEFAULT_SURFACE,
  DEFAULT_TRANSITION_DIRECTIONS,
  DEFAULT_TRANSITION_DURATIONS,
} from '../data/defaults';
import { isAppLanguage } from '../types/app';
import { safeUrl } from './storage';
import { sanitizeCssFontFamily, sanitizeUnicodeRange } from './fonts';

export const MAX_IMPORT_JSON_BYTES = 2 * 1024 * 1024; // 2 MB
export const MAX_CUSTOM_CSS_LENGTH = 64 * 1024; // 64 KB

const ALLOWED_WIDGET_TYPES = new Set<WidgetType>([
  'clock',
  'search',
  'topSites',
  'edad',
  'euforia',
  'latidos',
  'saludo',
  'viaje',
  'iframe',
  'note',
  'countdown',
  'quickLinks',
  'pomodoro',
  'timer',
  'todo',
  'water',
  'ambientSounds',
  'calculator',
]);

const ALLOWED_NUMBER_FORMATS = new Set<NumberFormatId>([
  'auto',
  'dot_comma',
  'comma_dot',
  'space_comma',
  'space_dot',
  'apostrophe_dot',
  'none_comma',
  'none_dot',
]);

const ALLOWED_AMBIENT_SOUNDS = new Set<AmbientSoundId>([
  'rain',
  'thunder',
  'birds',
  'kitchen',
  'city',
  'fireplace',
  'ocean',
  'wind',
]);

const ALLOWED_SALUDO_SLOTS = new Set<SaludoTimeSlot | 'all'>([
  'all',
  'earlyMorning',
  'morning',
  'midMorning',
  'noon',
  'afternoon',
  'evening',
  'noche',
]);

const ALLOWED_BG_SOURCES = new Set<BackgroundSource>([
  'builtin',
  'unsplash',
  'picsum',
  'customUrl',
  'local',
]);

const ALLOWED_SURFACE_MODES = new Set(['transparent', 'solid', 'frosted']);

const ALLOWED_TRANSITIONS = new Set<WallpaperTransitionType>([
  'none',
  'random',
  'fade',
  'zoom',
  'slide',
  'blurFade',
  'curtain',
  'flip',
  'iris',
  'split',
]);

const ALLOWED_DIRECTIONS = new Set<WallpaperTransitionDirection>([
  'random',
  'in',
  'out',
  'left',
  'right',
  'up',
  'down',
  'horizontal',
  'vertical',
]);

const ALLOWED_CREDITS_POS = new Set<CreditsPosition>([
  'bottom-left',
  'bottom-center',
  'bottom-right',
  'top-left',
  'top-right',
]);

const ALLOWED_CREDITS_SIZE = new Set<CreditsSize>(['xs', 'sm', 'md']);

const ALLOWED_BUILTIN_FONTS = new Set<BuiltinFontId>([
  'comfortaa',
  'kalam',
  'montserrat',
  'playfair',
  'mono',
  'system',
]);

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.max(min, Math.min(max, n));
}

function safeJsonParse(raw: string): unknown {
  return JSON.parse(raw, (key, value) => {
    if (DANGEROUS_KEYS.has(key)) return undefined;
    return value;
  });
}

/**
 * Sanitizes user-supplied Custom CSS to preserve legitimate visual styling while
 * blocking external stylesheet exfiltration (`@import`), script schemes inside `url(...)`,
 * legacy CSS expressions, and `</style>` tag breakouts.
 */
export function sanitizeCustomCss(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  let css = raw.slice(0, MAX_CUSTOM_CSS_LENGTH);
  // Prevent breaking out of <style> context
  css = css.replace(/<\/?style\b[^>]*>/gi, '');
  // Strip @import rules so imported themes cannot phone home or load external tracking CSS
  css = css.replace(/@import\b[^;{}]*(?:;|$)/gi, '');
  // Neutralize dangerous URL schemes inside CSS url(...)
  css = css.replace(
    /url\(\s*(['"]?)\s*(?:javascript|vbscript|data\s*:\s*text\/html|file)\s*:[^)]*\)/gi,
    'url()'
  );
  // Strip legacy IE expression() and behavior:
  css = css.replace(/expression\s*\([^)]*\)/gi, '');
  css = css.replace(/\bbehavior\s*:[^;{}]*/gi, '');
  return css;
}

function sanitizePreloadedItem(raw: unknown): PreloadedWallpaper | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  const src = item.source;
  if (src !== 'unsplash' && src !== 'picsum' && src !== 'customUrl' && src !== 'builtin') {
    return null;
  }
  let url = '';
  if (src === 'builtin') {
    const rawUrl = typeof item.url === 'string' ? item.url : '';
    const known = BUILTIN_WALLPAPERS.find((w) => w.url === rawUrl);
    if (!known) return null;
    url = known.url;
  } else {
    const valid = safeUrl(typeof item.url === 'string' ? item.url : '');
    if (!valid) return null;
    url = valid;
  }
  const authorUrl =
    typeof item.authorUrl === 'string' ? safeUrl(item.authorUrl) || undefined : undefined;
  return {
    url,
    author: typeof item.author === 'string' ? item.author.slice(0, 120) : '',
    authorUrl,
    source: src,
    createdAt: clampNum(item.createdAt, 0, 8_640_000_000_000_000, Date.now()),
  };
}

function sanitizeCustomFontMixes(
  raw: unknown,
  validUserFontIds: Set<string>
): CustomFontMix[] {
  if (!Array.isArray(raw)) return [];
  const mixes: CustomFontMix[] = [];
  for (const m of raw.slice(0, 20)) {
    if (!m || typeof m !== 'object') continue;
    const obj = m as Record<string, unknown>;
    const id = typeof obj.id === 'string' ? obj.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) : '';
    if (!id) continue;
    const name = typeof obj.name === 'string' ? obj.name.trim().slice(0, 80) : 'Mix';
    const rawLayers = Array.isArray(obj.layers) ? obj.layers : [];
    const layers: FontMixLayer[] = [];
    for (const l of rawLayers.slice(0, 16)) {
      if (!l || typeof l !== 'object') continue;
      const lo = l as Record<string, unknown>;
      const lid =
        typeof lo.id === 'string' ? lo.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) : '';
      const rawFont = typeof lo.font === 'string' ? lo.font : '';
      let font: BuiltinFontId | `userfont:${string}` | null = null;
      if (ALLOWED_BUILTIN_FONTS.has(rawFont as BuiltinFontId)) {
        font = rawFont as BuiltinFontId;
      } else if (rawFont.startsWith('userfont:')) {
        const ufId = rawFont.slice(9).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
        if (ufId && validUserFontIds.has(ufId)) {
          font = `userfont:${ufId}`;
        }
      }
      if (!lid || !font) continue;
      layers.push({
        id: lid,
        font,
        unicodeRange: sanitizeUnicodeRange(
          typeof lo.unicodeRange === 'string' ? lo.unicodeRange : ''
        ),
      });
    }
    if (layers.length > 0) {
      mixes.push({ id, name: name || 'Mix', layers });
    }
  }
  return mixes;
}

/**
 * Strictly validates and reconstructs an imported JSON settings backup.
 * Throws on malformed JSON or missing required top-level structure.
 */
export function sanitizeImportedSettings(rawText: string, prev: AppSettings): AppSettings {
  if (rawText.length > MAX_IMPORT_JSON_BYTES) {
    throw new Error('Backup file exceeds maximum size limit');
  }

  const parsed = safeJsonParse(rawText) as Partial<AppSettings> | null;
  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !Array.isArray(parsed.widgets) ||
    !parsed.layout ||
    typeof parsed.layout !== 'object' ||
    !parsed.background ||
    typeof parsed.background !== 'object'
  ) {
    throw new Error('Invalid structure');
  }

  const fresh = createInitialSettings();
  const parsedBg = parsed.background as unknown as Record<string, unknown>;
  const parsedLayout = parsed.layout as unknown as Record<string, unknown>;
  const parsedQueues =
    parsedBg.preloadQueues && typeof parsedBg.preloadQueues === 'object'
      ? (parsedBg.preloadQueues as Record<string, unknown>)
      : {};

  const safeCustomFonts: CustomUserFont[] = Array.isArray(parsed.customFonts)
    ? parsed.customFonts
        .filter(
          (f): f is CustomUserFont =>
            Boolean(f) &&
            typeof f === 'object' &&
            typeof f.id === 'string' &&
            typeof f.name === 'string' &&
            typeof f.familyName === 'string' &&
            (f.source === 'file' || f.source === 'system')
        )
        .map((f) => ({
          id: f.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64),
          name: f.name.slice(0, 80),
          source: f.source,
          familyName: sanitizeCssFontFamily(f.familyName),
          fileFormat: f.fileFormat ? String(f.fileFormat).slice(0, 20) : undefined,
        }))
        .filter((f) => f.id.length > 0 && f.familyName.length > 0)
        .slice(0, 30)
    : [];

  const validUserFontIds = new Set(safeCustomFonts.map((f) => f.id));
  const safeCustomFontMixes = sanitizeCustomFontMixes(parsed.customFontMixes, validUserFontIds);
  const validMixIds = new Set(safeCustomFontMixes.map((m) => m.id));

  const sanitizeFontFamilyRef = (raw: unknown): WidgetFontFamily => {
    if (typeof raw !== 'string') return 'default';
    if (raw === 'default') return 'default';
    if (ALLOWED_BUILTIN_FONTS.has(raw as BuiltinFontId)) return raw as BuiltinFontId;
    if (raw.startsWith('custom:') && validMixIds.has(raw.slice(7))) {
      return raw as `custom:${string}`;
    }
    if (raw.startsWith('userfont:') && validUserFontIds.has(raw.slice(9))) {
      return raw as `userfont:${string}`;
    }
    return 'default';
  };

  const sanitizeWidgetList = (rawList: unknown): WidgetInstance[] => {
    if (!Array.isArray(rawList)) return [];
    return rawList
      .filter(
        (w): w is WidgetInstance =>
          Boolean(w) &&
          typeof w === 'object' &&
          typeof (w as WidgetInstance).id === 'string' &&
          (w as WidgetInstance).id.trim().length > 0 &&
          ALLOWED_WIDGET_TYPES.has((w as WidgetInstance).type)
      )
      .slice(0, 64)
      .map((w) => {
        const rawSurface =
          w.surface && typeof w.surface === 'object' ? w.surface : DEFAULT_SURFACE;
        const rawConfig = (
          w.config && typeof w.config === 'object' ? w.config : {}
        ) as Record<string, unknown>;
        let safeConfig: Record<string, unknown> = { ...rawConfig };

        if (w.type === 'iframe' && typeof rawConfig.url === 'string') {
          safeConfig = { ...safeConfig, url: safeUrl(rawConfig.url) || '' };
        } else if (w.type === 'search' && typeof rawConfig.customUrl === 'string') {
          safeConfig = { ...safeConfig, customUrl: safeUrl(rawConfig.customUrl) || '' };
        } else if (w.type === 'quickLinks' && Array.isArray(rawConfig.items)) {
          safeConfig = {
            ...safeConfig,
            items: rawConfig.items
              .slice(0, 80)
              .filter(
                (it) =>
                  it && typeof it === 'object' && typeof (it as { title?: unknown }).title === 'string'
              )
              .map((it) => {
                const obj = it as { id?: unknown; title?: unknown; url?: unknown; group?: unknown };
                const valid = safeUrl(String(obj.url || ''));
                const group =
                  typeof obj.group === 'string' && obj.group.trim()
                    ? obj.group.trim().slice(0, 40)
                    : undefined;
                return valid
                  ? {
                      id: String(obj.id || `ql-${Math.random().toString(36).slice(2, 8)}`).slice(0, 64),
                      title: String(obj.title || '').slice(0, 120),
                      url: valid,
                      ...(group ? { group } : {}),
                    }
                  : null;
              })
              .filter((it): it is { id: string; title: string; url: string; group?: string } => Boolean(it)),
          };
        } else if (w.type === 'note') {
          safeConfig = {
            ...safeConfig,
            ...(typeof rawConfig.content === 'string'
              ? { content: rawConfig.content.slice(0, 50_000) }
              : {}),
            viewMode: rawConfig.viewMode === 'preview' ? 'preview' : 'edit',
            showWordCount: Boolean(rawConfig.showWordCount ?? false),
          };
        } else if (w.type === 'todo' && Array.isArray(rawConfig.items)) {
          safeConfig = {
            ...safeConfig,
            filter:
              rawConfig.filter === 'active' || rawConfig.filter === 'done'
                ? rawConfig.filter
                : 'all',
            items: rawConfig.items
              .slice(0, 120)
              .filter((it) => it && typeof it === 'object' && typeof (it as { text?: unknown }).text === 'string')
              .map((it, idx) => {
                const obj = it as { id?: unknown; text?: unknown; done?: unknown; priority?: unknown };
                const priority =
                  obj.priority === 'high' || obj.priority === 'medium' ? obj.priority : 'normal';
                return {
                  id: String(obj.id || `td-${idx}`).slice(0, 64),
                  text: String(obj.text || '').slice(0, 240),
                  done: Boolean(obj.done),
                  priority,
                };
              }),
          };
        } else if (w.type === 'water') {
          safeConfig = {
            ...safeConfig,
            count: clampNum(rawConfig.count, 0, 100, 0),
            goal: clampNum(rawConfig.goal, 1, 30, 8),
            glassMl: clampNum(rawConfig.glassMl, 50, 2000, 250),
          };
        } else if (w.type === 'pomodoro') {
          safeConfig = {
            ...safeConfig,
            workMinutes: clampNum(rawConfig.workMinutes, 1, 180, 25),
            shortBreakMinutes: clampNum(rawConfig.shortBreakMinutes, 1, 60, 5),
            longBreakMinutes: clampNum(rawConfig.longBreakMinutes, 1, 90, 15),
            cyclesBeforeLongBreak: clampNum(rawConfig.cyclesBeforeLongBreak, 1, 12, 4),
          };
        } else if (w.type === 'timer') {
          safeConfig = {
            ...safeConfig,
            mode: rawConfig.mode === 'stopwatch' ? 'stopwatch' : 'countdown',
            durationSeconds: clampNum(rawConfig.durationSeconds, 1, 86400, 300),
          };
        } else if (w.type === 'saludo') {
          const safeEntries = Array.isArray(rawConfig.customEntries)
            ? rawConfig.customEntries
                .slice(0, 120)
                .filter((e) => e && typeof e === 'object' && typeof (e as { text?: unknown }).text === 'string')
                .map((e, idx) => {
                  const obj = e as { id?: unknown; text?: unknown; slot?: unknown };
                  const rawSlot = typeof obj.slot === 'string' ? obj.slot : 'all';
                  return {
                    id: String(obj.id || `sg-${idx}`).slice(0, 64),
                    text: String(obj.text || '').trim().slice(0, 120),
                    slot: ALLOWED_SALUDO_SLOTS.has(rawSlot as SaludoTimeSlot | 'all')
                      ? (rawSlot as SaludoTimeSlot | 'all')
                      : 'all',
                  };
                })
                .filter((e) => e.text.length > 0)
            : undefined;
          const safeDisabled = Array.isArray(rawConfig.disabledDefaults)
            ? rawConfig.disabledDefaults
                .filter((s): s is string => typeof s === 'string')
                .slice(0, 500)
            : undefined;
          safeConfig = {
            ...safeConfig,
            ...(safeEntries ? { customEntries: safeEntries } : {}),
            ...(safeDisabled ? { disabledDefaults: safeDisabled } : {}),
          };
        } else if (w.type === 'ambientSounds') {
          const safeActive = Array.isArray(rawConfig.activeSounds)
            ? rawConfig.activeSounds.filter((s): s is AmbientSoundId =>
                ALLOWED_AMBIENT_SOUNDS.has(s as AmbientSoundId)
              )
            : ['rain'];
          const safeVisible = Array.isArray(rawConfig.visibleSounds)
            ? rawConfig.visibleSounds.filter((s): s is AmbientSoundId =>
                ALLOWED_AMBIENT_SOUNDS.has(s as AmbientSoundId)
              )
            : undefined;
          safeConfig = {
            ...safeConfig,
            masterVolume: clampNum(rawConfig.masterVolume, 0, 100, 65),
            activeSounds: safeActive,
            ...(safeVisible && safeVisible.length > 0 ? { visibleSounds: safeVisible } : {}),
          };
        } else if (w.type === 'calculator') {
          safeConfig = {
            ...safeConfig,
            maxDecimals: clampNum(rawConfig.maxDecimals, 2, 10, 8),
          };
        }

        const safeLang =
          w.language === 'mix' || isAppLanguage(w.language) ? w.language : prev.language;

        return {
          id: w.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 80) || `w-${w.type}-${Date.now()}`,
          type: w.type,
          enabled: Boolean(w.enabled),
          x: clampNum(w.x, -4000, 8000, 0),
          y: clampNum(w.y, -4000, 8000, 0),
          width: clampNum(w.width, 60, 4000, 320),
          height: clampNum(w.height, 40, 4000, 120),
          zIndex: clampNum(w.zIndex, 0, 500, 1),
          language: safeLang,
          surface: {
            ...DEFAULT_SURFACE,
            ...rawSurface,
            mode: ALLOWED_SURFACE_MODES.has(rawSurface.mode)
              ? rawSurface.mode
              : DEFAULT_SURFACE.mode,
            opacity: clampNum(rawSurface.opacity, 0, 100, DEFAULT_SURFACE.opacity),
            blur: clampNum(rawSurface.blur, 0, 40, DEFAULT_SURFACE.blur),
            borderOpacity: clampNum(
              rawSurface.borderOpacity,
              0,
              100,
              DEFAULT_SURFACE.borderOpacity
            ),
            radius: clampNum(rawSurface.radius, 0, 999, DEFAULT_SURFACE.radius),
            fontScale: clampNum(rawSurface.fontScale, 0.3, 20, DEFAULT_SURFACE.fontScale),
            padding: clampNum(rawSurface.padding, 0, 64, DEFAULT_SURFACE.padding),
            fontFamily: sanitizeFontFamilyRef(rawSurface.fontFamily),
          },
          config: safeConfig as unknown as WidgetInstance['config'],
        };
      });
  };

  const parsedWidgets: WidgetInstance[] = sanitizeWidgetList(parsed.widgets);

  const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;
  const safeSavedLayouts: SavedLayoutProfile[] = Array.isArray(parsed.savedLayouts)
    ? parsed.savedLayouts
        .slice(0, 16)
        .filter((l): l is SavedLayoutProfile => Boolean(l) && typeof l === 'object')
        .map((l, idx) => ({
          id:
            typeof l.id === 'string'
              ? l.id.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || `layout-${idx + 1}`
              : `layout-${idx + 1}`,
          name: typeof l.name === 'string' && l.name.trim() ? l.name.trim().slice(0, 60) : `Layout ${idx + 1}`,
          widgets: sanitizeWidgetList(l.widgets),
          scheduleEnabled: Boolean(l.scheduleEnabled),
          startTime: typeof l.startTime === 'string' && TIME_RE.test(l.startTime) ? l.startTime : '08:00',
          endTime: typeof l.endTime === 'string' && TIME_RE.test(l.endTime) ? l.endTime : '18:00',
          ...(typeof l.referenceWidth === 'number' && Number.isFinite(l.referenceWidth)
            ? { referenceWidth: clampNum(l.referenceWidth, 320, 7680, 1440) }
            : {}),
          ...(typeof l.referenceHeight === 'number' && Number.isFinite(l.referenceHeight)
            ? { referenceHeight: clampNum(l.referenceHeight, 240, 4320, 900) }
            : {}),
        }))
    : [];

  const safeManualSites = Array.isArray(parsed.manualSites)
    ? parsed.manualSites
        .map((s, idx) => {
          if (!s || typeof s !== 'object') return null;
          const obj = s as { id?: unknown; title?: unknown; url?: unknown };
          const valid = safeUrl(String(obj.url || ''));
          if (!valid) return null;
          return {
            id: String(obj.id || `site-${idx}`).slice(0, 64),
            title: String(obj.title || '').slice(0, 100),
            url: valid,
          };
        })
        .filter((s): s is { id: string; title: string; url: string } => Boolean(s))
        .slice(0, 50)
    : fresh.manualSites;

  const safeCustomUrlList = Array.isArray(parsedBg.customUrlList)
    ? parsedBg.customUrlList
        .map((u) => (typeof u === 'string' ? safeUrl(u) : null))
        .filter((u): u is string => Boolean(u))
        .slice(0, 100)
    : [];

  const safeHistory = Array.isArray(parsedBg.history)
    ? parsedBg.history
        .map(sanitizePreloadedItem)
        .filter((item): item is PreloadedWallpaper => Boolean(item))
        .slice(-20)
    : [];

  const safeUnsplashQueue = Array.isArray(parsedQueues.unsplash)
    ? parsedQueues.unsplash
        .map(sanitizePreloadedItem)
        .filter((item): item is PreloadedWallpaper => item !== null && item.source === 'unsplash')
        .slice(0, 5)
    : [];

  const safePicsumQueue = Array.isArray(parsedQueues.picsum)
    ? parsedQueues.picsum
        .map(sanitizePreloadedItem)
        .filter((item): item is PreloadedWallpaper => item !== null && item.source === 'picsum')
        .slice(0, 5)
    : [];

  const safeSource: BackgroundSource = ALLOWED_BG_SOURCES.has(
    parsedBg.source as BackgroundSource
  )
    ? (parsedBg.source as BackgroundSource)
    : 'builtin';

  const safeTransitionType: WallpaperTransitionType = ALLOWED_TRANSITIONS.has(
    parsedBg.transitionType as WallpaperTransitionType
  )
    ? (parsedBg.transitionType as WallpaperTransitionType)
    : 'fade';

  const safeDirs: Record<WallpaperTransitionType, WallpaperTransitionDirection> = {
    ...DEFAULT_TRANSITION_DIRECTIONS,
  };
  if (parsedBg.transitionDirections && typeof parsedBg.transitionDirections === 'object') {
    const rawDirs = parsedBg.transitionDirections as Record<string, unknown>;
    for (const k of ALLOWED_TRANSITIONS) {
      const v = rawDirs[k];
      if (ALLOWED_DIRECTIONS.has(v as WallpaperTransitionDirection)) {
        safeDirs[k] = v as WallpaperTransitionDirection;
      }
    }
  }

  const safeDurations: Record<WallpaperTransitionType, number> = {
    ...DEFAULT_TRANSITION_DURATIONS,
  };
  if (parsedBg.transitionDurations && typeof parsedBg.transitionDurations === 'object') {
    const rawDurs = parsedBg.transitionDurations as Record<string, unknown>;
    for (const k of ALLOWED_TRANSITIONS) {
      safeDurations[k] = clampNum(rawDurs[k], 0, 4000, DEFAULT_TRANSITION_DURATIONS[k]);
    }
  }

  const rawUnsplash =
    parsedBg.unsplash && typeof parsedBg.unsplash === 'object'
      ? (parsedBg.unsplash as Record<string, unknown>)
      : {};
  const rawPicsum =
    parsedBg.picsum && typeof parsedBg.picsum === 'object'
      ? (parsedBg.picsum as Record<string, unknown>)
      : {};

  const unsplashKey = String(rawUnsplash.accessKey ?? parsedBg.unsplashAccessKey ?? '')
    .trim()
    .slice(0, 200);
  const unsplashQuery = String(
    rawUnsplash.query ?? parsedBg.unsplashQuery ?? 'minimalist landscape'
  ).slice(0, 120);

  return {
    ...fresh,
    language: isAppLanguage(parsed.language) ? parsed.language : prev.language,
    numberFormat: ALLOWED_NUMBER_FORMATS.has(parsed.numberFormat as NumberFormatId)
      ? (parsed.numberFormat as NumberFormatId)
      : 'auto',
    settingsTheme: parsed.settingsTheme === 'light' ? 'light' : 'dark',
    tabTitleMode: isTabTitleMode(parsed.tabTitleMode)
      ? (parsed.tabTitleMode as TabTitleMode)
      : 'appName',
    customTabTitle:
      typeof parsed.customTabTitle === 'string'
        ? parsed.customTabTitle.slice(0, MAX_CUSTOM_TAB_TITLE)
        : '',
    globalFont: sanitizeFontFamilyRef(parsed.globalFont),
    customFonts: safeCustomFonts,
    customFontMixes: safeCustomFontMixes,
    customCss: sanitizeCustomCss(parsed.customCss),
    customCssEnabled: Boolean(parsed.customCssEnabled ?? true),
    defaultSearchEngine:
      typeof parsed.defaultSearchEngine === 'string'
        ? parsed.defaultSearchEngine.slice(0, 80)
        : fresh.defaultSearchEngine,
    customSearchUrl:
      typeof parsed.customSearchUrl === 'string'
        ? safeUrl(parsed.customSearchUrl) || ''
        : '',
    manualSites: safeManualSites,
    layout: {
      ...fresh.layout,
      movementMode: parsedLayout.movementMode === 'grid' ? 'grid' : 'free',
      gridSize: clampNum(parsedLayout.gridSize, 4, 120, fresh.layout.gridSize),
      showGridOverlay: Boolean(parsedLayout.showGridOverlay ?? fresh.layout.showGridOverlay),
      showCenterGuides: Boolean(parsedLayout.showCenterGuides ?? fresh.layout.showCenterGuides),
      snapToWidgets: Boolean(parsedLayout.snapToWidgets ?? true),
      responsiveMode: parsedLayout.responsiveMode === 'fixed' ? 'fixed' : 'adaptive',
      referenceWidth: clampNum(
        parsedLayout.referenceWidth,
        320,
        7680,
        fresh.layout.referenceWidth ?? 1440
      ),
      referenceHeight: clampNum(
        parsedLayout.referenceHeight,
        240,
        4320,
        fresh.layout.referenceHeight ?? 900
      ),
      locked: Boolean(parsedLayout.locked ?? false),
      settingsIconOpacity: clampNum(
        parsedLayout.settingsIconOpacity,
        0,
        100,
        fresh.layout.settingsIconOpacity
      ),
      settingsIconHoverReveal: Boolean(
        parsedLayout.settingsIconHoverReveal ?? fresh.layout.settingsIconHoverReveal
      ),
      showEditShortcutOnHover: Boolean(
        parsedLayout.showEditShortcutOnHover ?? fresh.layout.showEditShortcutOnHover ?? true
      ),
    },
    background: {
      ...fresh.background,
      source: safeSource,
      builtinIndex: Math.floor(
        clampNum(parsedBg.builtinIndex, 0, BUILTIN_WALLPAPERS.length - 1, 1)
      ),
      customUrl:
        typeof parsedBg.customUrl === 'string' ? safeUrl(parsedBg.customUrl) || '' : '',
      customUrlList: safeCustomUrlList,
      localDataUrl: '',
      localGallery: prev.background.localGallery || [],
      localActiveId: prev.background.localActiveId || '',
      localMode: parsedBg.localMode === 'folder' ? 'folder' : 'single',
      localFilePath: '',
      localFolderPath: '',
      localFolderEntries: [],
      localActiveFolderEntry: '',
      unsplashAccessKey: unsplashKey,
      unsplashQuery,
      unsplashCurrentUrl:
        typeof parsedBg.unsplashCurrentUrl === 'string'
          ? safeUrl(parsedBg.unsplashCurrentUrl) || ''
          : '',
      unsplashAuthor:
        typeof parsedBg.unsplashAuthor === 'string' ? parsedBg.unsplashAuthor.slice(0, 120) : '',
      unsplashAuthorUrl:
        typeof parsedBg.unsplashAuthorUrl === 'string'
          ? safeUrl(parsedBg.unsplashAuthorUrl) || ''
          : '',
      picsumCurrentUrl:
        typeof parsedBg.picsumCurrentUrl === 'string'
          ? safeUrl(parsedBg.picsumCurrentUrl) || ''
          : '',
      picsumAuthor:
        typeof parsedBg.picsumAuthor === 'string' ? parsedBg.picsumAuthor.slice(0, 120) : '',
      picsumAuthorUrl:
        typeof parsedBg.picsumAuthorUrl === 'string'
          ? safeUrl(parsedBg.picsumAuthorUrl) || ''
          : '',
      unsplash: {
        ...fresh.background.unsplash,
        accessKey: unsplashKey,
        filterMode: rawUnsplash.filterMode === 'collections' ? 'collections' : 'query',
        query: unsplashQuery,
        collections: String(rawUnsplash.collections ?? '').slice(0, 160),
        topics: String(rawUnsplash.topics ?? '').slice(0, 160),
        username: String(rawUnsplash.username ?? '').slice(0, 80),
        orientation:
          rawUnsplash.orientation === 'portrait' || rawUnsplash.orientation === 'squarish'
            ? rawUnsplash.orientation
            : 'landscape',
        contentFilter: rawUnsplash.contentFilter === 'high' ? 'high' : 'low',
        featured: Boolean(rawUnsplash.featured ?? false),
      },
      picsum: {
        ...fresh.background.picsum,
        mode:
          rawPicsum.mode === 'seed' || rawPicsum.mode === 'id' || rawPicsum.mode === 'list'
            ? rawPicsum.mode
            : 'random',
        seed: String(rawPicsum.seed ?? '').slice(0, 80),
        imageId: String(rawPicsum.imageId ?? '').slice(0, 40),
        width: clampNum(rawPicsum.width, 200, 3840, 1920),
        height: clampNum(rawPicsum.height, 200, 2160, 1080),
        grayscale: Boolean(rawPicsum.grayscale ?? false),
        blur: clampNum(rawPicsum.blur, 0, 10, 0),
        format: rawPicsum.format === 'webp' ? 'webp' : 'jpg',
        listPage: clampNum(rawPicsum.listPage, 1, 500, 1),
        listLimit: clampNum(rawPicsum.listLimit, 1, 100, 30),
      },
      autoLoadOnNewTab: Boolean(parsedBg.autoLoadOnNewTab ?? false),
      rotationMinutes: clampNum(parsedBg.rotationMinutes, 0, 43_200, 0),
      preloadCount: Math.round(clampNum(parsedBg.preloadCount, 1, 5, 2)),
      preloadQueues: {
        unsplash: safeUnsplashQueue,
        picsum: safePicsumQueue,
      },
      locked: Boolean(parsedBg.locked ?? false),
      history: safeHistory,
      historyIndex:
        safeHistory.length > 0
          ? Math.floor(clampNum(parsedBg.historyIndex, 0, safeHistory.length - 1, safeHistory.length - 1))
          : -1,
      transitionType: safeTransitionType,
      transitionDirections: safeDirs,
      transitionDurations: safeDurations,
      creditsVisible: Boolean(parsedBg.creditsVisible ?? true),
      creditsShowControls: Boolean(parsedBg.creditsShowControls ?? true),
      creditsHoverOnly: Boolean(parsedBg.creditsHoverOnly ?? false),
      creditsPosition: ALLOWED_CREDITS_POS.has(parsedBg.creditsPosition as CreditsPosition)
        ? (parsedBg.creditsPosition as CreditsPosition)
        : 'bottom-left',
      creditsOpacity: clampNum(parsedBg.creditsOpacity, 10, 100, 55),
      creditsSize: ALLOWED_CREDITS_SIZE.has(parsedBg.creditsSize as CreditsSize)
        ? (parsedBg.creditsSize as CreditsSize)
        : 'xs',
      scrimOpacity: clampNum(parsedBg.scrimOpacity, 0, 100, fresh.background.scrimOpacity),
      blur: clampNum(parsedBg.blur, 0, 40, fresh.background.blur),
      brightness: clampNum(parsedBg.brightness, 20, 200, fresh.background.brightness),
      saturation: clampNum(parsedBg.saturation, 0, 250, fresh.background.saturation),
      lastUpdated: clampNum(parsedBg.lastUpdated, 0, 8_640_000_000_000_000, Date.now()),
    },
    widgets: parsedWidgets,
    savedLayouts: safeSavedLayouts,
    activeLayoutId:
      typeof parsed.activeLayoutId === 'string' &&
      safeSavedLayouts.some((l) => l.id === parsed.activeLayoutId)
        ? parsed.activeLayoutId
        : safeSavedLayouts[0]?.id || '',
    autoSwitchLayoutsByTime: Boolean(parsed.autoSwitchLayoutsByTime ?? false),
    onboardingCompleted: prev.onboardingCompleted ? true : Boolean(parsed.onboardingCompleted ?? true),
    editorTourCompleted: prev.editorTourCompleted ? true : Boolean(parsed.editorTourCompleted ?? true),
    settingsTourCompleted: prev.settingsTourCompleted
      ? true
      : Boolean(parsed.settingsTourCompleted ?? true),
  };
}
