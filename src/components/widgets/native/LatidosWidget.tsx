import React, { useMemo, useRef } from 'react';
import { Heart } from 'lucide-react';
import { AppLanguage, LatidosConfig, NumberFormatId, WidgetInstance } from '../../../types/app';
import { TRANSLATIONS } from '../../../i18n/translations';
import {
  parseDateString,
  parseTimeString,
  resolveTimeZone,
  zonedWallTimeToMs,
} from '../../../utils/dateMath';
import {
  UnconfiguredPrompt,
  usePausableInterval,
  writeStableDigits,
} from '../shared/WidgetEngine';
import { formatNum } from '../../../utils/numberFormat';
import { getPrefersReducedMotion } from '../../../utils/scheduler';

interface LatidosWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  numberFormat?: NumberFormatId;
  onOpenSettings: () => void;
}

export const LatidosWidget: React.FC<LatidosWidgetProps> = React.memo(
  ({ instance, appLanguage, numberFormat, onOpenSettings }) => {
    const cfg = instance.config as LatidosConfig;
    const widgetLang = (instance.language === 'mix' ? appLanguage : instance.language) as AppLanguage;
    const appT = TRANSLATIONS[appLanguage];
    const widgetT = TRANSLATIONS[widgetLang].nativeLabels;

    const containerRef = useRef<HTMLDivElement>(null);
    const counterRef = useRef<HTMLSpanElement>(null);

    const hasDate = Boolean(cfg.birthDate);
    const bpm = Math.max(20, Math.min(240, Number(cfg.bpm) || 72));
    const accent = cfg.accentColor || '#ff6464';
    const textColor = cfg.textColor || '#FFFFFF';
    const label = cfg.customLabel?.trim() || widgetT.latidosLabel;
    const showHeartIcon = cfg.showHeartIcon ?? false;
    const showBpmHint = cfg.showBpmHint ?? false;
    const intensityScale = Math.max(1.04, Math.min(1.3, (cfg.pulseIntensity ?? 112) / 100));
    const midScale = 1 + (intensityScale - 1) * 0.62;
    const dipScale = 1 + (intensityScale - 1) * 0.18;

    const birthMs = useMemo(() => {
      if (!hasDate) return null;
      const d = parseDateString(cfg.birthDate);
      if (!d) return null;
      const t = parseTimeString(cfg.birthTime);
      const tz = resolveTimeZone(cfg.timeZone);
      return zonedWallTimeToMs(d.year, d.month, d.day, t.h, t.m, t.s, tz);
    }, [hasDate, cfg.birthDate, cfg.birthTime, cfg.timeZone]);

    const beatIntervalMs = 60000 / bpm;
    const beatsPerSecond = bpm / 60;

    usePausableInterval(
      beatIntervalMs,
      (nowMs) => {
        if (birthMs === null) return;
        const elapsedSec = Math.max(0, (nowMs - birthMs) / 1000);
        const totalBeats = Math.floor(elapsedSec * beatsPerSecond);
        writeStableDigits(counterRef.current, formatNum(totalBeats, 0, widgetLang, numberFormat));

        // GPU-composited double-beat lub-dub via Web Animations API (ZERO forced layout reflow)
        if (cfg.pulseEnabled && containerRef.current && !getPrefersReducedMotion()) {
          if (typeof containerRef.current.animate === 'function') {
            containerRef.current.animate(
              [
                { transform: 'scale3d(1, 1, 1)', offset: 0 },
                { transform: `scale3d(${midScale}, ${midScale}, 1)`, offset: 0.14 },
                { transform: `scale3d(${dipScale}, ${dipScale}, 1)`, offset: 0.28 },
                { transform: `scale3d(${intensityScale}, ${intensityScale}, 1)`, offset: 0.42 },
                { transform: 'scale3d(1, 1, 1)', offset: 0.7 },
                { transform: 'scale3d(1, 1, 1)', offset: 1 },
              ],
              { duration: Math.min(500, beatIntervalMs * 0.9), easing: 'ease-out' }
            );
          }
        }
      },
      birthMs !== null,
      true
    );

    if (!hasDate) {
      return (
        <UnconfiguredPrompt
          title={appT.widgets.types.latidos}
          subtitle={appT.widgets.emptyDateDesc}
          buttonLabel={appT.widgets.openSettingsBtn}
          accentColor={accent}
          onConfigure={onOpenSettings}
        />
      );
    }

    const counterWeight =
      instance.surface.elementWeights?.counter ?? instance.surface.fontWeight ?? 700;
    const labelWeight = instance.surface.elementWeights?.label ?? instance.surface.fontWeight ?? 700;

    return (
      <div
        ref={containerRef}
        className="font-widget text-[1.45em] leading-snug text-center select-none will-change-transform flex flex-col items-center justify-center"
        style={{ color: textColor }}
      >
        <div className="inline-flex items-center justify-center flex-wrap gap-x-2">
          {showHeartIcon && (
            <Heart
              className="w-[0.85em] h-[0.85em] shrink-0 fill-current"
              style={{ color: accent }}
            />
          )}
          <span
            ref={counterRef}
            className="stable-num"
            style={{ color: accent, fontWeight: counterWeight }}
          >
            0
          </span>
          <span style={{ fontWeight: labelWeight }}>{label}</span>
        </div>
        {showBpmHint && (
          <span className="text-[0.48em] opacity-60 tracking-wide mt-0.5 tabular-nums">
            {formatNum(bpm, 0, widgetLang, numberFormat)} BPM
          </span>
        )}
      </div>
    );
  }
);
LatidosWidget.displayName = 'LatidosWidget';
