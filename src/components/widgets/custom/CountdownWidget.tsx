import React, { useMemo, useRef } from 'react';
import { AppLanguage, CountdownConfig, NumberFormatId, WidgetInstance } from '../../../types/app';
import { TRANSLATIONS } from '../../../i18n/translations';
import {
  computeCalendarDiff,
  formatRemainingTwoUnits,
  getDayShortUnit,
  pad2,
  parseDateString,
  parseTimeString,
  resolveTimeZone,
  zonedWallTimeToMs,
} from '../../../utils/dateMath';
import { UnconfiguredPrompt, useSharedSecond, writeStableDigits } from '../shared/WidgetEngine';
import { formatNum } from '../../../utils/numberFormat';

interface CountdownWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  numberFormat?: NumberFormatId;
  onOpenSettings: () => void;
}

export const CountdownWidget: React.FC<CountdownWidgetProps> = React.memo(({
  instance,
  appLanguage,
  numberFormat,
  onOpenSettings,
}) => {
  const cfg = instance.config as CountdownConfig;
  const widgetLang = (instance.language === 'mix' ? appLanguage : instance.language) as AppLanguage;
  const appT = TRANSLATIONS[appLanguage];
  const widgetT = TRANSLATIONS[widgetLang].nativeLabels;

  const valueRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLDivElement>(null);
  const lastSubRef = useRef<string>('');
  const accent = cfg.accentColor || '#5BCEFA';
  const showSublabel = cfg.showSublabel ?? true;

  const targetInfo = useMemo(() => {
    if (!cfg.targetDate) return null;
    const d = parseDateString(cfg.targetDate);
    if (!d) return null;
    const t = parseTimeString(cfg.targetTime);
    const tz = resolveTimeZone(cfg.timeZone);
    const targetMs = zonedWallTimeToMs(d.year, d.month, d.day, t.h, t.m, t.s, tz);
    return { targetMs, tz };
  }, [cfg.targetDate, cfg.targetTime, cfg.timeZone]);

  const hasDate = Boolean(targetInfo);

  useSharedSecond((nowMs) => {
    if (!targetInfo) return;
    const { targetMs, tz } = targetInfo;

    if (nowMs >= targetMs) {
      if (valueRef.current) {
        const doneLabel = cfg.doneText?.trim() || widgetT.countdownDone;
        if (valueRef.current.textContent !== doneLabel) {
          valueRef.current.textContent = doneLabel;
        }
      }
      if (subRef.current && lastSubRef.current !== '') {
        lastSubRef.current = '';
        subRef.current.textContent = '';
      }
      return;
    }

    if (cfg.format === 'detailed') {
      const totalSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
      const days = Math.floor(totalSec / 86400);
      const hrs = Math.floor((totalSec % 86400) / 3600);
      const mins = Math.floor((totalSec % 3600) / 60);
      const secs = totalSec % 60;
      const daysPart =
        days > 0 ? `${formatNum(days, 0, widgetLang, numberFormat)}${getDayShortUnit(widgetLang)} ` : '';
      writeStableDigits(valueRef.current, `${daysPart}${pad2(hrs)}:${pad2(mins)}:${pad2(secs)}`);
    } else {
      const diff = computeCalendarDiff(nowMs, targetMs, tz);
      writeStableDigits(valueRef.current, formatRemainingTwoUnits(diff, widgetLang));
    }

    if (subRef.current && showSublabel && lastSubRef.current !== widgetT.countdownRemaining) {
      lastSubRef.current = widgetT.countdownRemaining;
      subRef.current.textContent = widgetT.countdownRemaining;
    }
  }, hasDate);

  if (!hasDate) {
    return (
      <UnconfiguredPrompt
        title={cfg.title || appT.widgets.types.countdown}
        subtitle={appT.widgets.emptyDateDesc}
        buttonLabel={appT.widgets.openSettingsBtn}
        accentColor={accent}
        onConfigure={onOpenSettings}
      />
    );
  }

  const ew = instance.surface.elementWeights || {};
  const fw = instance.surface.fontWeight;

  return (
    <div className="font-widget w-full flex flex-col items-center justify-center text-center gap-1 select-none">
      <div
        className="text-[0.82em] opacity-85 truncate max-w-full"
        style={{ fontWeight: ew.title ?? fw ?? 600, color: cfg.titleColor || '#FFFFFF' }}
      >
        {cfg.title || appT.widgets.types.countdown}
      </div>
      <div
        ref={valueRef}
        className="stable-num text-[1.5em] leading-tight"
        style={{ color: accent, fontWeight: ew.counter ?? fw ?? 700 }}
      />
      {showSublabel && (
        <div
          ref={subRef}
          className="text-[0.72em] opacity-60 tracking-wide"
          style={{ fontWeight: ew.label ?? fw ?? 400, color: cfg.labelColor || '#FFFFFF' }}
        />
      )}
    </div>
  );
});

