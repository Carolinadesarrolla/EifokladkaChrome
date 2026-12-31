import { AppLanguage, NumberFormatId, TabTitleMode } from '../types/app';
import { TRANSLATIONS } from '../i18n/translations';
import { EXTRA_FEATURE_COPY } from '../i18n/featuresExtra';
import { getTimeSlot } from '../data/greetings';
import { formatNum } from './numberFormat';

export const TAB_TITLE_MODES: TabTitleMode[] = [
  'appName',
  'newTab',
  'clock',
  'date',
  'clockDate',
  'greeting',
  'yearProgress',
  'activeLayout',
  'minimal',
  'custom',
];

export const MAX_CUSTOM_TAB_TITLE = 60;

const DYNAMIC_MODES = new Set<TabTitleMode>([
  'clock',
  'date',
  'clockDate',
  'greeting',
  'yearProgress',
]);

const LOCALE_BY_LANG: Record<AppLanguage, string> = {
  es: 'es-ES',
  en: 'en-US',
  ru: 'ru-RU',
  pl: 'pl-PL',
  de: 'de-DE',
  pt: 'pt-BR',
};

export function isDynamicTabTitleMode(mode?: TabTitleMode): boolean {
  return Boolean(mode && DYNAMIC_MODES.has(mode));
}

export function isTabTitleMode(value: unknown): value is TabTitleMode {
  return typeof value === 'string' && TAB_TITLE_MODES.includes(value as TabTitleMode);
}

export interface ResolveTabTitleParams {
  mode?: TabTitleMode;
  customTitle?: string;
  language: AppLanguage;
  numberFormat?: NumberFormatId;
  activeLayoutName?: string;
  nowMs?: number;
}

function formatShortTime(date: Date): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function formatShortDate(date: Date, lang: AppLanguage): string {
  try {
    const raw = new Intl.DateTimeFormat(LOCALE_BY_LANG[lang] || 'es-ES', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    }).format(date);
    return raw.replace(/\.$/, '');
  } catch {
    const dd = String(date.getDate()).padStart(2, '0');
    const mo = String(date.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mo}`;
  }
}

function computeYearProgressPercent(date: Date): number {
  const year = date.getFullYear();
  const start = new Date(year, 0, 1, 0, 0, 0, 0).getTime();
  const end = new Date(year + 1, 0, 1, 0, 0, 0, 0).getTime();
  const pct = ((date.getTime() - start) / Math.max(1, end - start)) * 100;
  return Math.max(0, Math.min(100, pct));
}

export function resolveTabTitle({
  mode = 'appName',
  customTitle,
  language,
  numberFormat = 'auto',
  activeLayoutName,
  nowMs = Date.now(),
}: ResolveTabTitleParams): string {
  const appName = TRANSLATIONS[language]?.appName || 'Eifokladka';
  const copy = EXTRA_FEATURE_COPY[language]?.tabTitle || EXTRA_FEATURE_COPY.es.tabTitle;
  const date = new Date(nowMs);

  switch (mode) {
    case 'newTab':
      return copy.newTabValue;
    case 'clock':
      return formatShortTime(date);
    case 'date':
      return formatShortDate(date, language);
    case 'clockDate':
      return `${formatShortTime(date)} · ${formatShortDate(date, language)}`;
    case 'greeting': {
      const slot = getTimeSlot(date.getHours());
      return copy.slotGreetings[slot] || appName;
    }
    case 'yearProgress': {
      const pct = computeYearProgressPercent(date);
      const formattedPct = formatNum(pct, 1, language, numberFormat);
      return `${date.getFullYear()} · ${formattedPct}%`;
    }
    case 'activeLayout': {
      const trimmed = (activeLayoutName || '').trim();
      return trimmed || appName;
    }
    case 'minimal':
      return '·';
    case 'custom': {
      const trimmed = (customTitle || '').trim().slice(0, MAX_CUSTOM_TAB_TITLE);
      return trimmed || appName;
    }
    case 'appName':
    default:
      return appName;
  }
}
