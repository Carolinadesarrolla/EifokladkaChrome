import {
  AppLanguage,
  OnboardingPresetId,
  WidgetFontFamily,
  WidgetInstance,
  WidgetType,
} from '../types/app';
import { createWidgetDefaults } from '../data/defaults';

export const ONBOARDING_WIDGET_ORDER: WidgetType[] = [
  'clock',
  'search',
  'saludo',
  'topSites',
  'quickLinks',
  'note',
  'pomodoro',
  'timer',
  'todo',
  'water',
  'ambientSounds',
  'calculator',
  'edad',
  'euforia',
  'latidos',
  'viaje',
  'countdown',
  'iframe',
];

export const ONBOARDING_RECOMMENDED_WIDGETS: WidgetType[] = [
  'clock',
  'search',
  'saludo',
  'topSites',
];

export const ONBOARDING_SKIP_WIDGETS: WidgetType[] = ['clock', 'search'];

export const ONBOARDING_PRESET_WIDGETS: Record<OnboardingPresetId, WidgetType[]> = {
  minimal: ['clock', 'search', 'saludo'],
  professional: ['clock', 'search', 'quickLinks', 'note'],
  horizon: ['clock', 'search', 'quickLinks', 'saludo', 'edad', 'note', 'viaje', 'latidos'],
};

/**
 * Builds one of the 3 curated onboarding layouts with exact spatial choreography:
 * - `minimal`: Clock + Search centered; Greeting centered horizontally below.
 * - `professional`: Clock + Search + Quick Links centered; Notes at bottom-left.
 * - `horizon`: Clock + Search + Quick Links centered; Greeting, Age, Notes, Cosmic Journey,
 *   and Heartbeats aligned side-by-side in one centered bottom row.
 */
export function buildOnboardingPresetLayout(
  preset: OnboardingPresetId,
  language: AppLanguage,
  globalFont: WidgetFontFamily
): WidgetInstance[] {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const cx = Math.round(vw / 2);
  let z = 2;

  const make = (
    type: WidgetType,
    x: number,
    y: number,
    widthOverride?: number,
    heightOverride?: number
  ): WidgetInstance => {
    const base = createWidgetDefaults(type, `w-${type}`, x, y, z++, language);
    const w = widthOverride ?? base.width;
    const h = heightOverride ?? base.height;
    const clampedX = Math.max(16, Math.min(Math.max(16, vw - w - 16), Math.round(x)));
    const clampedY = Math.max(20, Math.min(Math.max(20, vh - h - 20), Math.round(y)));
    return {
      ...base,
      width: w,
      height: h,
      x: clampedX,
      y: clampedY,
      surface: {
        ...base.surface,
        fontFamily: globalFont === 'default' ? 'default' : base.surface.fontFamily,
      },
    };
  };

  const dims = (type: WidgetType) => {
    const tmp = createWidgetDefaults(type, `tmp-${type}`, 0, 0, 1, language);
    return { w: tmp.width, h: tmp.height };
  };

  if (preset === 'minimal') {
    const clock = dims('clock');
    const search = dims('search');
    const saludo = dims('saludo');
    const gap = 22;
    const centerBlockH = clock.h + gap + search.h;
    const topY = Math.max(48, Math.round((vh - centerBlockH) / 2) - 24);
    const searchY = topY + clock.h + gap;
    const saludoY = Math.max(searchY + search.h + 36, vh - saludo.h - 42);

    return [
      make('clock', cx - clock.w / 2, topY),
      make('search', cx - search.w / 2, searchY),
      make('saludo', cx - saludo.w / 2, saludoY),
    ];
  }

  if (preset === 'professional') {
    const clock = dims('clock');
    const search = dims('search');
    const links = dims('quickLinks');
    const note = dims('note');
    const gap = 20;
    const centerBlockH = clock.h + gap + search.h + gap + links.h;
    const topY = Math.max(40, Math.round((vh - centerBlockH) / 2) - 18);
    const searchY = topY + clock.h + gap;
    const linksY = searchY + search.h + gap;
    const noteX = 28;
    const noteY = Math.max(40, vh - note.h - 32);

    return [
      make('clock', cx - clock.w / 2, topY),
      make('search', cx - search.w / 2, searchY),
      make('quickLinks', cx - links.w / 2, linksY),
      make('note', noteX, noteY),
    ];
  }

  // 'horizon' preset:
  // Center hero: clock, search, quickLinks stacked & centered.
  // Bottom centered horizontal row: saludo, edad, note, viaje, latidos side-by-side.
  const clock = dims('clock');
  const search = dims('search');
  const links = dims('quickLinks');
  const bottomTypes: WidgetType[] = ['saludo', 'edad', 'note', 'viaje', 'latidos'];
  const gapX = 14;
  const maxRowWidth = Math.max(680, vw - 56);
  const itemW = Math.min(256, Math.max(175, Math.floor((maxRowWidth - gapX * (bottomTypes.length - 1)) / bottomTypes.length)));
  const itemH = 152;
  const totalRowW = itemW * bottomTypes.length + gapX * (bottomTypes.length - 1);
  const rowStartX = Math.max(16, Math.round(cx - totalRowW / 2));
  const rowY = Math.max(360, vh - itemH - 28);

  const heroGap = 16;
  const heroTotalH = clock.h + heroGap + search.h + heroGap + links.h;
  const availableTopH = Math.max(heroTotalH + 32, rowY - 24);
  const heroStartY = Math.max(28, Math.round((availableTopH - heroTotalH) / 2));
  const searchY = heroStartY + clock.h + heroGap;
  const linksY = searchY + search.h + heroGap;

  const widgets: WidgetInstance[] = [
    make('clock', cx - clock.w / 2, heroStartY),
    make('search', cx - search.w / 2, searchY),
    make('quickLinks', cx - links.w / 2, linksY),
  ];

  bottomTypes.forEach((type, idx) => {
    const x = rowStartX + idx * (itemW + gapX);
    widgets.push(make(type, x, rowY, itemW, itemH));
  });

  return widgets;
}

/**
 * Builds cleanly arranged, non-overlapping WidgetInstances positioned for the
 * current viewport based on the user's onboarding selection.
 */
export function buildWidgetsForOnboarding(
  selectedTypes: WidgetType[],
  language: AppLanguage,
  globalFont: WidgetFontFamily
): WidgetInstance[] {
  const unique = Array.from(new Set(selectedTypes));
  const types = unique.length > 0 ? unique : ONBOARDING_SKIP_WIDGETS;

  const vw = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 900;
  const cx = Math.round(vw / 2);

  const heroOrder: WidgetType[] = ['clock', 'saludo', 'search', 'topSites'];
  const secondaryTypes = types.filter((t) => !heroOrder.includes(t));
  const hasHero = (t: WidgetType) => types.includes(t);

  const created: WidgetInstance[] = [];
  let z = 2;

  const make = (type: WidgetType, x: number, y: number): WidgetInstance => {
    const base = createWidgetDefaults(type, `w-${type}`, x, y, z++, language);
    const clampedX = Math.max(16, Math.min(Math.max(16, vw - base.width - 16), Math.round(x)));
    const clampedY = Math.max(20, Math.min(Math.max(20, vh - base.height - 20), Math.round(y)));
    return {
      ...base,
      x: clampedX,
      y: clampedY,
      surface: {
        ...base.surface,
        fontFamily: globalFont === 'default' ? 'default' : base.surface.fontFamily,
      },
    };
  };

  const heroItems = heroOrder.filter(hasHero);
  const gapY = 20;

  const sampleHeight = (t: WidgetType) => {
    const tmp = createWidgetDefaults(t, `tmp-${t}`, 0, 0, 1, language);
    return { width: tmp.width, height: tmp.height };
  };

  let cursorY = 0;
  const heroTotalH = heroItems.reduce((sum, t, idx) => {
    return sum + sampleHeight(t).height + (idx > 0 ? gapY : 0);
  }, 0);

  const maxRowW = Math.max(360, vw - 80);
  const gapX = 24;
  const secondaryRows: WidgetType[][] = [];
  let currentRow: WidgetType[] = [];
  let currentRowW = 0;

  for (const t of secondaryTypes) {
    const { width } = sampleHeight(t);
    const projected = currentRow.length === 0 ? width : currentRowW + gapX + width;
    if (currentRow.length >= 3 || (currentRow.length > 0 && projected > maxRowW)) {
      secondaryRows.push(currentRow);
      currentRow = [t];
      currentRowW = width;
    } else {
      currentRow.push(t);
      currentRowW = projected;
    }
  }
  if (currentRow.length > 0) secondaryRows.push(currentRow);

  const secondaryTotalH = secondaryRows.reduce((sum, row, idx) => {
    const rowH = Math.max(...row.map((t) => sampleHeight(t).height));
    return sum + rowH + (idx > 0 ? gapY : 0);
  }, 0);

  const totalContentH =
    heroTotalH + (heroTotalH > 0 && secondaryTotalH > 0 ? 32 : 0) + secondaryTotalH;

  cursorY = Math.max(40, Math.round((vh - totalContentH) / 2));

  for (const t of heroItems) {
    const { width, height } = sampleHeight(t);
    created.push(make(t, cx - width / 2, cursorY));
    cursorY += height + gapY;
  }

  if (heroItems.length > 0 && secondaryRows.length > 0) {
    cursorY += 12;
  }

  for (const row of secondaryRows) {
    const dims = row.map((t) => ({ type: t, ...sampleHeight(t) }));
    const rowW = dims.reduce((sum, d, i) => sum + d.width + (i > 0 ? gapX : 0), 0);
    const rowH = Math.max(...dims.map((d) => d.height));
    let x = Math.round(cx - rowW / 2);

    for (const d of dims) {
      const yOffset = Math.round((rowH - d.height) / 2);
      created.push(make(d.type, x, cursorY + yOffset));
      x += d.width + gapX;
    }
    cursorY += rowH + gapY;
  }

  return created;
}
