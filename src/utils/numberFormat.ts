import { AppLanguage, NumberFormatId } from '../types/app';

const LOCALE_MAP: Record<AppLanguage, string> = {
  es: 'es-ES',
  en: 'en-US',
  ru: 'ru-RU',
  pl: 'pl-PL',
  de: 'de-DE',
  pt: 'pt-BR',
};

export interface NumberSeparators {
  thousands: string;
  decimal: string;
}

const LANGUAGE_DEFAULT_SEPARATORS: Record<AppLanguage, NumberSeparators> = {
  es: { thousands: '.', decimal: ',' },
  en: { thousands: ',', decimal: '.' },
  ru: { thousands: '\u00A0', decimal: ',' },
  pl: { thousands: '\u00A0', decimal: ',' },
  de: { thousands: '.', decimal: ',' },
  pt: { thousands: '.', decimal: ',' },
};

const FORMAT_SEPARATORS: Record<Exclude<NumberFormatId, 'auto'>, NumberSeparators> = {
  dot_comma: { thousands: '.', decimal: ',' },
  comma_dot: { thousands: ',', decimal: '.' },
  space_comma: { thousands: '\u00A0', decimal: ',' },
  space_dot: { thousands: '\u00A0', decimal: '.' },
  apostrophe_dot: { thousands: "'", decimal: '.' },
  none_comma: { thousands: '', decimal: ',' },
  none_dot: { thousands: '', decimal: '.' },
};

export const NUMBER_FORMAT_IDS: NumberFormatId[] = [
  'auto',
  'dot_comma',
  'comma_dot',
  'space_comma',
  'space_dot',
  'apostrophe_dot',
  'none_comma',
  'none_dot',
];

let activeNumberFormat: NumberFormatId = 'auto';

export function setActiveNumberFormat(format: NumberFormatId | undefined): void {
  if (format && NUMBER_FORMAT_IDS.includes(format)) {
    activeNumberFormat = format;
  } else {
    activeNumberFormat = 'auto';
  }
}

export function getActiveNumberFormat(): NumberFormatId {
  return activeNumberFormat;
}

export function getIntlLocale(lang?: AppLanguage): string {
  if (lang && LOCALE_MAP[lang]) return LOCALE_MAP[lang];
  return 'es-ES';
}

export function getNumberSeparators(
  lang?: AppLanguage,
  formatOverride?: NumberFormatId
): NumberSeparators {
  const effective = formatOverride ?? activeNumberFormat;
  if (effective !== 'auto' && FORMAT_SEPARATORS[effective]) {
    return FORMAT_SEPARATORS[effective];
  }
  return LANGUAGE_DEFAULT_SEPARATORS[lang || 'es'] || LANGUAGE_DEFAULT_SEPARATORS.es;
}

function insertThousandsSeparator(intDigits: string, sep: string): string {
  if (!sep || intDigits.length <= 3) return intDigits;
  let result = '';
  let count = 0;
  for (let i = intDigits.length - 1; i >= 0; i--) {
    if (count > 0 && count % 3 === 0) {
      result = sep + result;
    }
    result = intDigits[i] + result;
    count++;
  }
  return result;
}

/**
 * Formats a canonical numeric string (with '.' decimal point, no thousands sep)
 * using the active global number format (or an explicit override).
 */
export function formatFixedString(
  canonicalStr: string,
  lang?: AppLanguage,
  formatOverride?: NumberFormatId
): string {
  const trimmed = canonicalStr.trim();
  if (!trimmed) return '0';
  const negative = trimmed.startsWith('-');
  const unsigned = negative ? trimmed.slice(1) : trimmed;
  const [rawInt = '0', rawFrac] = unsigned.split('.');
  const seps = getNumberSeparators(lang, formatOverride);
  const formattedInt = insertThousandsSeparator(rawInt || '0', seps.thousands);
  const sign = negative ? '-' : '';
  if (rawFrac !== undefined && rawFrac.length > 0) {
    return `${sign}${formattedInt}${seps.decimal}${rawFrac}`;
  }
  return `${sign}${formattedInt}`;
}

export function formatNum(
  value: number,
  decimals: number = 0,
  lang?: AppLanguage,
  formatOverride?: NumberFormatId
): string {
  const safeVal = Number.isFinite(value) ? value : 0;
  const d = Math.max(0, Math.min(10, Math.floor(decimals)));
  const normalizedZero = Math.abs(safeVal) < Math.pow(10, -(d + 2)) ? 0 : safeVal;
  return formatFixedString(normalizedZero.toFixed(d), lang, formatOverride);
}

export function formatNumCompact(
  value: number,
  maxDecimals: number = 2,
  lang?: AppLanguage,
  formatOverride?: NumberFormatId
): string {
  const safeVal = Number.isFinite(value) ? value : 0;
  const d = Math.max(0, Math.min(10, Math.floor(maxDecimals)));
  const fixed = safeVal.toFixed(d);
  const stripped = d > 0 ? fixed.replace(/\.?0+$/, '') : fixed;
  const normalized = stripped === '-0' ? '0' : stripped;
  return formatFixedString(normalized, lang, formatOverride);
}

export function formatScale(
  value: number,
  lang?: AppLanguage,
  formatOverride?: NumberFormatId
): string {
  return `${formatNumCompact(value, 2, lang, formatOverride)}×`;
}

export function parseLocalizedNumber(
  raw: string,
  fallback: number = 1,
  lang?: AppLanguage,
  formatOverride?: NumberFormatId
): number {
  const cleaned = raw.trim().replace(/[\s\u00A0']/g, '');
  if (!cleaned) return fallback;
  const seps = getNumberSeparators(lang, formatOverride);
  let normalized = cleaned;
  if (seps.decimal === ',') {
    // If both '.' and ',' exist, '.' is thousands and ',' is decimal
    normalized = normalized.replace(/\./g, '').replace(',', '.');
  } else {
    // Decimal is '.', so strip ',' thousands separators
    normalized = normalized.replace(/,/g, '');
  }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : fallback;
}
