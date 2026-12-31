import {
  AppLanguage,
  CreditsPosition,
  CreditsSize,
  EuforiaElementsLayout,
  WallpaperTransitionDirection,
  WallpaperTransitionType,
  WidgetInstance,
  WidgetSurfaceConfig,
  WidgetType,
} from '../types/app';
import { createWidgetDefaults } from '../data/defaults';

/*
 * ============================================================================
 * GUÍA PARA CREAR Y ACTIVAR DISPOSICIONES PREDETERMINADAS MANUALMENTE
 * ----------------------------------------------------------------------------
 * La sección visual de «Disposiciones predeterminadas» está oculta temporalmente
 * en la pestaña General de Ajustes, pero toda la lógica y las miniaturas SVG
 * siguen intactas para que puedas añadir las tuyas cuando quieras.
 *
 * PASO 1 — Añadir el identificador del nuevo preset:
 *   En este archivo (`src/utils/layoutPresets.ts`), agrega tu clave al tipo:
 *     export type LayoutPresetId = 'balanced' | 'minimal' | 'focus' | 'full' | 'miDisposicion';
 *
 * PASO 2 — Definir las coordenadas de cada widget en `applyLayoutPreset(...)`:
 *   Dentro de `applyLayoutPreset` crea un bloque:
 *     if (preset === 'miDisposicion') {
 *       place(takeOrCreate('clock', true), x, y, width, height, true);
 *       place(takeOrCreate('search', true), x2, y2, w2, h2, true);
 *       // Usa alturas acumuladas (`y + height + gap`) para evitar superposiciones.
 *       // Desactiva los widgets no usados en vez de apilarlos:
 *       for (const w of pool) {
 *         if (!usedIds.has(w.id)) result.push({ ...w, enabled: false });
 *       }
 *       return result;
 *     }
 *   Nota: `takeOrCreate(type, allowCreate)` reutiliza el widget existente de ese
 *   tipo (conservando fechas, fuentes, idioma y notas del usuario) y solo crea
 *   uno nuevo si `allowCreate === true`.
 *
 * PASO 3 — Añadir la miniatura visual (opcional):
 *   En `src/components/settings/LayoutPresetWireframe.tsx`, añade un `case 'miDisposicion':`
 *   con rectángulos `<rect ... />` dentro de `viewBox="0 0 120 72"`.
 *
 * PASO 4 — Añadir textos traducidos:
 *   En `ENHANCE_LABELS` (más abajo en este archivo), agrega tu clave en
 *   `layoutPresets` (título) y `layoutPresetDescs` (descripción corta) en los
 *   6 idiomas (`es`, `en`, `ru`, `pl`, `de`, `pt`).
 *
 * PASO 5 — Volver a mostrar la sección en Ajustes:
 *   En `src/components/settings/SettingsDrawer.tsx`:
 *   1) Importa `applyLayoutPreset`, `LayoutPresetId` desde `../../utils/layoutPresets`
 *      y `LayoutPresetWireframe` desde `./LayoutPresetWireframe`.
 *   2) Añade una entrada `id: 'general-presets'` en `SEARCH_INDEX` para que el
 *      buscador la encuentre.
 *   3) Dentro de `renderGeneralTab()`, renderiza una tarjeta `<SectionCard id="general-presets">`
 *      mapeando `(['balanced', 'minimal', 'focus', 'full', 'miDisposicion'] as LayoutPresetId[])`
 *      con un botón que llame a:
 *        onUpdateWidgets(applyLayoutPreset(widgets, presetId, window.innerWidth, window.innerHeight));
 * ============================================================================
 */

export type LayoutPresetId = 'balanced' | 'minimal' | 'focus' | 'full';
export type WidgetThemePresetId =
  | 'nightGlass'
  | 'minimalInk'
  | 'softAmber'
  | 'nordicMist'
  | 'emeraldForest'
  | 'roseDusk'
  | 'obsidianNoir'
  | 'frostPaper'
  | 'sunsetCoral'
  | 'cobaltAurora';

export interface WidgetThemePreset {
  id: WidgetThemePresetId;
  previewBg: string;
  previewBorder: string;
  previewText: string;
  previewAccent: string;
  previewSecondary: string;
  previewBlur: number;
  previewRadius: number;
  previewShadow: boolean;
  palette: {
    text: string;
    subtleText: string;
    accent: string;
    secondary: string;
    tileBg: string;
    tileBgOpacity: number;
    headerBg: string;
  };
  patch: Pick<
    WidgetSurfaceConfig,
    | 'mode'
    | 'color'
    | 'opacity'
    | 'blur'
    | 'borderEnabled'
    | 'borderColor'
    | 'borderOpacity'
    | 'radius'
    | 'textShadow'
  >;
}

/**
 * 4 cohesive themes whose preview styling, surface properties, borderColor,
 * and widget internal color palette match 1:1.
 */
export const WIDGET_THEME_PRESETS: WidgetThemePreset[] = [
  {
    id: 'nightGlass',
    previewBg: 'rgba(11, 18, 36, 0.62)',
    previewBorder: 'rgba(126, 200, 255, 0.42)',
    previewText: '#eef6ff',
    previewAccent: '#7ec8ff',
    previewSecondary: '#a5b4fc',
    previewBlur: 18,
    previewRadius: 20,
    previewShadow: true,
    palette: {
      text: '#eef6ff',
      subtleText: '#bcd8f5',
      accent: '#7ec8ff',
      secondary: '#a5b4fc',
      tileBg: '#162544',
      tileBgOpacity: 42,
      headerBg: 'rgba(11, 18, 36, 0.72)',
    },
    patch: {
      mode: 'frosted',
      color: '#0b1224',
      opacity: 62,
      blur: 18,
      borderEnabled: true,
      borderColor: '#7ec8ff',
      borderOpacity: 42,
      radius: 20,
      textShadow: true,
    },
  },
  {
    id: 'minimalInk',
    previewBg: 'transparent',
    previewBorder: 'rgba(255, 255, 255, 0.16)',
    previewText: '#ffffff',
    previewAccent: '#f8fafc',
    previewSecondary: '#cbd5e1',
    previewBlur: 0,
    previewRadius: 12,
    previewShadow: true,
    palette: {
      text: '#ffffff',
      subtleText: '#e2e8f0',
      accent: '#f8fafc',
      secondary: '#cbd5e1',
      tileBg: '#ffffff',
      tileBgOpacity: 10,
      headerBg: 'rgba(0, 0, 0, 0.25)',
    },
    patch: {
      mode: 'transparent',
      color: '#000000',
      opacity: 0,
      blur: 0,
      borderEnabled: false,
      borderColor: '#ffffff',
      borderOpacity: 0,
      radius: 12,
      textShadow: true,
    },
  },
  {
    id: 'softAmber',
    previewBg: 'rgba(42, 25, 14, 0.68)',
    previewBorder: 'rgba(245, 176, 65, 0.48)',
    previewText: '#fff4e0',
    previewAccent: '#f5b041',
    previewSecondary: '#f89d70',
    previewBlur: 14,
    previewRadius: 18,
    previewShadow: true,
    palette: {
      text: '#fff4e0',
      subtleText: '#f5d9ad',
      accent: '#f5b041',
      secondary: '#f89d70',
      tileBg: '#3b2414',
      tileBgOpacity: 46,
      headerBg: 'rgba(42, 25, 14, 0.78)',
    },
    patch: {
      mode: 'frosted',
      color: '#2a190e',
      opacity: 68,
      blur: 14,
      borderEnabled: true,
      borderColor: '#f5b041',
      borderOpacity: 48,
      radius: 18,
      textShadow: true,
    },
  },
  {
    id: 'nordicMist',
    previewBg: 'rgba(34, 51, 64, 0.70)',
    previewBorder: 'rgba(184, 216, 232, 0.46)',
    previewText: '#f0f7fa',
    previewAccent: '#9ecae1',
    previewSecondary: '#b4d4dc',
    previewBlur: 12,
    previewRadius: 22,
    previewShadow: true,
    palette: {
      text: '#f0f7fa',
      subtleText: '#cde2eb',
      accent: '#9ecae1',
      secondary: '#b4d4dc',
      tileBg: '#2e4454',
      tileBgOpacity: 44,
      headerBg: 'rgba(34, 51, 64, 0.76)',
    },
    patch: {
      mode: 'frosted',
      color: '#223340',
      opacity: 70,
      blur: 12,
      borderEnabled: true,
      borderColor: '#b8d8e8',
      borderOpacity: 46,
      radius: 22,
      textShadow: true,
    },
  },
  {
    id: 'emeraldForest',
    previewBg: 'rgba(13, 35, 29, 0.70)',
    previewBorder: 'rgba(110, 231, 183, 0.44)',
    previewText: '#ecfdf5',
    previewAccent: '#6ee7b7',
    previewSecondary: '#a7f3d0',
    previewBlur: 16,
    previewRadius: 20,
    previewShadow: true,
    palette: {
      text: '#ecfdf5',
      subtleText: '#bbf7d0',
      accent: '#6ee7b7',
      secondary: '#a7f3d0',
      tileBg: '#12382d',
      tileBgOpacity: 46,
      headerBg: 'rgba(13, 35, 29, 0.78)',
    },
    patch: {
      mode: 'frosted',
      color: '#0d231d',
      opacity: 70,
      blur: 16,
      borderEnabled: true,
      borderColor: '#6ee7b7',
      borderOpacity: 44,
      radius: 20,
      textShadow: true,
    },
  },
  {
    id: 'roseDusk',
    previewBg: 'rgba(43, 21, 37, 0.68)',
    previewBorder: 'rgba(245, 169, 184, 0.48)',
    previewText: '#fff1f5',
    previewAccent: '#f5a9b8',
    previewSecondary: '#d8b4fe',
    previewBlur: 16,
    previewRadius: 22,
    previewShadow: true,
    palette: {
      text: '#fff1f5',
      subtleText: '#fbcfe8',
      accent: '#f5a9b8',
      secondary: '#d8b4fe',
      tileBg: '#3d1c35',
      tileBgOpacity: 48,
      headerBg: 'rgba(43, 21, 37, 0.78)',
    },
    patch: {
      mode: 'frosted',
      color: '#2b1525',
      opacity: 68,
      blur: 16,
      borderEnabled: true,
      borderColor: '#f5a9b8',
      borderOpacity: 48,
      radius: 22,
      textShadow: true,
    },
  },
  {
    id: 'obsidianNoir',
    previewBg: 'rgba(12, 13, 16, 0.84)',
    previewBorder: 'rgba(255, 255, 255, 0.22)',
    previewText: '#f4f4f5',
    previewAccent: '#e4e4e7',
    previewSecondary: '#fbbf24',
    previewBlur: 10,
    previewRadius: 14,
    previewShadow: false,
    palette: {
      text: '#f4f4f5',
      subtleText: '#a1a1aa',
      accent: '#e4e4e7',
      secondary: '#fbbf24',
      tileBg: '#18181b',
      tileBgOpacity: 62,
      headerBg: 'rgba(12, 13, 16, 0.90)',
    },
    patch: {
      mode: 'solid',
      color: '#0c0d10',
      opacity: 84,
      blur: 10,
      borderEnabled: true,
      borderColor: '#ffffff',
      borderOpacity: 22,
      radius: 14,
      textShadow: false,
    },
  },
  {
    id: 'frostPaper',
    previewBg: 'rgba(247, 249, 252, 0.82)',
    previewBorder: 'rgba(15, 23, 42, 0.16)',
    previewText: '#0f172a',
    previewAccent: '#0d9488',
    previewSecondary: '#2563eb',
    previewBlur: 18,
    previewRadius: 20,
    previewShadow: false,
    palette: {
      text: '#0f172a',
      subtleText: '#475569',
      accent: '#0d9488',
      secondary: '#2563eb',
      tileBg: '#e2e8f0',
      tileBgOpacity: 65,
      headerBg: 'rgba(241, 245, 249, 0.90)',
    },
    patch: {
      mode: 'frosted',
      color: '#f7f9fc',
      opacity: 82,
      blur: 18,
      borderEnabled: true,
      borderColor: '#0f172a',
      borderOpacity: 16,
      radius: 20,
      textShadow: false,
    },
  },
  {
    id: 'sunsetCoral',
    previewBg: 'rgba(54, 24, 26, 0.68)',
    previewBorder: 'rgba(251, 146, 114, 0.48)',
    previewText: '#fff5f2',
    previewAccent: '#fb9272',
    previewSecondary: '#fcd34d',
    previewBlur: 15,
    previewRadius: 20,
    previewShadow: true,
    palette: {
      text: '#fff5f2',
      subtleText: '#fed7c3',
      accent: '#fb9272',
      secondary: '#fcd34d',
      tileBg: '#4c2123',
      tileBgOpacity: 46,
      headerBg: 'rgba(54, 24, 26, 0.78)',
    },
    patch: {
      mode: 'frosted',
      color: '#36181a',
      opacity: 68,
      blur: 15,
      borderEnabled: true,
      borderColor: '#fb9272',
      borderOpacity: 48,
      radius: 20,
      textShadow: true,
    },
  },
  {
    id: 'cobaltAurora',
    previewBg: 'rgba(17, 24, 56, 0.66)',
    previewBorder: 'rgba(56, 189, 248, 0.46)',
    previewText: '#f0f9ff',
    previewAccent: '#38bdf8',
    previewSecondary: '#34d399',
    previewBlur: 20,
    previewRadius: 22,
    previewShadow: true,
    palette: {
      text: '#f0f9ff',
      subtleText: '#bae6fd',
      accent: '#38bdf8',
      secondary: '#34d399',
      tileBg: '#172554',
      tileBgOpacity: 48,
      headerBg: 'rgba(17, 24, 56, 0.80)',
    },
    patch: {
      mode: 'frosted',
      color: '#111838',
      opacity: 66,
      blur: 20,
      borderEnabled: true,
      borderColor: '#38bdf8',
      borderOpacity: 46,
      radius: 22,
      textShadow: true,
    },
  },
];

/**
 * Applies a theme preset to both a widget's surface AND its inner color properties
 * so rendered widgets genuinely match the theme swatch and name.
 */
export function applyThemePresetToWidget(
  w: WidgetInstance,
  preset: WidgetThemePreset
): WidgetInstance {
  const p = preset.palette;
  const nextSurface: WidgetSurfaceConfig = {
    ...w.surface,
    ...preset.patch,
  };

  let nextConfig = w.config;
  switch (w.type) {
    case 'clock':
      nextConfig = { ...w.config, color: p.text, dateColor: p.subtleText };
      break;
    case 'search':
      nextConfig = { ...w.config, textColor: p.text, accentColor: p.accent };
      break;
    case 'topSites':
      nextConfig = {
        ...w.config,
        labelColor: p.text,
        tileBgColor: p.tileBg,
        tileBgOpacity: p.tileBgOpacity,
        tileBorderEnabled: preset.patch.borderEnabled,
      };
      break;
    case 'edad':
      nextConfig = {
        ...w.config,
        textColor: p.text,
        accentColor: p.accent,
        percentageColor: p.subtleText,
      };
      break;
    case 'euforia':
      nextConfig = {
        ...w.config,
        titleColor: p.text,
        textColor: p.text,
        primaryColor: p.accent,
        secondaryColor: p.secondary,
      };
      break;
    case 'latidos':
      nextConfig = { ...w.config, textColor: p.text, accentColor: p.accent };
      break;
    case 'saludo':
      nextConfig = { ...w.config, color: p.text };
      break;
    case 'viaje':
      nextConfig = { ...w.config, textColor: p.subtleText, accentColor: p.accent };
      break;
    case 'note':
      nextConfig = { ...w.config, textColor: p.text };
      break;
    case 'countdown':
      nextConfig = {
        ...w.config,
        titleColor: p.text,
        labelColor: p.subtleText,
        accentColor: p.accent,
      };
      break;
    case 'quickLinks':
      nextConfig = {
        ...w.config,
        titleColor: p.text,
        textColor: p.text,
        itemBgColor: p.tileBg,
        itemBgOpacity: p.tileBgOpacity,
      };
      break;
    case 'iframe':
      nextConfig = { ...w.config, headerBgColor: p.headerBg };
      break;
    case 'pomodoro':
      nextConfig = {
        ...w.config,
        textColor: p.text,
        accentColor: p.accent,
        breakColor: p.secondary,
      };
      break;
    case 'timer':
      nextConfig = { ...w.config, textColor: p.text, accentColor: p.accent };
      break;
    case 'todo':
      nextConfig = { ...w.config, textColor: p.text, accentColor: p.accent };
      break;
    case 'water':
      nextConfig = { ...w.config, textColor: p.text, accentColor: p.accent };
      break;
    case 'ambientSounds':
      nextConfig = { ...w.config, textColor: p.text, accentColor: p.accent };
      break;
    case 'calculator':
      nextConfig = { ...w.config, textColor: p.text, accentColor: p.accent };
      break;
  }

  return {
    ...w,
    surface: nextSurface,
    config: nextConfig,
  };
}

/**
 * Keeps widgets inside the visible viewport after window resize or monitor switches.
 */
export function clampWidgetsToViewport(
  widgets: WidgetInstance[],
  vw: number,
  vh: number
): WidgetInstance[] {
  const safeW = Math.max(360, vw);
  const safeH = Math.max(320, vh);
  const pad = 12;

  return widgets.map((w) => {
    const nextWidth = Math.min(w.width, Math.max(120, safeW - pad * 2));
    const nextHeight = Math.min(w.height, Math.max(48, safeH - pad * 2));
    const maxX = Math.max(pad, safeW - nextWidth - pad);
    const maxY = Math.max(pad, safeH - nextHeight - pad);
    const nextX = Math.min(maxX, Math.max(pad, w.x));
    const nextY = Math.min(maxY, Math.max(pad, w.y));

    if (
      nextX === w.x &&
      nextY === w.y &&
      nextWidth === w.width &&
      nextHeight === w.height
    ) {
      return w;
    }
    return {
      ...w,
      x: Math.round(nextX),
      y: Math.round(nextY),
      width: Math.round(nextWidth),
      height: Math.round(nextHeight),
    };
  });
}

/**
 * Applies a coherent, non-overlapping layout preset matched by widget TYPE
 * (not fragile hardcoded IDs). Preserves all user dates, languages, fonts, and notes.
 * If a preset expects a core widget that the user deleted, it creates one cleanly
 * instead of leaving holes or stacking existing widgets on top of each other.
 */
export function applyLayoutPreset(
  existingWidgets: WidgetInstance[],
  preset: LayoutPresetId,
  vwRaw: number,
  vhRaw: number
): WidgetInstance[] {
  const vw = Math.max(640, vwRaw);
  const vh = Math.max(520, vhRaw);
  const padX = Math.max(24, Math.min(56, Math.round(vw * 0.035)));
  const padY = Math.max(24, Math.min(48, Math.round(vh * 0.045)));
  const gap = Math.max(14, Math.min(22, Math.round(vw * 0.014)));
  const cx = Math.round(vw / 2);

  // Clone array so we can track consumed widgets cleanly by type
  const pool = existingWidgets.map((w) => ({ ...w }));
  const usedIds = new Set<string>();
  const result: WidgetInstance[] = [];
  let nextZ = 2;

  const takeOrCreate = (type: WidgetType, allowCreate: boolean): WidgetInstance | null => {
    // Prefer an already-enabled widget of that type, else any matching widget
    let match = pool.find((w) => !usedIds.has(w.id) && w.type === type && w.enabled);
    if (!match) {
      match = pool.find((w) => !usedIds.has(w.id) && w.type === type);
    }
    if (match) {
      usedIds.add(match.id);
      return match;
    }
    if (!allowCreate) return null;
    const created = createWidgetDefaults(type, `w-${type}-${Date.now()}-${nextZ}`, cx - 150, padY, nextZ);
    usedIds.add(created.id);
    return created;
  };

  const place = (
    w: WidgetInstance | null,
    x: number,
    y: number,
    width: number,
    height: number,
    enabled = true
  ) => {
    if (!w) return;
    result.push({
      ...w,
      enabled,
      x: Math.round(x),
      y: Math.round(y),
      width: Math.round(width),
      height: Math.round(height),
      zIndex: nextZ++,
    });
  };

  if (preset === 'minimal') {
    // Pure serene vertical stack calculated cumulatively — guaranteed ZERO overlap
    const clockH = Math.min(168, Math.max(118, Math.round(vh * 0.19)));
    const clockW = Math.min(460, vw - padX * 2);
    const saludoH = 74;
    const saludoW = Math.min(540, vw - padX * 2);
    const searchH = 62;
    const searchW = Math.min(580, vw - padX * 2);
    const vGap = Math.max(16, Math.round(vh * 0.025));
    const totalH = clockH + saludoH + searchH + vGap * 2;
    const startY = Math.max(padY, Math.round((vh - totalH) / 2 - vh * 0.04));

    place(takeOrCreate('clock', true), cx - clockW / 2, startY, clockW, clockH, true);
    place(takeOrCreate('saludo', true), cx - saludoW / 2, startY + clockH + vGap, saludoW, saludoH, true);
    place(
      takeOrCreate('search', true),
      cx - searchW / 2,
      startY + clockH + vGap + saludoH + vGap,
      searchW,
      searchH,
      true
    );

    // Disable all remaining widgets cleanly without moving their saved coordinates
    for (const w of pool) {
      if (!usedIds.has(w.id)) {
        result.push({ ...w, enabled: false });
      }
    }
    return clampWidgetsToViewport(result, vwRaw, vhRaw);
  }

  if (preset === 'focus') {
    // Two-column productivity workspace: left main column + right sidebar stack
    const usableW = vw - padX * 2;
    const sideW = Math.min(350, Math.max(250, Math.round(usableW * 0.29)));
    const mainW = Math.min(720, usableW - sideW - gap * 2);
    const totalGroupW = mainW + gap * 2 + sideW;
    const mainX = Math.max(padX, Math.round((vw - totalGroupW) / 2));
    const sideX = mainX + mainW + gap * 2;

    // Left column: Clock -> Saludo -> Search -> TopSites -> Viaje (bottom)
    const clockH = Math.min(138, Math.max(106, Math.round(vh * 0.16)));
    const saludoH = 56;
    const searchH = 60;
    const sitesH = 92;
    const viajeH = 58;
    const leftTotalH = clockH + saludoH + searchH + sitesH + gap * 3;
    const leftStartY = Math.max(padY, Math.round((vh - leftTotalH - viajeH - 20) / 2));

    place(takeOrCreate('clock', true), mainX, leftStartY, Math.min(400, mainW), clockH, true);
    place(takeOrCreate('saludo', false), mainX, leftStartY + clockH + 8, mainW, saludoH, true);
    const searchY = leftStartY + clockH + saludoH + gap + 8;
    place(takeOrCreate('search', true), mainX, searchY, mainW, searchH, true);
    const sitesY = searchY + searchH + gap;
    place(takeOrCreate('topSites', true), mainX, sitesY, mainW, sitesH, true);
    place(takeOrCreate('viaje', false), mainX, Math.min(vh - padY - viajeH, sitesY + sitesH + gap), Math.min(440, mainW), viajeH, true);

    // Right sidebar: Countdown -> QuickLinks -> Note (cumulative heights)
    const sideTopY = Math.max(padY, Math.round(vh * 0.08));
    const availSideH = vh - sideTopY - padY - 40;
    const cdH = Math.min(130, Math.max(108, Math.round(availSideH * 0.24)));
    const qlH = Math.min(180, Math.max(136, Math.round(availSideH * 0.34)));
    const noteH = Math.min(220, Math.max(140, availSideH - cdH - qlH - gap * 2));

    place(takeOrCreate('countdown', true), sideX, sideTopY, sideW, cdH, true);
    place(takeOrCreate('quickLinks', true), sideX, sideTopY + cdH + gap, sideW, qlH, true);
    place(takeOrCreate('note', true), sideX, sideTopY + cdH + gap + qlH + gap, sideW, noteH, true);

    // Keep any unused widgets hidden (not overlapping)
    for (const w of pool) {
      if (!usedIds.has(w.id)) {
        result.push({ ...w, enabled: false });
      }
    }
    return clampWidgetsToViewport(result, vwRaw, vhRaw);
  }

  if (preset === 'full') {
    // Full Dashboard Bento Grid: balanced top header, centered search/sites, 3-col bottom metrics + optional side note/links
    const usableW = vw - padX * 2;
    const col3W = Math.min(390, Math.floor((usableW - gap * 2) / 3));
    const row3W = col3W * 3 + gap * 2;
    const row3X = Math.round((vw - row3W) / 2);

    const searchW = Math.min(640, row3W);
    const sitesW = Math.min(660, row3W);

    const topY = padY;
    const clockH = Math.min(126, Math.max(102, Math.round(vh * 0.145)));
    const searchH = 58;
    const sitesH = 88;
    const metricsH = Math.min(168, Math.max(136, Math.round(vh * 0.2)));
    const viajeH = 52;

    // Header row: Clock (left), Saludo (center), Countdown (right)
    place(takeOrCreate('clock', true), row3X, topY, col3W, clockH, true);
    place(takeOrCreate('saludo', true), row3X + col3W + gap, topY + Math.round((clockH - 72) / 2), col3W, 72, true);
    place(takeOrCreate('countdown', true), row3X + (col3W + gap) * 2, topY + Math.round((clockH - 116) / 2), col3W, 116, true);

    // Middle focus row: Search + TopSites + optional QuickLinks/Note tucked neatly on the sides if wide enough
    const midY = topY + clockH + gap;
    const wideSides = row3W >= 960;
    const sideCardW = wideSides ? Math.min(250, Math.floor((row3W - searchW - gap * 2) / 2)) : 0;

    place(takeOrCreate('search', true), cx - searchW / 2, midY, searchW, searchH, true);
    place(takeOrCreate('topSites', true), cx - sitesW / 2, midY + searchH + Math.max(10, gap - 4), sitesW, sitesH, true);

    if (wideSides && sideCardW >= 180) {
      place(takeOrCreate('note', true), row3X, midY, sideCardW, searchH + sitesH + 10, true);
      place(takeOrCreate('quickLinks', true), row3X + row3W - sideCardW, midY, sideCardW, searchH + sitesH + 10, true);
    }

    // Bottom metrics row: Edad | Euforia | Latidos
    const bottomRowY = Math.min(
      vh - padY - metricsH - viajeH - 16,
      Math.max(midY + searchH + sitesH + gap + 12, vh - padY - metricsH - viajeH - 28)
    );
    place(takeOrCreate('edad', true), row3X, bottomRowY + Math.round((metricsH - 118) / 2), col3W, 118, true);
    place(takeOrCreate('euforia', true), row3X + col3W + gap, bottomRowY, col3W, metricsH, true);
    place(takeOrCreate('latidos', true), row3X + (col3W + gap) * 2, bottomRowY + Math.round((metricsH - 108) / 2), col3W, 108, true);

    // Footer bar: Viaje
    const viajeW = Math.min(460, row3W);
    place(
      takeOrCreate('viaje', true),
      cx - viajeW / 2,
      Math.min(vh - padY - viajeH, bottomRowY + metricsH + 12),
      viajeW,
      viajeH,
      true
    );

    // Any remaining extra widgets placed neatly below top-left or disabled so zero center pileup
    const leftovers = pool.filter((w) => !usedIds.has(w.id));
    leftovers.forEach((w, idx) => {
      if (!wideSides && (w.type === 'note' || w.type === 'quickLinks')) {
        const wW = Math.min(280, Math.floor((usableW - gap) / 2));
        place(w, padX + (idx % 2) * (wW + gap), midY + searchH + sitesH + 16, wW, 110, false);
      } else {
        result.push({ ...w, enabled: false });
      }
    });

    return clampWidgetsToViewport(result, vwRaw, vhRaw);
  }

  // 'balanced' (default airy hero layout — non-overlapping at every desktop height)
  const usableW = vw - padX * 2;
  const col3W = Math.min(370, Math.floor((usableW - gap * 2) / 3));
  const row3W = col3W * 3 + gap * 2;
  const row3X = Math.round((vw - row3W) / 2);

  const clockW = Math.min(380, usableW);
  const clockH = Math.min(132, Math.max(106, Math.round(vh * 0.15)));
  const saludoW = Math.min(540, usableW);
  const saludoH = 66;
  const searchW = Math.min(580, usableW);
  const searchH = 60;
  const sitesW = Math.min(600, usableW);
  const sitesH = 90;
  const euforiaH = Math.min(168, Math.max(142, Math.round(vh * 0.195)));
  const viajeH = 52;

  const coreVGap = Math.max(10, Math.min(18, Math.round((vh - padY * 2 - clockH - saludoH - searchH - sitesH - euforiaH - viajeH) / 5)));

  let yCursor = Math.max(padY, Math.round(vh * 0.055));
  place(takeOrCreate('clock', true), cx - clockW / 2, yCursor, clockW, clockH, true);
  yCursor += clockH + Math.max(6, coreVGap - 4);
  place(takeOrCreate('saludo', true), cx - saludoW / 2, yCursor, saludoW, saludoH, true);
  yCursor += saludoH + coreVGap;
  place(takeOrCreate('search', true), cx - searchW / 2, yCursor, searchW, searchH, true);
  yCursor += searchH + coreVGap;
  place(takeOrCreate('topSites', true), cx - sitesW / 2, yCursor, sitesW, sitesH, true);

  const rowY = Math.min(
    vh - padY - euforiaH - viajeH - 12,
    Math.max(yCursor + sitesH + coreVGap, Math.round(vh * 0.62))
  );
  place(takeOrCreate('edad', true), row3X, rowY + Math.round((euforiaH - 114) / 2), col3W, 114, true);
  place(takeOrCreate('euforia', true), row3X + col3W + gap, rowY, col3W, euforiaH, true);
  place(takeOrCreate('latidos', true), row3X + (col3W + gap) * 2, rowY + Math.round((euforiaH - 102) / 2), col3W, 102, true);

  const viajeW = Math.min(440, usableW);
  place(takeOrCreate('viaje', true), cx - viajeW / 2, Math.min(vh - padY - viajeH, rowY + euforiaH + 10), viajeW, viajeH, true);

  // Place extra user widgets cleanly in upper corners if space permits, never overlapping center
  const extras = pool.filter((w) => !usedIds.has(w.id));
  const cornerW = Math.min(260, Math.max(180, Math.round((vw - searchW) / 2 - padX - gap)));
  extras.forEach((w, idx) => {
    if (!w.enabled) {
      result.push(w);
      return;
    }
    if (cornerW >= 180) {
      const isRight = idx % 2 === 1;
      const row = Math.floor(idx / 2);
      const exX = isRight ? vw - padX - cornerW : padX;
      const exY = padY + row * (148 + gap);
      place(w, exX, Math.min(rowY - 148 - gap, exY), cornerW, Math.min(148, w.height), true);
    } else {
      result.push({ ...w, enabled: false });
    }
  });

  return clampWidgetsToViewport(result, vwRaw, vhRaw);
}

export const ROTATION_PRESETS: { minutes: number; key: string }[] = [
  { minutes: 0, key: 'off' },
  { minutes: 1, key: 'm1' },
  { minutes: 5, key: 'm5' },
  { minutes: 10, key: 'm10' },
  { minutes: 15, key: 'm15' },
  { minutes: 30, key: 'm30' },
  { minutes: 60, key: 'h1' },
  { minutes: 360, key: 'h6' },
  { minutes: 720, key: 'h12' },
  { minutes: 1440, key: 'd1' },
  { minutes: 10080, key: 'w1' },
  { minutes: 43200, key: 'mo1' },
];

export const WALLPAPER_TRANSITION_LIST: WallpaperTransitionType[] = [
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
];

export const TRANSITION_DIRECTIONS_MAP: Record<
  WallpaperTransitionType,
  WallpaperTransitionDirection[]
> = {
  none: [],
  random: [],
  fade: [],
  zoom: ['random', 'in', 'out'],
  slide: ['random', 'left', 'right', 'up', 'down'],
  blurFade: ['random', 'in', 'out'],
  curtain: ['random', 'left', 'right', 'up', 'down'],
  flip: ['random', 'left', 'right', 'up', 'down'],
  iris: ['random', 'in', 'out'],
  split: ['random', 'horizontal', 'vertical'],
};

export type EuforiaUsePresetId =
  | 'celebration'
  | 'habitStreak'
  | 'projectLaunch'
  | 'lifeChapter'
  | 'pureMinimal';

export interface EuforiaUsePreset {
  id: EuforiaUsePresetId;
  primaryColor: string;
  secondaryColor: string;
  titleColor: string;
  textColor: string;
  decimals: number;
  showSparkles: boolean;
  sparkleSize: number;
  titleFontSize: number;
  elements: EuforiaElementsLayout;
  labels: Record<AppLanguage, { name: string; desc: string; title: string }>;
}

export const EUFORIA_USE_PRESETS: EuforiaUsePreset[] = [
  {
    id: 'celebration',
    primaryColor: '#5BCEFA',
    secondaryColor: '#F5A9B8',
    titleColor: '#FFFFFF',
    textColor: '#FFFFFF',
    decimals: 7,
    showSparkles: true,
    sparkleSize: 10,
    titleFontSize: 1.05,
    elements: {
      title: { visible: true, position: 'top-center' },
      odometer: { visible: true, position: 'center' },
      milestone: { visible: true, position: 'bottom-center' },
      breakdown: { visible: true, position: 'bottom-center' },
      percentage: { visible: true, position: 'bottom-center' },
      startStamp: { visible: true, position: 'bottom-center' },
    },
    labels: {
      es: { name: 'Aniversario especial', desc: 'Clásico centrado con destellos y todos los detalles', title: 'Nuestro tiempo' },
      en: { name: 'Special anniversary', desc: 'Classic centered card with sparkles and full details', title: 'Our time together' },
      ru: { name: 'Особая годовщина', desc: 'Классическая композиция по центру с искрами', title: 'Наше время' },
      pl: { name: 'Wyjątkowa rocznica', desc: 'Klasyczny układ pośrodku z iskierkami i szczegółami', title: 'Nasz czas' },
      de: { name: 'Besonderes Jubiläum', desc: 'Klassisch zentriert mit Funkeln und allen Details', title: 'Unsere Zeit' },
      pt: { name: 'Aniversário especial', desc: 'Clássico centralizado com brilhos e detalhes', title: 'Nosso tempo' },
    },
  },
  {
    id: 'habitStreak',
    primaryColor: '#34D399',
    secondaryColor: '#38BDF8',
    titleColor: '#ECFDF5',
    textColor: '#F0FDF4',
    decimals: 2,
    showSparkles: false,
    sparkleSize: 8,
    titleFontSize: 0.9,
    elements: {
      title: { visible: true, position: 'top-left' },
      startStamp: { visible: true, position: 'top-right' },
      odometer: { visible: true, position: 'center' },
      breakdown: { visible: true, position: 'bottom-left' },
      milestone: { visible: true, position: 'bottom-right' },
      percentage: { visible: false, position: 'bottom-center' },
    },
    labels: {
      es: { name: 'Racha de hábito', desc: 'Enfocado en constancia, días acumulados e hitos', title: 'Racha activa' },
      en: { name: 'Habit streak', desc: 'Focused on consistency, accumulated days, and milestones', title: 'Active streak' },
      ru: { name: 'Серия привычки', desc: 'Фокус на постоянстве, днях и достигнутых вехах', title: 'Серия без срывов' },
      pl: { name: 'Seria nawyku', desc: 'Skupiony na regularności, dniach i kamieniach milowych', title: 'Aktywna seria' },
      de: { name: 'Gewohnheitsserie', desc: 'Fokus auf Konstanz, Tage und Meilensteine', title: 'Aktive Serie' },
      pt: { name: 'Sequência de hábito', desc: 'Focado em constância, dias acumulados e marcos', title: 'Sequência ativa' },
    },
  },
  {
    id: 'projectLaunch',
    primaryColor: '#F59E0B',
    secondaryColor: '#818CF8',
    titleColor: '#FEF3C7',
    textColor: '#F8FAFC',
    decimals: 4,
    showSparkles: false,
    sparkleSize: 8,
    titleFontSize: 0.92,
    elements: {
      title: { visible: true, position: 'top-left' },
      percentage: { visible: true, position: 'top-right' },
      odometer: { visible: true, position: 'middle-left' },
      breakdown: { visible: true, position: 'middle-right' },
      milestone: { visible: true, position: 'bottom-left' },
      startStamp: { visible: true, position: 'bottom-right' },
    },
    labels: {
      es: { name: 'Proyecto en marcha', desc: 'Tablero en dos columnas con progreso y fecha de inicio', title: 'En producción' },
      en: { name: 'Live project', desc: 'Two-column dashboard with progress and launch stamp', title: 'Live since launch' },
      ru: { name: 'Активный проект', desc: 'Панель в две колонки с прогрессом и датой запуска', title: 'В работе' },
      pl: { name: 'Projekt w toku', desc: 'Układ dwukolumnowy z postępem i datą startu', title: 'Od premiery' },
      de: { name: 'Laufendes Projekt', desc: 'Zweispaltiges Board mit Fortschritt und Startdatum', title: 'Seit dem Start' },
      pt: { name: 'Projeto no ar', desc: 'Painel em duas colunas com progresso e data inicial', title: 'No ar desde' },
    },
  },
  {
    id: 'lifeChapter',
    primaryColor: '#FBBF24',
    secondaryColor: '#FB7185',
    titleColor: '#FFFBEB',
    textColor: '#FFF7ED',
    decimals: 6,
    showSparkles: true,
    sparkleSize: 11,
    titleFontSize: 1.15,
    elements: {
      title: { visible: true, position: 'top-left' },
      odometer: { visible: true, position: 'middle-left' },
      milestone: { visible: true, position: 'middle-right' },
      breakdown: { visible: true, position: 'bottom-left' },
      startStamp: { visible: true, position: 'bottom-right' },
      percentage: { visible: true, position: 'top-right' },
    },
    labels: {
      es: { name: 'Nueva etapa vital', desc: 'Diseño editorial asimétrico con tonos dorados cálidos', title: 'Nuevo capítulo' },
      en: { name: 'New life chapter', desc: 'Editorial asymmetric layout with warm golden accents', title: 'New chapter' },
      ru: { name: 'Новый этап жизни', desc: 'Асимметричная вёрстка в тёплых золотистых тонах', title: 'Новая глава' },
      pl: { name: 'Nowy rozdział', desc: 'Asymetryczny układ redakcyjny w ciepłych tonach złota', title: 'Nowy rozdział' },
      de: { name: 'Neuer Lebensabschnitt', desc: 'Asymmetrisches Editorial-Layout in warmem Gold', title: 'Neues Kapitel' },
      pt: { name: 'Nova fase de vida', desc: 'Layout editorial assimétrico em tons dourados', title: 'Novo capítulo' },
    },
  },
  {
    id: 'pureMinimal',
    primaryColor: '#E2E8F0',
    secondaryColor: '#94A3B8',
    titleColor: '#FFFFFF',
    textColor: '#F8FAFC',
    decimals: 0,
    showSparkles: false,
    sparkleSize: 8,
    titleFontSize: 0.85,
    elements: {
      title: { visible: true, position: 'top-center' },
      odometer: { visible: true, position: 'center' },
      breakdown: { visible: true, position: 'bottom-center' },
      milestone: { visible: false, position: 'bottom-center' },
      percentage: { visible: false, position: 'bottom-center' },
      startStamp: { visible: false, position: 'bottom-center' },
    },
    labels: {
      es: { name: 'Minimalista puro', desc: 'Solo título, contador limpio sin decimales y desglose', title: 'Tiempo' },
      en: { name: 'Pure minimal', desc: 'Title, clean integer counter, and breakdown only', title: 'Time' },
      ru: { name: 'Чистый минимализм', desc: 'Только заголовок, целое число и краткая разбивка', title: 'Время' },
      pl: { name: 'Czysty minimalizm', desc: 'Tylko tytuł, licznik bez ułamków i podsumowanie', title: 'Czas' },
      de: { name: 'Pur minimalistisch', desc: 'Nur Titel, ganzer Zähler und kompakte Aufschlüsselung', title: 'Zeit' },
      pt: { name: 'Minimalista puro', desc: 'Apenas título, contador inteiro limpo e resumo', title: 'Tempo' },
    },
  },
];

export interface EnhanceLabelSet {
  searchSettingsPlaceholder: (activeLangName: string, isSpanish: boolean) => string;
  searchBilingualHint: (activeLangName: string, isSpanish: boolean) => string;
  noSearchResults: string;
  undoBtn: string;
  undoTooltip: string;
  layoutPresetsTitle: string;
  layoutPresetsHint: string;
  layoutPresets: Record<LayoutPresetId, string>;
  layoutPresetDescs: Record<LayoutPresetId, string>;
  widgetThemesTitle: string;
  widgetThemesHint: string;
  widgetThemes: Record<WidgetThemePresetId, string>;
  widgetThemeDescs: Record<WidgetThemePresetId, string>;
  themeApplied: string;
  presetApplied: string;
  customCss: {
    title: string;
    hint: string;
    enableToggle: string;
    placeholder: string;
    clearBtn: string;
    selectorsHint: string;
  };
  customFonts: {
    title: string;
    hint: string;
    uploadBtn: string;
    systemLabel: string;
    systemPlaceholder: string;
    addSystemBtn: string;
    googleFontsLink: string;
    googleFontsHint: string;
    empty: string;
    badgeFile: string;
    badgeSystem: string;
    addedFile: string;
    addedSystem: string;
    invalidFile: string;
  };
  credits: {
    title: string;
    hint: string;
    visibleLabel: string;
    showControlsLabel: string;
    hoverOnlyLabel: string;
    positionLabel: string;
    opacityLabel: string;
    sizeLabel: string;
    positions: Record<CreditsPosition, string>;
    sizes: Record<CreditsSize, string>;
    cssClassHint: string;
  };
  rotation: {
    customLabel: string;
    customPlaceholder: string;
    customHint: string;
    presets: Record<string, string>;
  };
  transitions: {
    title: string;
    hint: string;
    durationLabel: string;
    directionLabel: string;
    previewBtn: string;
    directions: Record<WallpaperTransitionDirection, string>;
    types: Record<WallpaperTransitionType, string>;
  };
  localPath: {
    modeSingle: string;
    modeFolder: string;
    singlePathLabel: string;
    singlePathPlaceholder: string;
    pickFileBtn: string;
    folderPathLabel: string;
    folderPathPlaceholder: string;
    pickFolderBtn: string;
    folderCount: string;
    clearBtn: string;
    privacyNote: string;
    activeFileLabel: string;
    randomPickBtn: string;
  };
  preloadStatus: string;
  wallpaperControls: {
    previousPhoto: string;
    nextPhoto: string;
    lockPhoto: string;
    unlockPhoto: string;
    lockedBadge: string;
    historyLabel: string;
  };
  storageWarning: string;
}

export const ENHANCE_LABELS: Record<AppLanguage, EnhanceLabelSet> = {
  es: {
    searchSettingsPlaceholder: (langName, isEs) =>
      isEs ? `Buscar ajustes (${langName})…` : `Buscar ajustes (${langName} o Español)…`,
    searchBilingualHint: (langName, isEs) =>
      isEs
        ? `Buscando en ${langName}.`
        : `Puedes buscar en ${langName} o en Español.`,
    noSearchResults: 'No se encontraron secciones para esa búsqueda.',
    undoBtn: 'Deshacer',
    undoTooltip: 'Revertir el último cambio (Ctrl+Z)',
    layoutPresetsTitle: 'Disposiciones predeterminadas',
    layoutPresetsHint:
      'Organiza los widgets en zonas coherentes sin superposiciones, conservando tus fechas, fuentes y ajustes.',
    layoutPresets: {
      balanced: 'Equilibrado',
      minimal: 'Minimalista',
      focus: 'Enfoque',
      full: 'Panel completo',
    },
    layoutPresetDescs: {
      balanced: 'Reloj, búsqueda y métricas abajo',
      minimal: 'Solo reloj, saludo y búsqueda',
      focus: 'Columna principal + barra lateral',
      full: 'Cuadrícula completa con todos los paneles',
    },
    widgetThemesTitle: 'Temas para todos los widgets',
    widgetThemesHint:
      'Aplica fondo, desenfoque, color de borde y paleta de texto/acentos coherentes a todos los widgets.',
    widgetThemes: {
      nightGlass: 'Cristal nocturno',
      minimalInk: 'Tinta mínima',
      softAmber: 'Ámbar suave',
      nordicMist: 'Bruma nórdica',
      emeraldForest: 'Bosque esmeralda',
      roseDusk: 'Ocaso rosado',
      obsidianNoir: 'Obsidiana mate',
      frostPaper: 'Papel escarchado',
      sunsetCoral: 'Atardecer coral',
      cobaltAurora: 'Aurora cobalto',
    },
    widgetThemeDescs: {
      nightGlass: 'Azul noche translúcido y acento celeste',
      minimalInk: 'Sin caja ni borde, solo texto limpio',
      softAmber: 'Cristal cálido oscuro y borde dorado',
      nordicMist: 'Pizarra glaciar fría con borde claro',
      emeraldForest: 'Verde bosque profundo con acentos menta',
      roseDusk: 'Ciruela suave con destellos rosa y lila',
      obsidianNoir: 'Negro mate de alto contraste con ámbar',
      frostPaper: 'Superficie clara esmerilada con tinta oscura',
      sunsetCoral: 'Terracota cálido con coral y dorado',
      cobaltAurora: 'Índigo profundo con cian y esmeralda',
    },
    themeApplied: 'Tema aplicado a todos los widgets',
    presetApplied: 'Disposición aplicada',
    customCss: {
      title: 'CSS personalizado',
      hint: 'Se aplica al final de la cascada con prioridad sobre todos los demás estilos de la extensión.',
      enableToggle: 'Activar CSS personalizado',
      placeholder:
        '/* Ejemplo: */\n.eifokladka-widget-surface {\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);\n}\n.eifokladka-photo-credits {\n  letter-spacing: 0.04em;\n}',
      clearBtn: 'Limpiar CSS',
      selectorsHint:
        'Selectores útiles: .eifokladka-widget, .eifokladka-widget-surface, [data-widget-type="clock"], [data-widget-id="..."], .eifokladka-wallpaper, .eifokladka-photo-credits, .eifokladka-wallpaper-controls',
    },
    customFonts: {
      title: 'Fuentes personales',
      hint: 'Sube un archivo (.ttf, .otf, .woff, .woff2) o añade una fuente instalada en tu sistema por su nombre.',
      uploadBtn: 'Subir fuente',
      systemLabel: 'O añadir por nombre del sistema',
      systemPlaceholder: 'Ej: Inter, Fira Code, JetBrains Mono…',
      addSystemBtn: 'Añadir',
      googleFontsLink: 'Explorar en fonts.google.com',
      googleFontsHint: 'Descarga cualquier fuente desde Google Fonts y súbela aquí.',
      empty: 'Aún no has añadido fuentes personales.',
      badgeFile: 'Archivo',
      badgeSystem: 'Sistema',
      addedFile: 'Fuente añadida',
      addedSystem: 'Fuente del sistema añadida',
      invalidFile: 'Formato no compatible. Usa .ttf, .otf, .woff o .woff2.',
    },
    credits: {
      title: 'Créditos de imagen y controles',
      hint: 'Personaliza la visibilidad, posición, opacidad y tamaño de los créditos de la foto de fondo.',
      visibleLabel: 'Mostrar créditos de imagen',
      showControlsLabel: 'Mostrar botones de anterior / fijar / siguiente',
      hoverOnlyLabel: 'Mostrar solo al pasar el ratón',
      positionLabel: 'Posición',
      opacityLabel: 'Opacidad',
      sizeLabel: 'Tamaño',
      positions: {
        'bottom-left': 'Abajo izq.',
        'bottom-center': 'Abajo centro',
        'bottom-right': 'Abajo der.',
        'top-left': 'Arriba izq.',
        'top-right': 'Arriba der.',
      },
      sizes: { xs: 'Pequeño', sm: 'Normal', md: 'Grande' },
      cssClassHint: 'Clase CSS seleccionable en el editor: .eifokladka-photo-credits y .eifokladka-wallpaper-controls',
    },
    rotation: {
      customLabel: 'Valor personalizado (minutos)',
      customPlaceholder: 'Ej: 45',
      customHint: 'Mínimo 1 minuto.',
      presets: {
        off: 'Desactivada',
        m1: '1 min',
        m5: '5 min',
        m10: '10 min',
        m15: '15 min',
        m30: '30 min',
        h1: '1 hora',
        h6: '6 horas',
        h12: '12 horas',
        d1: '1 día',
        w1: '1 semana',
        mo1: 'Mensual',
      },
    },
    transitions: {
      title: 'Animación de cambio de foto',
      hint: 'Elige la transición, dirección y duración individual. La vista previa utiliza las fotos precargadas integradas.',
      durationLabel: 'Duración',
      directionLabel: 'Dirección / sentido',
      previewBtn: 'Probar transición',
      directions: {
        random: 'Aleatoria',
        in: 'Entrar / acercar',
        out: 'Salir / alejar',
        left: 'Izquierda',
        right: 'Derecha',
        up: 'Arriba',
        down: 'Abajo',
        horizontal: 'Horizontal (puertas)',
        vertical: 'Vertical (telón)',
      },
      types: {
        none: 'Instantánea',
        random: 'Aleatoria',
        fade: 'Fundido suave',
        zoom: 'Zoom',
        slide: 'Deslizamiento',
        blurFade: 'Desenfoque',
        curtain: 'Cortinilla',
        flip: 'Giro 3D',
        iris: 'Iris circular',
        split: 'Apertura doble',
      },
    },
    localPath: {
      modeSingle: 'Imagen única',
      modeFolder: 'Galería aleatoria',
      singlePathLabel: 'Galería local privada',
      singlePathPlaceholder: '',
      pickFileBtn: 'Añadir imagen',
      folderPathLabel: 'Añadir varias imágenes o carpeta',
      folderPathPlaceholder: '',
      pickFolderBtn: 'Añadir carpeta',
      folderCount: 'imágenes guardadas localmente (IndexedDB)',
      clearBtn: 'Vaciar galería',
      privacyNote:
        'Las imágenes se guardan de forma privada en IndexedDB dentro de tu navegador, sin salir nunca de tu dispositivo. Firefox bloquea las rutas file:// desde nuevas pestañas.',
      activeFileLabel: 'Imagen activa:',
      randomPickBtn: 'Elegir otra al azar',
    },
    preloadStatus: '1 foto activa +',
    wallpaperControls: {
      previousPhoto: 'Foto anterior',
      nextPhoto: 'Siguiente foto',
      lockPhoto: 'Fijar foto actual',
      unlockPhoto: 'Desbloquear rotación',
      lockedBadge: 'Foto fijada',
      historyLabel: 'Historial reciente:',
    },
    storageWarning:
      'El almacenamiento local está lleno o restringido. Prueba a limpiar datos innecesarios.',
  },
  en: {
    searchSettingsPlaceholder: (langName, isEs) =>
      isEs ? `Search settings (${langName})…` : `Search settings (${langName} or Español)…`,
    searchBilingualHint: (langName, isEs) =>
      isEs
        ? `Searching in ${langName}.`
        : `You can search in ${langName} or Español.`,
    noSearchResults: 'No sections matched that search.',
    undoBtn: 'Undo',
    undoTooltip: 'Revert the last change (Ctrl+Z)',
    layoutPresetsTitle: 'Layout presets',
    layoutPresetsHint:
      'Arranges widgets into clean, non-overlapping zones while keeping your dates, fonts, and settings.',
    layoutPresets: {
      balanced: 'Balanced',
      minimal: 'Minimal',
      focus: 'Focus',
      full: 'Full dashboard',
    },
    layoutPresetDescs: {
      balanced: 'Clock, search, and metrics below',
      minimal: 'Clock, greeting, and search only',
      focus: 'Main column + side panel',
      full: 'Complete grid with every panel',
    },
    widgetThemesTitle: 'Themes for all widgets',
    widgetThemesHint:
      'Applies matching background, blur, border color, and text/accent palette to every widget.',
    widgetThemes: {
      nightGlass: 'Night glass',
      minimalInk: 'Minimal ink',
      softAmber: 'Soft amber',
      nordicMist: 'Nordic mist',
      emeraldForest: 'Emerald forest',
      roseDusk: 'Rose dusk',
      obsidianNoir: 'Obsidian noir',
      frostPaper: 'Frost paper',
      sunsetCoral: 'Sunset coral',
      cobaltAurora: 'Cobalt aurora',
    },
    widgetThemeDescs: {
      nightGlass: 'Deep night blue glass with sky accent',
      minimalInk: 'No box or border, clean text only',
      softAmber: 'Warm dark glass with golden border',
      nordicMist: 'Cool glacier slate with light border',
      emeraldForest: 'Deep forest glass with crisp mint accents',
      roseDusk: 'Velvet plum glass with blush & lilac glow',
      obsidianNoir: 'High-contrast matte black with warm gold',
      frostPaper: 'Bright frosted light surface with dark ink',
      sunsetCoral: 'Warm twilight terracotta with coral & gold',
      cobaltAurora: 'Deep indigo glass with cyan & emerald',
    },
    themeApplied: 'Theme applied to all widgets',
    presetApplied: 'Layout preset applied',
    customCss: {
      title: 'Custom CSS',
      hint: 'Applied at the end of the cascade with priority over all other extension styles.',
      enableToggle: 'Enable custom CSS',
      placeholder:
        '/* Example: */\n.eifokladka-widget-surface {\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);\n}\n.eifokladka-photo-credits {\n  letter-spacing: 0.04em;\n}',
      clearBtn: 'Clear CSS',
      selectorsHint:
        'Useful selectors: .eifokladka-widget, .eifokladka-widget-surface, [data-widget-type="clock"], [data-widget-id="..."], .eifokladka-wallpaper, .eifokladka-photo-credits, .eifokladka-wallpaper-controls',
    },
    customFonts: {
      title: 'Personal fonts',
      hint: 'Upload a font file (.ttf, .otf, .woff, .woff2) or add a font installed on your system by name.',
      uploadBtn: 'Upload font',
      systemLabel: 'Or add by system font name',
      systemPlaceholder: 'E.g., Inter, Fira Code, JetBrains Mono…',
      addSystemBtn: 'Add',
      googleFontsLink: 'Browse fonts.google.com',
      googleFontsHint: 'Download any font from Google Fonts and upload it here.',
      empty: 'No personal fonts added yet.',
      badgeFile: 'File',
      badgeSystem: 'System',
      addedFile: 'Font added',
      addedSystem: 'System font added',
      invalidFile: 'Unsupported format. Use .ttf, .otf, .woff, or .woff2.',
    },
    credits: {
      title: 'Image credits & controls',
      hint: 'Customize visibility, position, opacity, and size of the background photo credits.',
      visibleLabel: 'Show image credits',
      showControlsLabel: 'Show previous / pin / next buttons',
      hoverOnlyLabel: 'Show on hover only',
      positionLabel: 'Position',
      opacityLabel: 'Opacity',
      sizeLabel: 'Size',
      positions: {
        'bottom-left': 'Bottom left',
        'bottom-center': 'Bottom center',
        'bottom-right': 'Bottom right',
        'top-left': 'Top left',
        'top-right': 'Top right',
      },
      sizes: { xs: 'Small', sm: 'Normal', md: 'Large' },
      cssClassHint: 'Selectable CSS classes in the editor: .eifokladka-photo-credits and .eifokladka-wallpaper-controls',
    },
    rotation: {
      customLabel: 'Custom value (minutes)',
      customPlaceholder: 'E.g., 45',
      customHint: 'Minimum 1 minute.',
      presets: {
        off: 'Off',
        m1: '1 min',
        m5: '5 min',
        m10: '10 min',
        m15: '15 min',
        m30: '30 min',
        h1: '1 hour',
        h6: '6 hours',
        h12: '12 hours',
        d1: '1 day',
        w1: '1 week',
        mo1: 'Monthly',
      },
    },
    transitions: {
      title: 'Wallpaper change animation',
      hint: 'Choose transition, direction, and individual duration. Previews use the bundled preloaded photos.',
      durationLabel: 'Duration',
      directionLabel: 'Direction',
      previewBtn: 'Test transition',
      directions: {
        random: 'Random',
        in: 'In / zoom in',
        out: 'Out / zoom out',
        left: 'Left',
        right: 'Right',
        up: 'Up',
        down: 'Down',
        horizontal: 'Horizontal (doors)',
        vertical: 'Vertical (split)',
      },
      types: {
        none: 'Instant',
        random: 'Random',
        fade: 'Smooth fade',
        zoom: 'Zoom',
        slide: 'Slide',
        blurFade: 'Blur fade',
        curtain: 'Curtain',
        flip: '3D flip',
        iris: 'Circular iris',
        split: 'Split reveal',
      },
    },
    localPath: {
      modeSingle: 'Single image',
      modeFolder: 'Random gallery',
      singlePathLabel: 'Private local gallery',
      singlePathPlaceholder: '',
      pickFileBtn: 'Add image',
      folderPathLabel: 'Add multiple images or folder',
      folderPathPlaceholder: '',
      pickFolderBtn: 'Add folder',
      folderCount: 'images stored locally (IndexedDB)',
      clearBtn: 'Clear gallery',
      privacyNote:
        'Images are stored privately in IndexedDB inside your browser and never leave your device. Firefox blocks direct file:// paths from new-tab pages.',
      activeFileLabel: 'Active image:',
      randomPickBtn: 'Pick another at random',
    },
    preloadStatus: '1 active photo +',
    wallpaperControls: {
      previousPhoto: 'Previous photo',
      nextPhoto: 'Next photo',
      lockPhoto: 'Pin current photo',
      unlockPhoto: 'Unlock rotation',
      lockedBadge: 'Photo pinned',
      historyLabel: 'Recent history:',
    },
    storageWarning:
      'Local storage is full or restricted. Try clearing unnecessary data.',
  },
  ru: {
    searchSettingsPlaceholder: (langName, isEs) =>
      isEs ? `Поиск (${langName})…` : `Поиск (${langName} или Español)…`,
    searchBilingualHint: (langName, isEs) =>
      isEs ? `Поиск на ${langName}.` : `Поиск работает на ${langName} и на Español.`,
    noSearchResults: 'Ничего не найдено по этому запросу.',
    undoBtn: 'Отменить',
    undoTooltip: 'Отменить последнее изменение (Ctrl+Z)',
    layoutPresetsTitle: 'Готовые раскладки',
    layoutPresetsHint:
      'Распределяет виджеты по зонам без наложений, сохраняя ваши даты, шрифты и настройки.',
    layoutPresets: {
      balanced: 'Сбалансированная',
      minimal: 'Минимализм',
      focus: 'Фокус',
      full: 'Полная панель',
    },
    layoutPresetDescs: {
      balanced: 'Часы, поиск и метрики внизу',
      minimal: 'Только часы, приветствие и поиск',
      focus: 'Основная колонка + боковая панель',
      full: 'Полная сетка со всеми блоками',
    },
    widgetThemesTitle: 'Темы для всех виджетов',
    widgetThemesHint:
      'Применяет согласованный фон, размытие, цвет рамки и палитру текста/акцентов ко всем виджетам.',
    widgetThemes: {
      nightGlass: 'Ночное стекло',
      minimalInk: 'Чистый текст',
      softAmber: 'Мягкий янтарь',
      nordicMist: 'Северная дымка',
      emeraldForest: 'Изумрудный лес',
      roseDusk: 'Розовый закат',
      obsidianNoir: 'Матовый обсидиан',
      frostPaper: 'Морозная бумага',
      sunsetCoral: 'Коралловый закат',
      cobaltAurora: 'Кобальт и аврора',
    },
    widgetThemeDescs: {
      nightGlass: 'Тёмно-синее стекло и голубой акцент',
      minimalInk: 'Без рамки и фона, только чистый текст',
      softAmber: 'Тёплое стекло и золотистая рамка',
      nordicMist: 'Холодный сланец и светлая рамка',
      emeraldForest: 'Глубокий хвойный оттенок и мятный акцент',
      roseDusk: 'Бархатная слива с розовым и лиловым',
      obsidianNoir: 'Контрастный чёрный с золотым штрихом',
      frostPaper: 'Светлое матовое стекло и тёмный текст',
      sunsetCoral: 'Тёплая терракота с кораллом и золотом',
      cobaltAurora: 'Глубокий индиго с бирюзой и изумрудом',
    },
    themeApplied: 'Тема применена ко всем виджетам',
    presetApplied: 'Раскладка применена',
    customCss: {
      title: 'Пользовательский CSS',
      hint: 'Применяется поверх всех остальных стилей расширения.',
      enableToggle: 'Включить свой CSS',
      placeholder:
        '/* Пример: */\n.eifokladka-widget-surface {\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);\n}\n.eifokladka-photo-credits {\n  letter-spacing: 0.04em;\n}',
      clearBtn: 'Очистить CSS',
      selectorsHint:
        'Селекторы: .eifokladka-widget, .eifokladka-widget-surface, [data-widget-type="clock"], .eifokladka-wallpaper, .eifokladka-photo-credits, .eifokladka-wallpaper-controls',
    },
    customFonts: {
      title: 'Личные шрифты',
      hint: 'Загрузите файл (.ttf, .otf, .woff, .woff2) или добавьте системный шрифт по имени.',
      uploadBtn: 'Загрузить шрифт',
      systemLabel: 'Или по имени в системе',
      systemPlaceholder: 'Напр.: Inter, Fira Code…',
      addSystemBtn: 'Добавить',
      googleFontsLink: 'Открыть fonts.google.com',
      googleFontsHint: 'Скачайте шрифт с Google Fonts и загрузите его здесь.',
      empty: 'Личные шрифты ещё не добавлены.',
      badgeFile: 'Файл',
      badgeSystem: 'Система',
      addedFile: 'Шрифт добавлен',
      addedSystem: 'Системный шрифт добавлен',
      invalidFile: 'Неподдерживаемый формат (.ttf, .otf, .woff, .woff2).',
    },
    credits: {
      title: 'Подпись фото и управление',
      hint: 'Настройте отображение, позицию, прозрачность и размер подписи к фону.',
      visibleLabel: 'Показывать подпись изображения',
      showControlsLabel: 'Показывать кнопки назад / закрепить / далее',
      hoverOnlyLabel: 'Показывать только при наведении',
      positionLabel: 'Позиция',
      opacityLabel: 'Прозрачность',
      sizeLabel: 'Размер',
      positions: {
        'bottom-left': 'Снизу слева',
        'bottom-center': 'Снизу центр',
        'bottom-right': 'Снизу справа',
        'top-left': 'Сверху слева',
        'top-right': 'Сверху справа',
      },
      sizes: { xs: 'Мелкий', sm: 'Обычный', md: 'Крупный' },
      cssClassHint: 'CSS-классы для редактора: .eifokladka-photo-credits и .eifokladka-wallpaper-controls',
    },
    rotation: {
      customLabel: 'Своё значение (минуты)',
      customPlaceholder: 'Напр.: 45',
      customHint: 'Минимум 1 минута.',
      presets: {
        off: 'Выкл.',
        m1: '1 мин',
        m5: '5 мин',
        m10: '10 мин',
        m15: '15 мин',
        m30: '30 мин',
        h1: '1 час',
        h6: '6 часов',
        h12: '12 часов',
        d1: '1 день',
        w1: '1 неделя',
        mo1: 'Раз в месяц',
      },
    },
    transitions: {
      title: 'Анимация смены фото',
      hint: 'Выберите переход, направление и длительность. Предпросмотр использует встроенные фото.',
      durationLabel: 'Длительность',
      directionLabel: 'Направление',
      previewBtn: 'Проверить переход',
      directions: {
        random: 'Случайное',
        in: 'Внутрь / приблизить',
        out: 'Наружу / отдалить',
        left: 'Влево',
        right: 'Вправо',
        up: 'Вверх',
        down: 'Вниз',
        horizontal: 'Горизонтально (створки)',
        vertical: 'Вертикально (раскрытие)',
      },
      types: {
        none: 'Без анимации',
        random: 'Случайная',
        fade: 'Плавное затухание',
        zoom: 'Зум',
        slide: 'Сдвиг',
        blurFade: 'Размытие',
        curtain: 'Шторка',
        flip: '3D-поворот',
        iris: 'Диафрагма',
        split: 'Двойные створки',
      },
    },
    localPath: {
      modeSingle: 'Одно изображение',
      modeFolder: 'Случайная галерея',
      singlePathLabel: 'Локальная приватная галерея',
      singlePathPlaceholder: '',
      pickFileBtn: 'Добавить изображение',
      folderPathLabel: 'Добавить несколько изображений или папку',
      folderPathPlaceholder: '',
      pickFolderBtn: 'Добавить папку',
      folderCount: 'изображений сохранено локально (IndexedDB)',
      clearBtn: 'Очистить галерею',
      privacyNote:
        'Изображения хранятся локально в IndexedDB вашего браузера и не покидают устройство. Firefox блокирует прямые пути file:// на новой вкладке.',
      activeFileLabel: 'Активный файл:',
      randomPickBtn: 'Случайное другое',
    },
    preloadStatus: '1 активное фото +',
    wallpaperControls: {
      previousPhoto: 'Предыдущее фото',
      nextPhoto: 'Следующее фото',
      lockPhoto: 'Закрепить текущее фото',
      unlockPhoto: 'Разблокировать смену',
      lockedBadge: 'Фото закреплено',
      historyLabel: 'История:',
    },
    storageWarning: 'Локальное хранилище переполнено или ограничено.',
  },
  pl: {
    searchSettingsPlaceholder: (langName, isEs) =>
      isEs ? `Szukaj (${langName})…` : `Szukaj (${langName} lub Español)…`,
    searchBilingualHint: (langName, isEs) =>
      isEs ? `Wyszukiwanie w ${langName}.` : `Wyszukiwanie działa w ${langName} i po Español.`,
    noSearchResults: 'Nie znaleziono sekcji pasujących do wyszukiwania.',
    undoBtn: 'Cofnij',
    undoTooltip: 'Cofnij ostatnią zmianę (Ctrl+Z)',
    layoutPresetsTitle: 'Gotowe układy',
    layoutPresetsHint:
      'Rozmieszcza widżety w logicznych strefach bez nakładania, zachowując daty, czcionki i ustawienia.',
    layoutPresets: {
      balanced: 'Zrównoważony',
      minimal: 'Minimalny',
      focus: 'Skupienie',
      full: 'Pełny panel',
    },
    layoutPresetDescs: {
      balanced: 'Zegar, szukanie i metryki u dołu',
      minimal: 'Tylko zegar, powitanie i szukanie',
      focus: 'Główna kolumna + panel boczny',
      full: 'Pełna siatka ze wszystkimi blokami',
    },
    widgetThemesTitle: 'Motywy dla wszystkich widżetów',
    widgetThemesHint:
      'Nadaje spójne tło, rozmycie, kolor ramki i paletę tekstu/akcentów wszystkim widżetom.',
    widgetThemes: {
      nightGlass: 'Nocne szkło',
      minimalInk: 'Czysty tekst',
      softAmber: 'Miękki bursztyn',
      nordicMist: 'Nordycka mgła',
      emeraldForest: 'Szmaragdowy las',
      roseDusk: 'Różany zmierzch',
      obsidianNoir: 'Matowy obsydian',
      frostPaper: 'Mroźny papier',
      sunsetCoral: 'Koralowy zachód',
      cobaltAurora: 'Kobaltowa zorza',
    },
    widgetThemeDescs: {
      nightGlass: 'Granatowe szkło i błękitny akcent',
      minimalInk: 'Bez tła i ramki, sam czysty tekst',
      softAmber: 'Ciepłe szkło i złota ramka',
      nordicMist: 'Chłodny łupek i jasna ramka',
      emeraldForest: 'Głęboka zieleń lasu z miętowym akcentem',
      roseDusk: 'Aksamitna śliwka z różem i lilią',
      obsidianNoir: 'Kontrastowa matowa czerń ze złotem',
      frostPaper: 'Jasna matowa tafla z ciemnym pismem',
      sunsetCoral: 'Ciepła terakota z koralem i złotem',
      cobaltAurora: 'Głębokie indygo z cyjanem i szmaragdem',
    },
    themeApplied: 'Motyw zastosowany do wszystkich widżetów',
    presetApplied: 'Układ zastosowany',
    customCss: {
      title: 'Własny CSS',
      hint: 'Stosowany z najwyższym priorytetem nad wszystkimi innymi stylami.',
      enableToggle: 'Włącz własny CSS',
      placeholder:
        '/* Przykład: */\n.eifokladka-widget-surface {\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);\n}\n.eifokladka-photo-credits {\n  letter-spacing: 0.04em;\n}',
      clearBtn: 'Wyczyść CSS',
      selectorsHint:
        'Selektory: .eifokladka-widget, .eifokladka-widget-surface, [data-widget-type="clock"], .eifokladka-wallpaper, .eifokladka-photo-credits, .eifokladka-wallpaper-controls',
    },
    customFonts: {
      title: 'Własne czcionki',
      hint: 'Prześlij plik (.ttf, .otf, .woff, .woff2) lub dodaj czcionkę systemową po nazwie.',
      uploadBtn: 'Prześlij czcionkę',
      systemLabel: 'Lub po nazwie w systemie',
      systemPlaceholder: 'Np.: Inter, Fira Code…',
      addSystemBtn: 'Dodaj',
      googleFontsLink: 'Przeglądaj fonts.google.com',
      googleFontsHint: 'Pobierz czcionkę z Google Fonts i wgraj ją tutaj.',
      empty: 'Brak dodanych własnych czcionek.',
      badgeFile: 'Plik',
      badgeSystem: 'System',
      addedFile: 'Dodano czcionkę',
      addedSystem: 'Dodano czcionkę systemową',
      invalidFile: 'Nieobsługiwany format (.ttf, .otf, .woff, .woff2).',
    },
    credits: {
      title: 'Autor zdjęcia i sterowanie',
      hint: 'Dostosuj widoczność, pozycję, przezroczystość i rozmiar podpisu zdjęcia.',
      visibleLabel: 'Pokaż informacje o autorze',
      showControlsLabel: 'Pokaż przyciski wstecz / przypnij / dalej',
      hoverOnlyLabel: 'Pokaż dopiero po najechaniu',
      positionLabel: 'Pozycja',
      opacityLabel: 'Krycie',
      sizeLabel: 'Rozmiar',
      positions: {
        'bottom-left': 'Dół lewo',
        'bottom-center': 'Dół środek',
        'bottom-right': 'Dół prawo',
        'top-left': 'Góra lewo',
        'top-right': 'Góra prawo',
      },
      sizes: { xs: 'Mały', sm: 'Normalny', md: 'Duży' },
      cssClassHint: 'Klasy CSS dla edytora: .eifokladka-photo-credits i .eifokladka-wallpaper-controls',
    },
    rotation: {
      customLabel: 'Własna wartość (minuty)',
      customPlaceholder: 'Np.: 45',
      customHint: 'Minimum 1 minuta.',
      presets: {
        off: 'Wył.',
        m1: '1 min',
        m5: '5 min',
        m10: '10 min',
        m15: '15 min',
        m30: '30 min',
        h1: '1 godz.',
        h6: '6 godz.',
        h12: '12 godz.',
        d1: '1 dzień',
        w1: '1 tydzień',
        mo1: 'Co miesiąc',
      },
    },
    transitions: {
      title: 'Animacja zmiany zdjęcia',
      hint: 'Wybierz efekt, kierunek i czas trwania. Podgląd używa wbudowanych zdjęć.',
      durationLabel: 'Czas trwania',
      directionLabel: 'Kierunek',
      previewBtn: 'Sprawdź przejście',
      directions: {
        random: 'Losowy',
        in: 'Do środka / zbliż',
        out: 'Na zewnątrz / oddal',
        left: 'W lewo',
        right: 'W prawo',
        up: 'W górę',
        down: 'W dół',
        horizontal: 'Poziomo (skrzydła)',
        vertical: 'Pionowo (rozdzielenie)',
      },
      types: {
        none: 'Bez animacji',
        random: 'Losowa',
        fade: 'Przenikanie',
        zoom: 'Zoom',
        slide: 'Przesunięcie',
        blurFade: 'Rozmycie',
        curtain: 'Kurtyna',
        flip: 'Obrót 3D',
        iris: 'Przysłona',
        split: 'Podwójne skrzydła',
      },
    },
    localPath: {
      modeSingle: 'Pojedynczy obraz',
      modeFolder: 'Losowa galeria',
      singlePathLabel: 'Prywatna lokalna galeria',
      singlePathPlaceholder: '',
      pickFileBtn: 'Dodaj obraz',
      folderPathLabel: 'Dodaj wiele obrazów lub folder',
      folderPathPlaceholder: '',
      pickFolderBtn: 'Dodaj folder',
      folderCount: 'obrazów zapisanych lokalnie (IndexedDB)',
      clearBtn: 'Wyczyść galerię',
      privacyNote:
        'Obrazy są przechowywane prywatnie w IndexedDB w przeglądarce i nigdy nie opuszczają urządzenia. Firefox blokuje ścieżki file:// na nowych kartach.',
      activeFileLabel: 'Aktywny plik:',
      randomPickBtn: 'Losuj inne',
    },
    preloadStatus: '1 aktywne zdjęcie +',
    wallpaperControls: {
      previousPhoto: 'Poprzednie zdjęcie',
      nextPhoto: 'Następne zdjęcie',
      lockPhoto: 'Przypnij bieżące zdjęcie',
      unlockPhoto: 'Odblokuj rotację',
      lockedBadge: 'Zdjęcie przypięte',
      historyLabel: 'Historia:',
    },
    storageWarning: 'Pamięć lokalna jest pełna lub ograniczona.',
  },
  de: {
    searchSettingsPlaceholder: (langName, isEs) =>
      isEs ? `Suche (${langName})…` : `Suche (${langName} oder Español)…`,
    searchBilingualHint: (langName, isEs) =>
      isEs ? `Suche auf ${langName}.` : `Suche funktioniert auf ${langName} und Español.`,
    noSearchResults: 'Keine passenden Bereiche gefunden.',
    undoBtn: 'Rückgängig',
    undoTooltip: 'Letzte Änderung rückgängig machen (Ctrl+Z)',
    layoutPresetsTitle: 'Standard-Layouts',
    layoutPresetsHint:
      'Ordnet Widgets übersichtlich ohne Überlappungen an. Daten, Schriften und Optionen bleiben erhalten.',
    layoutPresets: {
      balanced: 'Ausgewogen',
      minimal: 'Minimalistisch',
      focus: 'Fokus',
      full: 'Vollansicht',
    },
    layoutPresetDescs: {
      balanced: 'Uhr, Suche und Metriken unten',
      minimal: 'Nur Uhr, Begrüßung und Suche',
      focus: 'Hauptspalte + Seitenleiste',
      full: 'Vollständiges Raster mit allen Panels',
    },
    widgetThemesTitle: 'Themes für alle Widgets',
    widgetThemesHint:
      'Wendet Hintergrund, Unschärfe, Rahmenfarbe und Text-/Akzentfarben konsistent auf alle Widgets an.',
    widgetThemes: {
      nightGlass: 'Nachtglas',
      minimalInk: 'Nur Text',
      softAmber: 'Sanfter Bernstein',
      nordicMist: 'Nordischer Nebel',
      emeraldForest: 'Smaragdwald',
      roseDusk: 'Rosendämmerung',
      obsidianNoir: 'Obsidian matt',
      frostPaper: 'Frostpapier',
      sunsetCoral: 'Korallensonnenuntergang',
      cobaltAurora: 'Kobalt-Aurora',
    },
    widgetThemeDescs: {
      nightGlass: 'Tiefblaues Glas und Himmelblau',
      minimalInk: 'Ohne Box oder Rahmen, reiner Text',
      softAmber: 'Warmes Glas und goldener Rahmen',
      nordicMist: 'Kühler Schiefer und heller Rahmen',
      emeraldForest: 'Tiefes Waldgrün mit frischem Minz-Akzent',
      roseDusk: 'Samtiges Pflaumen-Glas mit Rosé und Flieder',
      obsidianNoir: 'Kontrastreiches Mattschwarz mit Gold',
      frostPaper: 'Helles Milchglas mit dunkler Schrift',
      sunsetCoral: 'Warmes Terrakotta mit Koralle und Gold',
      cobaltAurora: 'Tiefes Indigo mit Cyan und Smaragd',
    },
    themeApplied: 'Theme auf alle Widgets angewendet',
    presetApplied: 'Layout angewendet',
    customCss: {
      title: 'Eigenes CSS',
      hint: 'Überschreibt alle anderen Stile der Erweiterung.',
      enableToggle: 'Eigenes CSS aktivieren',
      placeholder:
        '/* Beispiel: */\n.eifokladka-widget-surface {\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);\n}\n.eifokladka-photo-credits {\n  letter-spacing: 0.04em;\n}',
      clearBtn: 'CSS leeren',
      selectorsHint:
        'Selektoren: .eifokladka-widget, .eifokladka-widget-surface, [data-widget-type="clock"], .eifokladka-wallpaper, .eifokladka-photo-credits, .eifokladka-wallpaper-controls',
    },
    customFonts: {
      title: 'Eigene Schriften',
      hint: 'Lade eine Datei (.ttf, .otf, .woff, .woff2) hoch oder füge eine installierte Systemschrift hinzu.',
      uploadBtn: 'Schrift hochladen',
      systemLabel: 'Oder nach Systemname',
      systemPlaceholder: 'z. B. Inter, Fira Code…',
      addSystemBtn: 'Hinzufügen',
      googleFontsLink: 'fonts.google.com öffnen',
      googleFontsHint: 'Lade eine Schrift von Google Fonts herunter und importiere sie hier.',
      empty: 'Noch keine eigenen Schriften hinzugefügt.',
      badgeFile: 'Datei',
      badgeSystem: 'System',
      addedFile: 'Schrift hinzugefügt',
      addedSystem: 'Systemschrift hinzugefügt',
      invalidFile: 'Nicht unterstütztes Format (.ttf, .otf, .woff, .woff2).',
    },
    credits: {
      title: 'Bildnachweis & Steuerung',
      hint: 'Passe Sichtbarkeit, Position, Deckkraft und Größe des Bildnachweises an.',
      visibleLabel: 'Bildnachweis anzeigen',
      showControlsLabel: 'Schaltflächen zurück / anheften / weiter anzeigen',
      hoverOnlyLabel: 'Nur beim Überfahren mit der Maus anzeigen',
      positionLabel: 'Position',
      opacityLabel: 'Deckkraft',
      sizeLabel: 'Größe',
      positions: {
        'bottom-left': 'Unten links',
        'bottom-center': 'Unten Mitte',
        'bottom-right': 'Unten rechts',
        'top-left': 'Oben links',
        'top-right': 'Oben rechts',
      },
      sizes: { xs: 'Klein', sm: 'Normal', md: 'Groß' },
      cssClassHint: 'CSS-Klassen für den Editor: .eifokladka-photo-credits und .eifokladka-wallpaper-controls',
    },
    rotation: {
      customLabel: 'Eigener Wert (Minuten)',
      customPlaceholder: 'z. B. 45',
      customHint: 'Mindestens 1 Minute.',
      presets: {
        off: 'Aus',
        m1: '1 Min.',
        m5: '5 Min.',
        m10: '10 Min.',
        m15: '15 Min.',
        m30: '30 Min.',
        h1: '1 Std.',
        h6: '6 Std.',
        h12: '12 Std.',
        d1: '1 Tag',
        w1: '1 Woche',
        mo1: 'Monatlich',
      },
    },
    transitions: {
      title: 'Wechselanimation',
      hint: 'Wähle Übergang, Richtung und Dauer. Die Vorschau nutzt die integrierten Bilder.',
      durationLabel: 'Dauer',
      directionLabel: 'Richtung',
      previewBtn: 'Übergang testen',
      directions: {
        random: 'Zufällig',
        in: 'Hinein / vergrößern',
        out: 'Heraus / verkleinern',
        left: 'Links',
        right: 'Rechts',
        up: 'Oben',
        down: 'Unten',
        horizontal: 'Horizontal (Türen)',
        vertical: 'Vertikal (Teilung)',
      },
      types: {
        none: 'Sofort',
        random: 'Zufällig',
        fade: 'Weiche Blende',
        zoom: 'Zoom',
        slide: 'Schieben',
        blurFade: 'Unschärfe',
        curtain: 'Vorhang',
        flip: '3D-Drehung',
        iris: 'Blende (Iris)',
        split: 'Doppelöffnung',
      },
    },
    localPath: {
      modeSingle: 'Einzelnes Bild',
      modeFolder: 'Zufällige Galerie',
      singlePathLabel: 'Private lokale Galerie',
      singlePathPlaceholder: '',
      pickFileBtn: 'Bild hinzufügen',
      folderPathLabel: 'Mehrere Bilder oder Ordner hinzufügen',
      folderPathPlaceholder: '',
      pickFolderBtn: 'Ordner hinzufügen',
      folderCount: 'Bilder lokal gespeichert (IndexedDB)',
      clearBtn: 'Galerie leeren',
      privacyNote:
        'Bilder werden privat in IndexedDB im Browser gespeichert und verlassen nie dein Gerät. Firefox blockiert direkte file://-Pfade auf neuen Tabs.',
      activeFileLabel: 'Aktive Datei:',
      randomPickBtn: 'Zufällig wechseln',
    },
    preloadStatus: '1 aktives Foto +',
    wallpaperControls: {
      previousPhoto: 'Vorheriges Foto',
      nextPhoto: 'Nächstes Foto',
      lockPhoto: 'Aktuelles Foto anheften',
      unlockPhoto: 'Rotation freigeben',
      lockedBadge: 'Foto angeheftet',
      historyLabel: 'Verlauf:',
    },
    storageWarning: 'Der lokale Speicher ist voll oder eingeschränkt.',
  },
  pt: {
    searchSettingsPlaceholder: (langName, isEs) =>
      isEs ? `Pesquisar (${langName})…` : `Pesquisar (${langName} ou Español)…`,
    searchBilingualHint: (langName, isEs) =>
      isEs ? `Pesquisando em ${langName}.` : `Pesquise em ${langName} ou em Español.`,
    noSearchResults: 'Nenhuma seção encontrada para essa busca.',
    undoBtn: 'Desfazer',
    undoTooltip: 'Reverter a última alteração (Ctrl+Z)',
    layoutPresetsTitle: 'Disposições predefinidas',
    layoutPresetsHint:
      'Organiza os widgets em zonas coerentes sem sobreposição, mantendo datas, fontes e ajustes.',
    layoutPresets: {
      balanced: 'Equilibrado',
      minimal: 'Minimalista',
      focus: 'Foco',
      full: 'Painel completo',
    },
    layoutPresetDescs: {
      balanced: 'Relógio, busca e métricas abaixo',
      minimal: 'Apenas relógio, saudação e busca',
      focus: 'Coluna principal + barra lateral',
      full: 'Grade completa com todos os painéis',
    },
    widgetThemesTitle: 'Temas para todos os widgets',
    widgetThemesHint:
      'Aplica fundo, desfoque, cor da borda e paleta de texto/destaques a todos os widgets.',
    widgetThemes: {
      nightGlass: 'Vidro noturno',
      minimalInk: 'Tinta mínima',
      softAmber: 'Âmbar suave',
      nordicMist: 'Bruma nórdica',
      emeraldForest: 'Floresta esmeralda',
      roseDusk: 'Crepúsculo rosé',
      obsidianNoir: 'Obsidiana fosca',
      frostPaper: 'Papel gelado',
      sunsetCoral: 'Pôr do sol coral',
      cobaltAurora: 'Aurora cobalto',
    },
    widgetThemeDescs: {
      nightGlass: 'Azul-noite translúcido e destaque celeste',
      minimalInk: 'Sem caixa nem borda, só texto limpo',
      softAmber: 'Vidro quente escuro e borda dourada',
      nordicMist: 'Ardósia fria com borda clara',
      emeraldForest: 'Verde-floresta profundo com toque menta',
      roseDusk: 'Ameixa suave com brilho rosa e lilás',
      obsidianNoir: 'Preto fosco de alto contraste com ouro',
      frostPaper: 'Superfície clara fosca com tinta escura',
      sunsetCoral: 'Terracota quente com coral e dourado',
      cobaltAurora: 'Índigo profundo com ciano e esmeralda',
    },
    themeApplied: 'Tema aplicado a todos os widgets',
    presetApplied: 'Disposição aplicada',
    customCss: {
      title: 'CSS personalizado',
      hint: 'Aplicado acima de todos os outros estilos da extensão.',
      enableToggle: 'Ativar CSS personalizado',
      placeholder:
        '/* Exemplo: */\n.eifokladka-widget-surface {\n  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);\n}\n.eifokladka-photo-credits {\n  letter-spacing: 0.04em;\n}',
      clearBtn: 'Limpar CSS',
      selectorsHint:
        'Seletores: .eifokladka-widget, .eifokladka-widget-surface, [data-widget-type="clock"], .eifokladka-wallpaper, .eifokladka-photo-credits, .eifokladka-wallpaper-controls',
    },
    customFonts: {
      title: 'Fontes pessoais',
      hint: 'Envie um arquivo (.ttf, .otf, .woff, .woff2) ou adicione uma fonte instalada no sistema pelo nome.',
      uploadBtn: 'Enviar fonte',
      systemLabel: 'Ou pelo nome do sistema',
      systemPlaceholder: 'Ex: Inter, Fira Code…',
      addSystemBtn: 'Adicionar',
      googleFontsLink: 'Explorar fonts.google.com',
      googleFontsHint: 'Baixe uma fonte no Google Fonts e envie aqui.',
      empty: 'Nenhuma fonte pessoal adicionada ainda.',
      badgeFile: 'Arquivo',
      badgeSystem: 'Sistema',
      addedFile: 'Fonte adicionada',
      addedSystem: 'Fonte do sistema adicionada',
      invalidFile: 'Formato não compatível (.ttf, .otf, .woff, .woff2).',
    },
    credits: {
      title: 'Créditos da imagem e controles',
      hint: 'Personalize visibilidade, posição, opacidade e tamanho dos créditos da foto.',
      visibleLabel: 'Mostrar créditos da imagem',
      showControlsLabel: 'Mostrar botões anterior / fixar / próxima',
      hoverOnlyLabel: 'Mostrar apenas ao passar o mouse',
      positionLabel: 'Posição',
      opacityLabel: 'Opacidade',
      sizeLabel: 'Tamanho',
      positions: {
        'bottom-left': 'Inferior esq.',
        'bottom-center': 'Inferior centro',
        'bottom-right': 'Inferior dir.',
        'top-left': 'Superior esq.',
        'top-right': 'Superior dir.',
      },
      sizes: { xs: 'Pequeno', sm: 'Normal', md: 'Grande' },
      cssClassHint: 'Classes CSS para o editor: .eifokladka-photo-credits e .eifokladka-wallpaper-controls',
    },
    rotation: {
      customLabel: 'Valor personalizado (minutos)',
      customPlaceholder: 'Ex: 45',
      customHint: 'Mínimo de 1 minuto.',
      presets: {
        off: 'Desativada',
        m1: '1 min',
        m5: '5 min',
        m10: '10 min',
        m15: '15 min',
        m30: '30 min',
        h1: '1 hora',
        h6: '6 horas',
        h12: '12 horas',
        d1: '1 dia',
        w1: '1 semana',
        mo1: 'Mensal',
      },
    },
    transitions: {
      title: 'Animação de troca de foto',
      hint: 'Escolha a transição, direção e duração individual. A prévia usa as fotos integradas.',
      durationLabel: 'Duração',
      directionLabel: 'Direção',
      previewBtn: 'Testar transição',
      directions: {
        random: 'Aleatória',
        in: 'Entrar / aproximar',
        out: 'Sair / afastar',
        left: 'Esquerda',
        right: 'Direita',
        up: 'Cima',
        down: 'Baixo',
        horizontal: 'Horizontal (portas)',
        vertical: 'Vertical (divisão)',
      },
      types: {
        none: 'Instantânea',
        random: 'Aleatória',
        fade: 'Fade suave',
        zoom: 'Zoom',
        slide: 'Deslizar',
        blurFade: 'Desfoque',
        curtain: 'Cortina',
        flip: 'Giro 3D',
        iris: 'Íris circular',
        split: 'Abertura dupla',
      },
    },
    localPath: {
      modeSingle: 'Imagem única',
      modeFolder: 'Galeria aleatória',
      singlePathLabel: 'Galeria local privada',
      singlePathPlaceholder: '',
      pickFileBtn: 'Adicionar imagem',
      folderPathLabel: 'Adicionar várias imagens ou pasta',
      folderPathPlaceholder: '',
      pickFolderBtn: 'Adicionar pasta',
      folderCount: 'imagens salvas localmente (IndexedDB)',
      clearBtn: 'Limpar galeria',
      privacyNote:
        'As imagens ficam salvas de forma privada no IndexedDB do navegador e nunca saem do dispositivo. O Firefox bloqueia caminhos file:// em novas abas.',
      activeFileLabel: 'Arquivo ativo:',
      randomPickBtn: 'Sortear outra',
    },
    preloadStatus: '1 foto ativa +',
    wallpaperControls: {
      previousPhoto: 'Foto anterior',
      nextPhoto: 'Próxima foto',
      lockPhoto: 'Fixar foto atual',
      unlockPhoto: 'Desbloquear rotação',
      lockedBadge: 'Foto fixada',
      historyLabel: 'Histórico:',
    },
    storageWarning: 'O armazenamento local está cheio ou restrito.',
  },
};
