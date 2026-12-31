import React, { useMemo, useRef } from 'react';
import { AppLanguage, NumberFormatId, ViajeConfig, WidgetInstance } from '../../../types/app';
import { TRANSLATIONS } from '../../../i18n/translations';
import { useSharedRaf, writeStableDigits } from '../shared/WidgetEngine';
import { formatNum } from '../../../utils/numberFormat';

interface ViajeUniversalWidgetProps {
  instance: WidgetInstance;
  appLanguage?: AppLanguage;
  numberFormat?: NumberFormatId;
}

const KM_TO_MI = 0.62137119;
const KM_TO_AU = 1 / 149597870.7;

export const ViajeUniversalWidget: React.FC<ViajeUniversalWidgetProps> = React.memo(
  ({ instance, appLanguage = 'es', numberFormat }) => {
    const cfg = instance.config as ViajeConfig;
    const widgetLang = (instance.language === 'mix' ? appLanguage : instance.language) as AppLanguage;
    const widgetT = TRANSLATIONS[widgetLang].nativeLabels;

    const counterRef = useRef<HTMLSpanElement>(null);
    const dayBoundsRef = useRef<{ midnightMs: number; nextMidnightMs: number }>({
      midnightMs: 0,
      nextMidnightMs: 0,
    });

    const unit = cfg.unit || 'km';
    const decimals =
      unit === 'au'
        ? Math.max(4, cfg.decimals ?? 6)
        : Math.max(0, Math.min(4, cfg.decimals ?? 1));
    const speedKmPerSec = Number(cfg.speedKmPerSec) || 250;
    const unitMultiplier = unit === 'mi' ? KM_TO_MI : unit === 'au' ? KM_TO_AU : 1;
    const speedUnitPerMs = (speedKmPerSec / 1000) * unitMultiplier;
    const prefix = cfg.customPrefix?.trim() || widgetT.viajePrefix;
    const unitLabel = unit === 'au' ? 'AU' : unit;
    const textColor = cfg.textColor || '#FFFFFF';
    const stacked = cfg.layout === 'stacked';

    const speedHintFormatted = useMemo(
      () => formatNum(speedKmPerSec, 0, widgetLang, numberFormat),
      [speedKmPerSec, widgetLang, numberFormat]
    );

    // Smooth ~20fps cadence (50ms) preserves fluid numeric motion while slashing 60-144Hz CPU & GC work
    useSharedRaf(
      (nowMs) => {
        if (nowMs >= dayBoundsRef.current.nextMidnightMs || nowMs < dayBoundsRef.current.midnightMs) {
          const d = new Date(nowMs);
          const midnightMs = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0).getTime();
          const nextMidnightMs = new Date(
            d.getFullYear(),
            d.getMonth(),
            d.getDate() + 1,
            0,
            0,
            0,
            0
          ).getTime();
          dayBoundsRef.current = { midnightMs, nextMidnightMs };
        }
        const distance = (nowMs - dayBoundsRef.current.midnightMs) * speedUnitPerMs;
        writeStableDigits(counterRef.current, formatNum(distance, decimals, widgetLang, numberFormat));
      },
      true,
      50
    );

    const prefixWeight =
      instance.surface.elementWeights?.prefix ?? instance.surface.fontWeight ?? 700;
    const counterWeight =
      instance.surface.elementWeights?.counter ?? instance.surface.fontWeight ?? 700;
    const unitWeight = instance.surface.elementWeights?.unit ?? instance.surface.fontWeight ?? 700;

    return (
      <div
        className="font-widget text-[1.35em] leading-snug text-center select-none flex flex-col items-center justify-center"
        style={{ color: textColor }}
      >
        <div
          className={
            stacked
              ? 'flex flex-col items-center justify-center gap-0.5'
              : 'flex flex-wrap items-baseline justify-center gap-x-1.5'
          }
        >
          <span
            className={stacked ? 'text-[0.68em] opacity-80' : ''}
            style={{ fontWeight: prefixWeight }}
          >
            {prefix}
          </span>
          <span className="inline-flex items-baseline gap-x-1.5">
            <span
              ref={counterRef}
              className="stable-num"
              style={{ color: cfg.accentColor || '#FFFFFF', fontWeight: counterWeight }}
            />
            <span style={{ fontWeight: unitWeight }}>{unitLabel}</span>
          </span>
        </div>
        {cfg.showSpeedHint && (
          <span className="text-[0.5em] opacity-55 mt-0.5 tabular-nums">
            {speedHintFormatted} km/s
          </span>
        )}
      </div>
    );
  }
);
ViajeUniversalWidget.displayName = 'ViajeUniversalWidget';
