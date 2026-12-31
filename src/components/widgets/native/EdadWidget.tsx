import React, { useEffect, useRef } from 'react';
import { AppLanguage, EdadConfig, NumberFormatId, WidgetInstance } from '../../../types/app';
import { TRANSLATIONS } from '../../../i18n/translations';
import {
  AgeYearBounds,
  computeAgeYearBounds,
  getAgeUnitLabel,
} from '../../../utils/dateMath';
import { formatNum } from '../../../utils/numberFormat';
import {
  hexToRgba,
  OdometerHandle,
  RollingOdometer,
  UnconfiguredPrompt,
  useSharedRaf,
  useSharedSecond,
  writeStableDigits,
} from '../shared/WidgetEngine';

interface EdadWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  numberFormat?: NumberFormatId;
  onOpenSettings: () => void;
}

export const EdadWidget: React.FC<EdadWidgetProps> = React.memo(
  ({ instance, appLanguage, numberFormat, onOpenSettings }) => {
    const cfg = instance.config as EdadConfig;
    const widgetLang = (instance.language === 'mix' ? appLanguage : instance.language) as AppLanguage;
    const appT = TRANSLATIONS[appLanguage];
    const odoRef = useRef<OdometerHandle>(null);
    const pctRef = useRef<HTMLDivElement>(null);
    const barRef = useRef<HTMLDivElement>(null);
    const suffixRef = useRef<HTMLSpanElement>(null);
    const boundsRef = useRef<AgeYearBounds | null>(null);
    const lastBarWidthRef = useRef<string>('');

    const hasDate = Boolean(cfg.birthDate);
    const decimals = Math.max(0, Math.min(9, cfg.decimals ?? 7));
    const accent = cfg.accentColor || '#F5A9B8';
    const textColor = cfg.textColor || '#FFFFFF';
    const pctColor = cfg.percentageColor || '#c1c1c1';
    const barHeight = Math.max(2, Math.min(12, cfg.barHeight ?? 4));
    const showGlowDot = cfg.showGlowDot ?? true;

    // Reset cached anniversary bounds whenever birth date/time/timezone changes
    useEffect(() => {
      boundsRef.current = null;
    }, [cfg.birthDate, cfg.birthTime, cfg.timeZone]);

    // 7 decimals of a year changes every ~3.15s -> 1 Hz is ample.
    // 8 decimals changes every ~315ms -> 120ms throttle; 9 decimals -> 32ms throttle.
    const needsSubSecond = decimals >= 8;
    const rafMinInterval = decimals >= 9 ? 32 : 120;

    const updateFrame = (nowMs: number) => {
      if (!hasDate) return;
      let b = boundsRef.current;
      if (
        !b ||
        (!b.isBeforeBirth && nowMs >= b.nextAnnivMs) ||
        (b.isBeforeBirth && nowMs >= b.birthMs)
      ) {
        b = computeAgeYearBounds(cfg.birthDate, cfg.birthTime, cfg.timeZone, nowMs);
        boundsRef.current = b;
      }
      if (!b) return;

      const fraction = b.isBeforeBirth
        ? 0
        : Math.min(0.999999999, Math.max(0, (nowMs - b.lastAnnivMs) / b.spanMs));
      const years = b.isBeforeBirth ? 0 : b.years;
      const exactAge = years + fraction;

      const formattedAge = formatNum(exactAge, decimals, widgetLang, numberFormat);
      odoRef.current?.setValue(formattedAge);

      if (suffixRef.current) {
        const label = getAgeUnitLabel(years, widgetLang, cfg.customSuffix);
        const fullLabel = `\u00A0${label}`;
        if (suffixRef.current.textContent !== fullLabel) {
          suffixRef.current.textContent = fullLabel;
        }
      }

      if (pctRef.current && cfg.showPercentage) {
        const pctText = `${formatNum(fraction * 100, 2, widgetLang, numberFormat)} %`;
        writeStableDigits(pctRef.current, pctText);
      }

      if (barRef.current && cfg.showProgressBar) {
        const widthStr = `${Math.max(1.5, Math.min(100, fraction * 100)).toFixed(2)}%`;
        if (widthStr !== lastBarWidthRef.current) {
          lastBarWidthRef.current = widthStr;
          barRef.current.style.width = widthStr;
        }
      }
    };

    useSharedSecond(updateFrame, hasDate && !needsSubSecond);
    useSharedRaf(updateFrame, hasDate && needsSubSecond, rafMinInterval);

    if (!hasDate) {
      return (
        <UnconfiguredPrompt
          title={cfg.customTitle?.trim() || appT.widgets.types.edad}
          subtitle={appT.widgets.emptyDateDesc}
          buttonLabel={appT.widgets.openSettingsBtn}
          accentColor={accent}
          onConfigure={onOpenSettings}
        />
      );
    }

    const ageWeight = instance.surface.elementWeights?.age ?? instance.surface.fontWeight ?? 700;
    const pctWeight =
      instance.surface.elementWeights?.percentage ?? instance.surface.fontWeight ?? 400;

    return (
      <div className="font-widget w-full flex flex-col items-center justify-center select-none px-1">
        {cfg.customTitle?.trim() && (
          <div
            className="text-[0.75em] tracking-wide opacity-80 mb-1"
            style={{ color: textColor }}
          >
            {cfg.customTitle.trim()}
          </div>
        )}
        <div
          className="flex items-end justify-center text-[1.2em] leading-none"
          style={{ fontWeight: ageWeight, color: textColor }}
        >
          <RollingOdometer ref={odoRef} initialValue={formatNum(0, decimals, widgetLang, numberFormat)} />
          <span ref={suffixRef} className="leading-[1.45em] whitespace-nowrap">
            &nbsp;{getAgeUnitLabel(0, widgetLang, cfg.customSuffix)}
          </span>
        </div>

        {cfg.showPercentage && (
          <div
            ref={pctRef}
            className="stable-num text-[0.9em] mt-1 tracking-wide"
            style={{ fontWeight: pctWeight, color: pctColor }}
          />
        )}

        {cfg.showProgressBar && (
          <div
            className="w-full rounded-full mt-2.5 relative overflow-visible"
            style={{
              height: `${barHeight}px`,
              backgroundColor: 'rgba(255, 255, 255, 0.14)',
              backdropFilter: 'blur(4px)',
            }}
          >
            <div
              ref={barRef}
              className="h-full min-w-[6px] rounded-full relative transition-none"
              style={{
                width: '2%',
                background: `linear-gradient(90deg, ${hexToRgba(accent, 45)} 0%, ${accent} 100%)`,
                boxShadow: `0 0 8px ${hexToRgba(accent, 45)}`,
              }}
            >
              {showGlowDot && (
                <span
                  className="absolute right-[-2px] top-1/2 -translate-y-1/2 rounded-full bg-white"
                  style={{
                    width: `${Math.max(7, barHeight + 3)}px`,
                    height: `${Math.max(7, barHeight + 3)}px`,
                    boxShadow: `0 0 6px rgba(255, 255, 255, 0.9), 0 0 10px ${hexToRgba(accent, 75)}`,
                  }}
                />
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
);
EdadWidget.displayName = 'EdadWidget';
