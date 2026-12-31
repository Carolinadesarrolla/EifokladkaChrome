import { AppLanguage } from '../types/app';
import { formatNum } from './numberFormat';

export interface ParsedTime {
  h: number;
  m: number;
  s: number;
}

export interface ParsedDate {
  year: number;
  month: number;
  day: number;
}

const DEFAULT_SYSTEM_TZ = (() => {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
})();

const TZ_CACHE = new Map<string, string>();
const DTF_CACHE = new Map<string, Intl.DateTimeFormat>();
const PARTS_FORMATTER_CACHE = new Map<string, Intl.DateTimeFormat>();
const YEAR_FORMATTER_CACHE = new Map<string, Intl.DateTimeFormat>();

export function getCachedDateTimeFormat(
  locale: string,
  options: Intl.DateTimeFormatOptions
): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let fmt = DTF_CACHE.get(key);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat(locale, options);
    // Cap cache size to prevent unbounded growth across arbitrary configs
    if (DTF_CACHE.size > 120) {
      const firstKey = DTF_CACHE.keys().next().value;
      if (firstKey !== undefined) DTF_CACHE.delete(firstKey);
    }
    DTF_CACHE.set(key, fmt);
  }
  return fmt;
}

function getZonedPartsFormatter(tz: string): Intl.DateTimeFormat {
  let fmt = PARTS_FORMATTER_CACHE.get(tz);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    if (PARTS_FORMATTER_CACHE.size > 64) {
      const firstKey = PARTS_FORMATTER_CACHE.keys().next().value;
      if (firstKey !== undefined) PARTS_FORMATTER_CACHE.delete(firstKey);
    }
    PARTS_FORMATTER_CACHE.set(tz, fmt);
  }
  return fmt;
}

function getZonedYearFormatter(tz: string): Intl.DateTimeFormat {
  let fmt = YEAR_FORMATTER_CACHE.get(tz);
  if (!fmt) {
    fmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric' });
    if (YEAR_FORMATTER_CACHE.size > 64) {
      const firstKey = YEAR_FORMATTER_CACHE.keys().next().value;
      if (firstKey !== undefined) YEAR_FORMATTER_CACHE.delete(firstKey);
    }
    YEAR_FORMATTER_CACHE.set(tz, fmt);
  }
  return fmt;
}

export function parseTimeString(raw?: string): ParsedTime {
  if (!raw) return { h: 0, m: 0, s: 0 };
  const match = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?/.exec(raw.trim());
  if (!match) return { h: 0, m: 0, s: 0 };
  return {
    h: Math.min(23, Math.max(0, Number(match[1]) || 0)),
    m: Math.min(59, Math.max(0, Number(match[2]) || 0)),
    s: Math.min(59, Math.max(0, Number(match[3]) || 0)),
  };
}

export function parseDateString(raw?: string): ParsedDate | null {
  if (!raw) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { year, month, day };
}

export function resolveTimeZone(tz?: string): string {
  const trimmed = (tz || '').trim();
  if (!trimmed) return DEFAULT_SYSTEM_TZ;
  const cached = TZ_CACHE.get(trimmed);
  if (cached) return cached;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: trimmed });
    TZ_CACHE.set(trimmed, trimmed);
    return trimmed;
  } catch {
    TZ_CACHE.set(trimmed, DEFAULT_SYSTEM_TZ);
    return DEFAULT_SYSTEM_TZ;
  }
}

export function pad2(n: number): string {
  const v = Math.floor(Math.abs(n));
  return v < 10 ? `0${v}` : String(v);
}

function readParts(formatter: Intl.DateTimeFormat, ms: number) {
  const parts = formatter.formatToParts(new Date(ms));
  let year = 0;
  let month = 1;
  let day = 1;
  let hour = 0;
  let minute = 0;
  let second = 0;
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    switch (p.type) {
      case 'year':
        year = Number(p.value);
        break;
      case 'month':
        month = Number(p.value);
        break;
      case 'day':
        day = Number(p.value);
        break;
      case 'hour':
        hour = Number(p.value);
        break;
      case 'minute':
        minute = Number(p.value);
        break;
      case 'second':
        second = Number(p.value);
        break;
    }
  }
  return {
    year,
    month,
    day,
    h: hour === 24 ? 0 : hour,
    m: minute,
    s: second,
  };
}

/**
 * Computes the UTC epoch millisecond timestamp corresponding to a wall-clock
 * date/time inside the specified IANA timezone (DST-safe iterative offset solve).
 */
export function zonedWallTimeToMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
  timeZone: string
): number {
  const tz = resolveTimeZone(timeZone);
  const targetAsUtc = Date.UTC(year, month - 1, day, hour, minute, second, 0);
  const formatter = getZonedPartsFormatter(tz);

  const getOffset = (utcMs: number): number => {
    const p = readParts(formatter, utcMs);
    const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.h, p.m, p.s, 0);
    return asUtc - utcMs;
  };

  let guess = targetAsUtc - getOffset(targetAsUtc);
  const secondOffset = getOffset(guess);
  guess = targetAsUtc - secondOffset;
  return guess;
}

export interface AgeResult {
  years: number;
  fraction: number; // 0..1 of current year
  exactAge: number;
  isBeforeBirth: boolean;
}

export interface AgeYearBounds {
  birthMs: number;
  years: number;
  lastAnnivMs: number;
  nextAnnivMs: number;
  spanMs: number;
  isBeforeBirth: boolean;
}

/**
 * Computes cached year boundary timestamps for a birth/start date so live ticks
 * only need a single O(1) subtraction & division until the next anniversary.
 */
export function computeAgeYearBounds(
  dateStr: string,
  timeStr: string,
  timeZone: string,
  nowMs: number = Date.now()
): AgeYearBounds | null {
  const d = parseDateString(dateStr);
  if (!d) return null;
  const t = parseTimeString(timeStr);
  const tz = resolveTimeZone(timeZone);
  const birthMs = zonedWallTimeToMs(d.year, d.month, d.day, t.h, t.m, t.s, tz);

  if (nowMs < birthMs) {
    return {
      birthMs,
      years: 0,
      lastAnnivMs: birthMs,
      nextAnnivMs: birthMs,
      spanMs: 1,
      isBeforeBirth: true,
    };
  }

  const nowYear = Number(getZonedYearFormatter(tz).format(new Date(nowMs)));
  let years = nowYear - d.year;
  let lastAnnivMs = zonedWallTimeToMs(nowYear, d.month, d.day, t.h, t.m, t.s, tz);
  if (nowMs < lastAnnivMs) {
    years -= 1;
    lastAnnivMs = zonedWallTimeToMs(nowYear - 1, d.month, d.day, t.h, t.m, t.s, tz);
  }
  const nextAnnivMs = zonedWallTimeToMs(d.year + years + 1, d.month, d.day, t.h, t.m, t.s, tz);
  const spanMs = Math.max(1, nextAnnivMs - lastAnnivMs);

  return {
    birthMs,
    years,
    lastAnnivMs,
    nextAnnivMs,
    spanMs,
    isBeforeBirth: false,
  };
}

/**
 * Exact leap-year-aware age computation matching the reference edad widget.
 */
export function computeExactAge(
  birthDateStr: string,
  birthTimeStr: string,
  timeZone: string,
  nowMs: number = Date.now()
): AgeResult | null {
  const bounds = computeAgeYearBounds(birthDateStr, birthTimeStr, timeZone, nowMs);
  if (!bounds) return null;
  if (bounds.isBeforeBirth) {
    return { years: 0, fraction: 0, exactAge: 0, isBeforeBirth: true };
  }
  const fraction = Math.min(0.99999999, Math.max(0, (nowMs - bounds.lastAnnivMs) / bounds.spanMs));
  return {
    years: bounds.years,
    fraction,
    exactAge: bounds.years + fraction,
    isBeforeBirth: false,
  };
}

export interface CalendarDuration {
  years: number;
  months: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

/**
 * Adds a calendar offset (years, months, days, hours) to a zoned wall-clock date.
 */
export function addZonedDuration(
  start: { year: number; month: number; day: number; h: number; m: number; s: number },
  add: { years?: number; months?: number; days?: number; hours?: number },
  timeZone: string
): number {
  const tz = resolveTimeZone(timeZone);
  let totalMonths = start.month - 1 + (add.months || 0) + (add.years || 0) * 12;
  const year = start.year + Math.floor(totalMonths / 12);
  totalMonths = ((totalMonths % 12) + 12) % 12;
  const month = totalMonths + 1;
  const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const day = Math.min(start.day, maxDay);
  const baseMs = zonedWallTimeToMs(year, month, day, start.h, start.m, start.s, tz);
  const extraMs = ((add.days || 0) * 24 + (add.hours || 0)) * 3600 * 1000;
  return baseMs + extraMs;
}

/**
 * Computes exact calendar breakdown between two timestamps inside a timezone.
 */
export function computeCalendarDiff(
  fromMs: number,
  toMs: number,
  timeZone: string
): CalendarDuration {
  if (toMs <= fromMs) {
    return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const tz = resolveTimeZone(timeZone);
  const formatter = getZonedPartsFormatter(tz);
  const s = readParts(formatter, fromMs);
  const e = readParts(formatter, toMs);

  let years = e.year - s.year;
  let months = e.month - s.month;
  let days = e.day - s.day;
  let hours = e.h - s.h;
  let minutes = e.m - s.m;
  let seconds = e.s - s.s;

  if (seconds < 0) {
    seconds += 60;
    minutes -= 1;
  }
  if (minutes < 0) {
    minutes += 60;
    hours -= 1;
  }
  if (hours < 0) {
    hours += 24;
    days -= 1;
  }
  if (days < 0) {
    const prevMonthDays = new Date(Date.UTC(e.year, e.month - 1, 0)).getUTCDate();
    days += prevMonthDays;
    months -= 1;
  }
  if (months < 0) {
    months += 12;
    years -= 1;
  }
  if (years < 0) {
    return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return { years, months, days, hours, minutes, seconds };
}

export function formatShortStartStamp(dateStr: string, timeStr: string): string {
  const d = parseDateString(dateStr);
  if (!d) return '';
  const t = parseTimeString(timeStr);
  const yy = String(d.year).slice(-2);
  return `${pad2(d.day)}.${pad2(d.month)}.${yy} · ${pad2(t.h)}:${pad2(t.m)}:${pad2(t.s)}`;
}

export function formatDecimalWithLocale(
  value: number,
  decimals: number,
  lang?: AppLanguage
): string {
  const fixed = value.toFixed(decimals);
  return lang === 'en' ? fixed : fixed.replace('.', ',');
}

export function formatGroupedNumber(
  value: number,
  decimals: number,
  lang?: AppLanguage
): string {
  return formatNum(value, decimals, lang);
}

export function pluralYears(n: number, lang: AppLanguage): string {
  if (lang === 'ru') {
    const mod100 = n % 100;
    const mod10 = n % 10;
    if (mod100 >= 11 && mod100 <= 14) return 'лет';
    if (mod10 === 1) return 'год';
    if (mod10 >= 2 && mod10 <= 4) return 'года';
    return 'лет';
  }
  if (lang === 'pl') {
    const mod100 = n % 100;
    const mod10 = n % 10;
    if (n === 1) return 'rok';
    if (mod10 >= 2 && mod10 <= 4 && !(mod100 >= 12 && mod100 <= 14)) return 'lata';
    return 'lat';
  }
  if (lang === 'en') return n === 1 ? 'year' : 'years';
  if (lang === 'de') return n === 1 ? 'Jahr' : 'Jahre';
  if (lang === 'pt') return n === 1 ? 'ano' : 'anos';
  return n === 1 ? 'año' : 'años';
}

export function getDayShortUnit(lang: AppLanguage): string {
  const map: Record<AppLanguage, string> = {
    es: 'd',
    en: 'd',
    ru: 'д',
    pl: 'd',
    de: 'T',
    pt: 'd',
  };
  return map[lang] || 'd';
}

const REMAINING_UNITS_MAP: Record<
  AppLanguage,
  { y: string; mo: string; d: string; h: string; m: string; s: string }
> = {
  ru: { y: 'г', mo: 'м', d: 'д', h: 'ч', m: 'мин', s: 'с' },
  es: { y: 'a', mo: 'm', d: 'd', h: 'h', m: 'min', s: 's' },
  en: { y: 'y', mo: 'mo', d: 'd', h: 'h', m: 'min', s: 's' },
  pl: { y: 'r', mo: 'mies', d: 'd', h: 'g', m: 'min', s: 's' },
  de: { y: 'J', mo: 'M', d: 'T', h: 'Std', m: 'Min', s: 's' },
  pt: { y: 'a', mo: 'm', d: 'd', h: 'h', m: 'min', s: 's' },
};

export function formatRemainingTwoUnits(dur: CalendarDuration, lang: AppLanguage): string {
  const u = REMAINING_UNITS_MAP[lang] || REMAINING_UNITS_MAP.es;
  if (dur.years > 0) return `${dur.years} ${u.y} ${dur.months} ${u.mo}`;
  if (dur.months > 0) return `${dur.months} ${u.mo} ${dur.days} ${u.d}`;
  if (dur.days > 0) return `${dur.days} ${u.d} ${dur.hours} ${u.h}`;
  if (dur.hours > 0) return `${dur.hours} ${u.h} ${dur.minutes} ${u.m}`;
  if (dur.minutes > 0) return `${dur.minutes} ${u.m} ${dur.seconds} ${u.s}`;
  return `${dur.seconds} ${u.s}`;
}

const SHORT_CAL_UNITS: Record<AppLanguage, [string, string, string]> = {
  ru: ['г', 'м', 'д'],
  es: ['a', 'm', 'd'],
  en: ['y', 'mo', 'd'],
  pl: ['r', 'm', 'd'],
  de: ['J', 'M', 'T'],
  pt: ['a', 'm', 'd'],
};

export function formatCalendarShort(dur: CalendarDuration, lang: AppLanguage): string {
  const [y, mo, d] = SHORT_CAL_UNITS[lang] || SHORT_CAL_UNITS.es;
  return `${dur.years} ${y} · ${dur.months} ${mo} · ${dur.days} ${d}`;
}

const DAY_MONTH_LOCALE_MAP: Record<AppLanguage, string> = {
  es: 'es-ES',
  en: 'en-US',
  ru: 'ru-RU',
  pl: 'pl-PL',
  de: 'de-DE',
  pt: 'pt-BR',
};

export function formatShortDateDayMonth(dateStr: string, lang: AppLanguage): string {
  const d = parseDateString(dateStr);
  if (!d) return '';
  const fmt = getCachedDateTimeFormat(DAY_MONTH_LOCALE_MAP[lang] || DAY_MONTH_LOCALE_MAP.es, {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
  return fmt.format(new Date(Date.UTC(d.year, d.month - 1, d.day)));
}

/**
 * Computes age-unit suffix matching original widgets (e.g. Russian года/год/лет).
 */
export function getAgeUnitLabel(years: number, lang: AppLanguage, customSuffix?: string): string {
  if (customSuffix && customSuffix.trim()) return customSuffix.trim();
  return pluralYears(years, lang);
}
