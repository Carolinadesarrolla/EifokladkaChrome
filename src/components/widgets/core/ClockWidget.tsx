import React, { useMemo, useRef } from 'react';
import { AppLanguage, ClockConfig, WidgetInstance } from '../../../types/app';
import { INTL_LOCALE } from '../../../i18n/translations';
import { getCachedDateTimeFormat, resolveTimeZone } from '../../../utils/dateMath';
import {
  useSharedMinute,
  useSharedSecond,
  writeStableDigits,
} from '../shared/WidgetEngine';

interface ClockWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
}

export const ClockWidget: React.FC<ClockWidgetProps> = React.memo(({ instance, appLanguage }) => {
  const cfg = instance.config as ClockConfig;
  const widgetLang = (instance.language === 'mix' ? appLanguage : instance.language) as AppLanguage;

  const timeRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);
  const lastDateStrRef = useRef<string>('');

  const tz = useMemo(() => resolveTimeZone(cfg.timeZone), [cfg.timeZone]);
  const locale = INTL_LOCALE[widgetLang];
  const dateFmt = cfg.dateFormat || 'long';
  const hasDateLine = Boolean(cfg.showDate || cfg.showWeekday);

  const timeFormatter = useMemo(
    () =>
      getCachedDateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
        ...(cfg.showSeconds ? { second: '2-digit' } : {}),
        hour12: !cfg.use24Hour,
        timeZone: tz,
      }),
    [locale, cfg.showSeconds, cfg.use24Hour, tz]
  );

  const dateFormatter = useMemo(() => {
    if (!hasDateLine) return null;
    return getCachedDateTimeFormat(locale, {
      ...(cfg.showWeekday ? { weekday: dateFmt === 'short' ? 'short' : 'long' } : {}),
      ...(cfg.showDate
        ? dateFmt === 'numeric'
          ? { day: '2-digit', month: '2-digit' }
          : { day: 'numeric', month: dateFmt === 'short' ? 'short' : 'long' }
        : {}),
      ...(cfg.showDate && cfg.showYear ? { year: 'numeric' } : {}),
      timeZone: tz,
    });
  }, [hasDateLine, locale, cfg.showWeekday, cfg.showDate, cfg.showYear, dateFmt, tz]);

  const updateDom = (nowMs: number) => {
    const d = new Date(nowMs);
    if (timeRef.current) {
      writeStableDigits(timeRef.current, timeFormatter.format(d));
    }
    if (dateRef.current && dateFormatter) {
      const nextDate = dateFormatter.format(d);
      if (nextDate !== lastDateStrRef.current) {
        lastDateStrRef.current = nextDate;
        dateRef.current.textContent = nextDate;
      }
    }
  };

  // Subscribe only to the cadence actually displayed (1s vs 1m), zero React re-renders per tick
  useSharedSecond(updateDom, Boolean(cfg.showSeconds));
  useSharedMinute(updateDom, !cfg.showSeconds, true);

  const timeWeight = instance.surface.elementWeights?.time ?? instance.surface.fontWeight ?? 600;
  const dateWeight = instance.surface.elementWeights?.date ?? instance.surface.fontWeight ?? 500;
  const align = cfg.textAlign || 'center';
  const alignClass =
    align === 'left'
      ? 'items-start text-left'
      : align === 'right'
        ? 'items-end text-right'
        : 'items-center text-center';
  const letterSpacing = `${((cfg.letterSpacing ?? 0) / 100).toFixed(3)}em`;
  const gap = `${cfg.gap ?? 10}px`;

  const timeEl = (
    <div
      className="font-widget text-[4.5em] leading-none"
      style={{
        fontWeight: timeWeight,
        color: cfg.color || '#FFFFFF',
        letterSpacing,
      }}
    >
      <div ref={timeRef} className="stable-num whitespace-nowrap" />
    </div>
  );

  const dateEl = hasDateLine ? (
    <div
      ref={dateRef}
      className="text-[0.95em] tracking-wide capitalize whitespace-nowrap opacity-80"
      style={{
        fontWeight: dateWeight,
        color: cfg.dateColor || cfg.color || '#FFFFFF',
      }}
    />
  ) : null;

  return (
    <div
      className={`w-full flex flex-col justify-center select-none leading-none ${alignClass}`}
      style={{ gap }}
    >
      {cfg.dateOnTop ? (
        <>
          {dateEl}
          {timeEl}
        </>
      ) : (
        <>
          {timeEl}
          {dateEl}
        </>
      )}
    </div>
  );
});
ClockWidget.displayName = 'ClockWidget';
