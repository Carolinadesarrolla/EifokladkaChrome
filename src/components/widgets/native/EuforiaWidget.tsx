import React, { useEffect, useMemo, useRef } from 'react';
import {
  AppLanguage,
  EuforiaConfig,
  EuforiaElementKey,
  NumberFormatId,
  WidgetFontFamily,
  WidgetInstance,
  ZonePosition,
} from '../../../types/app';
import { DEFAULT_EUFORIA_ELEMENTS } from '../../../data/defaults';
import { TRANSLATIONS } from '../../../i18n/translations';
import { EUFORIA_LOCALIZED_TITLE } from '../../../utils/fonts';
import { formatNum } from '../../../utils/numberFormat';
import { EUFORIA_MILESTONES } from '../../../data/milestones';
import {
  addZonedDuration,
  AgeYearBounds,
  computeAgeYearBounds,
  computeCalendarDiff,
  formatCalendarShort,
  formatRemainingTwoUnits,
  formatShortDateDayMonth,
  formatShortStartStamp,
  pad2,
  parseDateString,
  parseTimeString,
  pluralYears,
  resolveTimeZone,
  zonedWallTimeToMs,
} from '../../../utils/dateMath';
import {
  hexToRgba,
  OdometerHandle,
  RollingOdometer,
  UnconfiguredPrompt,
  useSharedRaf,
  useSharedSecond,
  writeStableDigits,
} from '../shared/WidgetEngine';

interface EuforiaWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  numberFormat?: NumberFormatId;
  globalFont?: WidgetFontFamily;
  onOpenSettings: () => void;
}

const SparkleSvg: React.FC<{ color: string; size: number }> = React.memo(({ color, size }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    aria-hidden="true"
    className="shrink-0"
    style={{ filter: `drop-shadow(0 0 6px ${hexToRgba(color, 85)})` }}
  >
    <path fill={color} d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2Z" />
  </svg>
));
SparkleSvg.displayName = 'SparkleSvg';

const ALL_ZONES: ZonePosition[] = [
  'top-left',
  'top-center',
  'top-right',
  'middle-left',
  'center',
  'middle-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

const ELEMENT_ORDER: EuforiaElementKey[] = [
  'title',
  'odometer',
  'milestone',
  'breakdown',
  'percentage',
  'startStamp',
];

const ZONE_POS_CLASS: Record<ZonePosition, string> = {
  'top-left': 'top-0 left-0 items-start text-left',
  'top-center': 'top-0 left-1/2 -translate-x-1/2 items-center text-center',
  'top-right': 'top-0 right-0 items-end text-right',
  'middle-left': 'top-1/2 -translate-y-1/2 left-0 items-start text-left',
  center: 'top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 items-center text-center',
  'middle-right': 'top-1/2 -translate-y-1/2 right-0 items-end text-right',
  'bottom-left': 'bottom-0 left-0 items-start text-left',
  'bottom-center': 'bottom-0 left-1/2 -translate-x-1/2 items-center text-center',
  'bottom-right': 'bottom-0 right-0 items-end text-right',
};

export const EuforiaWidget: React.FC<EuforiaWidgetProps> = React.memo(
  ({ instance, appLanguage, numberFormat, globalFont, onOpenSettings }) => {
    const cfg = instance.config as EuforiaConfig;
    const widgetLang = (instance.language === 'mix' ? appLanguage : instance.language) as AppLanguage;
    const appT = TRANSLATIONS[appLanguage];
    const widgetT = TRANSLATIONS[widgetLang].nativeLabels;

    const odoRef = useRef<OdometerHandle>(null);
    const unitRef = useRef<HTMLSpanElement>(null);
    const calRef = useRef<HTMLSpanElement>(null);
    const clockRef = useRef<HTMLSpanElement>(null);
    const pctRef = useRef<HTMLDivElement>(null);
    const milestonePrefixRef = useRef<HTMLSpanElement>(null);
    const milestoneTargetRef = useRef<HTMLElement>(null);
    const milestoneRestRef = useRef<HTMLSpanElement>(null);
    const boundsRef = useRef<AgeYearBounds | null>(null);

    const hasDate = Boolean(cfg.startDate);
    const blue = cfg.primaryColor || '#5BCEFA';
    const pink = cfg.secondaryColor || '#F5A9B8';
    const titleColor = cfg.titleColor || '#FFFFFF';
    const textColor = cfg.textColor || '#FFFFFF';
    const sparkleSize = Math.max(6, Math.min(22, cfg.sparkleSize ?? 9));
    const decimals = Math.max(0, Math.min(9, cfg.decimals ?? 7));

    const elements = {
      title: {
        visible: cfg.elements?.title?.visible ?? DEFAULT_EUFORIA_ELEMENTS.title.visible,
        position: cfg.elements?.title?.position ?? DEFAULT_EUFORIA_ELEMENTS.title.position,
      },
      odometer: {
        visible: cfg.elements?.odometer?.visible ?? DEFAULT_EUFORIA_ELEMENTS.odometer.visible,
        position: cfg.elements?.odometer?.position ?? DEFAULT_EUFORIA_ELEMENTS.odometer.position,
      },
      milestone: {
        visible:
          cfg.elements?.milestone?.visible ??
          (cfg.showMilestones ?? DEFAULT_EUFORIA_ELEMENTS.milestone.visible),
        position: cfg.elements?.milestone?.position ?? DEFAULT_EUFORIA_ELEMENTS.milestone.position,
      },
      breakdown: {
        visible:
          cfg.elements?.breakdown?.visible ??
          (cfg.showBreakdown ?? DEFAULT_EUFORIA_ELEMENTS.breakdown.visible),
        position: cfg.elements?.breakdown?.position ?? DEFAULT_EUFORIA_ELEMENTS.breakdown.position,
      },
      percentage: {
        visible:
          cfg.elements?.percentage?.visible ??
          (cfg.showCorners ?? DEFAULT_EUFORIA_ELEMENTS.percentage.visible),
        position: cfg.elements?.percentage?.position ?? DEFAULT_EUFORIA_ELEMENTS.percentage.position,
      },
      startStamp: {
        visible:
          cfg.elements?.startStamp?.visible ??
          (cfg.showCorners ?? DEFAULT_EUFORIA_ELEMENTS.startStamp.visible),
        position: cfg.elements?.startStamp?.position ?? DEFAULT_EUFORIA_ELEMENTS.startStamp.position,
      },
    };

    const displayTitle =
      cfg.customTitleEnabled && cfg.title?.trim()
        ? cfg.title.trim()
        : EUFORIA_LOCALIZED_TITLE[widgetLang] || 'Tiempo';

    // Precompute start anchors and all milestone timestamps ONCE per config change (not 60x/sec!)
    const precomputed = useMemo(() => {
      if (!hasDate) return null;
      const d = parseDateString(cfg.startDate);
      if (!d) return null;
      const t = parseTimeString(cfg.startTime);
      const tz = resolveTimeZone(cfg.timeZone);
      const startObj = { year: d.year, month: d.month, day: d.day, h: t.h, m: t.m, s: t.s };
      const startMs = zonedWallTimeToMs(d.year, d.month, d.day, t.h, t.m, t.s, tz);
      const milestones = EUFORIA_MILESTONES.map((m) => ({
        targetMs: addZonedDuration(startObj, m.add, tz),
        labels: m.labels,
      }));
      return { startObj, startMs, tz, milestones };
    }, [hasDate, cfg.startDate, cfg.startTime, cfg.timeZone]);

    useEffect(() => {
      boundsRef.current = null;
    }, [precomputed]);

    const getBounds = (nowMs: number): AgeYearBounds | null => {
      if (!precomputed) return null;
      let b = boundsRef.current;
      if (
        !b ||
        (!b.isBeforeBirth && nowMs >= b.nextAnnivMs) ||
        (b.isBeforeBirth && nowMs >= b.birthMs)
      ) {
        b = computeAgeYearBounds(cfg.startDate, cfg.startTime, precomputed.tz, nowMs);
        boundsRef.current = b;
      }
      return b;
    };

    const updateOdometer = (nowMs: number) => {
      if (!precomputed) return;
      if (nowMs < precomputed.startMs) {
        odoRef.current?.setValue(formatNum(0, decimals, widgetLang, numberFormat));
        return;
      }
      const b = getBounds(nowMs);
      if (!b) return;
      const fraction = Math.min(0.9999999999, Math.max(0, (nowMs - b.lastAnnivMs) / b.spanMs));
      const exactYears = b.years + fraction;
      odoRef.current?.setValue(formatNum(exactYears, decimals, widgetLang, numberFormat));
    };

    const updateSecondary = (nowMs: number) => {
      if (!precomputed) return;
      const { startMs, tz, milestones } = precomputed;

      if (nowMs < startMs) {
        odoRef.current?.setValue(formatNum(0, decimals, widgetLang, numberFormat));
        if (unitRef.current) {
          const txt = cfg.customSuffix?.trim() || widgetT.euforiaSuffix;
          if (unitRef.current.textContent !== txt) unitRef.current.textContent = txt;
        }
        writeStableDigits(
          calRef.current,
          formatCalendarShort(
            { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0 },
            widgetLang
          )
        );
        writeStableDigits(clockRef.current, '00:00:00');
        writeStableDigits(pctRef.current, `${formatNum(0, 2, widgetLang, numberFormat)} %`);

        if (milestonePrefixRef.current) {
          const p = `${widgetT.euforiaSoon} · `;
          if (milestonePrefixRef.current.textContent !== p) {
            milestonePrefixRef.current.textContent = p;
          }
        }
        if (milestoneTargetRef.current) {
          const targetTxt = formatShortDateDayMonth(cfg.startDate, widgetLang);
          if (milestoneTargetRef.current.textContent !== targetTxt) {
            milestoneTargetRef.current.textContent = targetTxt;
          }
        }
        if (milestoneRestRef.current && milestoneRestRef.current.textContent !== '') {
          milestoneRestRef.current.textContent = '';
        }
        return;
      }

      const b = getBounds(nowMs);
      if (!b) return;
      const years = b.years;
      const fraction = Math.min(0.9999999999, Math.max(0, (nowMs - b.lastAnnivMs) / b.spanMs));

      if (decimals <= 7) {
        odoRef.current?.setValue(formatNum(years + fraction, decimals, widgetLang, numberFormat));
      }

      if (unitRef.current) {
        const suffix =
          cfg.customSuffix?.trim() ||
          (widgetLang === 'ru' ? 'года' : pluralYears(years, widgetLang));
        if (unitRef.current.textContent !== suffix) {
          unitRef.current.textContent = suffix;
        }
      }

      if (elements.breakdown.visible && (calRef.current || clockRef.current)) {
        const elapsed = computeCalendarDiff(startMs, nowMs, tz);
        writeStableDigits(calRef.current, formatCalendarShort(elapsed, widgetLang));
        writeStableDigits(
          clockRef.current,
          `${pad2(elapsed.hours)}:${pad2(elapsed.minutes)}:${pad2(elapsed.seconds)}`
        );
      }

      if (pctRef.current && elements.percentage.visible) {
        const ordinalSuffix =
          widgetLang === 'ru'
            ? `${years + 1}-й ${widgetT.euforiaYearOrdinal}`
            : `${widgetT.euforiaYearOrdinal} ${years + 1}`;
        const pctStr = `${formatNum(fraction * 100, 2, widgetLang, numberFormat)} % · ${ordinalSuffix}`;
        writeStableDigits(pctRef.current, pctStr);
      }

      if (
        elements.milestone.visible &&
        milestoneTargetRef.current &&
        milestonePrefixRef.current &&
        milestoneRestRef.current
      ) {
        let nextLabel = '';
        let nextMs = 0;

        for (let i = 0; i < milestones.length; i++) {
          if (nowMs < milestones[i].targetMs) {
            nextLabel = milestones[i].labels[widgetLang];
            nextMs = milestones[i].targetMs;
            break;
          }
        }

        if (!nextLabel) {
          const targetYears = years + 1;
          nextMs = b.nextAnnivMs;
          nextLabel = `${targetYears} ${pluralYears(targetYears, widgetLang)}`;
        }

        const rem = computeCalendarDiff(nowMs, nextMs, tz);
        const prefix = `${widgetT.euforiaGoal} `;
        const rest = ` · ${widgetT.euforiaIn} ${formatRemainingTwoUnits(rem, widgetLang)}`;
        if (milestonePrefixRef.current.textContent !== prefix) {
          milestonePrefixRef.current.textContent = prefix;
        }
        if (milestoneTargetRef.current.textContent !== nextLabel) {
          milestoneTargetRef.current.textContent = nextLabel;
        }
        if (milestoneRestRef.current.textContent !== rest) {
          milestoneRestRef.current.textContent = rest;
        }
      }
    };

    // Calendar diff, HH:MM:SS clock, percentage, and milestones only ever change at 1 Hz!
    useSharedSecond(updateSecondary, Boolean(precomputed));
    // Sub-second odometer updates ONLY when user selected 8 or 9 decimals
    const needsSubSecond = decimals >= 8;
    useSharedRaf(updateOdometer, Boolean(precomputed) && needsSubSecond, decimals >= 9 ? 32 : 120);

    if (!hasDate) {
      return (
        <UnconfiguredPrompt
          title={displayTitle}
          subtitle={appT.widgets.emptyDateDesc}
          buttonLabel={appT.widgets.openSettingsBtn}
          accentColor={pink}
          onConfigure={onOpenSettings}
        />
      );
    }

    const startPrefix = cfg.customStartPrefix?.trim() || widgetT.euforiaStartPrefix;
    const startStamp = formatShortStartStamp(cfg.startDate, cfg.startTime);
    const usePlayfairTitle =
      (!instance.surface.fontFamily || instance.surface.fontFamily === 'default') &&
      (!globalFont || globalFont === 'default');

    const ew = instance.surface.elementWeights || {};
    const fw = instance.surface.fontWeight;

    const renderElement = (key: EuforiaElementKey) => {
      switch (key) {
        case 'title': {
          const titleScale = Math.max(0.5, Math.min(2.6, cfg.titleFontSize ?? 1));
          return (
            <div key="title" className="flex items-center gap-2 leading-none">
              {cfg.showSparkles && <SparkleSvg color={blue} size={sparkleSize} />}
              <span
                className={`${usePlayfairTitle ? 'font-euforia-title' : ''} italic leading-none tracking-[0.12em]`}
                style={{
                  color: titleColor,
                  fontWeight: ew.title ?? fw ?? 700,
                  fontSize: `${(1.7 * titleScale).toFixed(3)}em`,
                }}
              >
                {displayTitle}
              </span>
              {cfg.showSparkles && <SparkleSvg color={pink} size={sparkleSize} />}
            </div>
          );
        }
        case 'odometer':
          return (
            <div
              key="odometer"
              className="flex items-end text-[1.2em] leading-none"
              style={{ fontWeight: ew.odometer ?? fw ?? 700, color: textColor }}
            >
              <RollingOdometer ref={odoRef} initialValue={formatNum(0, decimals, widgetLang, numberFormat)} />
              <span
                ref={unitRef}
                className="opacity-90 ml-1.5 leading-[1.45em] whitespace-nowrap"
              >
                {cfg.customSuffix?.trim() || widgetT.euforiaSuffix}
              </span>
            </div>
          );
        case 'milestone':
          return (
            <div
              key="milestone"
              className="text-[0.74em] opacity-80 whitespace-nowrap max-w-full truncate"
              style={{ fontWeight: ew.milestone ?? fw ?? 700, color: textColor }}
            >
              <span ref={milestonePrefixRef} />
              <strong ref={milestoneTargetRef} style={{ color: pink }} />
              <span ref={milestoneRestRef} />
            </div>
          );
        case 'breakdown':
          return (
            <div
              key="breakdown"
              className="flex items-center gap-2 text-[0.82em] whitespace-nowrap"
              style={{ fontWeight: ew.breakdown ?? fw ?? 600 }}
            >
              <span ref={calRef} className="stable-num" style={{ color: hexToRgba(blue, 88) }} />
              <span className="opacity-45" style={{ color: textColor }}>
                |
              </span>
              <span ref={clockRef} className="stable-num" style={{ color: hexToRgba(pink, 88) }} />
            </div>
          );
        case 'percentage':
          return (
            <div
              key="percentage"
              ref={pctRef}
              className="stable-num text-[0.68em] whitespace-nowrap leading-none"
              style={{ fontWeight: ew.percentage ?? fw ?? 700, color: textColor }}
            />
          );
        case 'startStamp':
          return (
            <div
              key="startStamp"
              className="text-[0.68em] opacity-60 whitespace-nowrap tabular-nums leading-none"
              style={{ fontWeight: ew.startStamp ?? fw ?? 400, color: textColor }}
            >
              {startPrefix} {startStamp}
            </div>
          );
      }
    };

    return (
      <div
        className="font-widget w-full h-full relative select-none min-w-0"
        style={{ color: textColor }}
      >
        {ALL_ZONES.map((zone) => {
          const itemsInZone = ELEMENT_ORDER.filter(
            (k) => elements[k].visible && elements[k].position === zone
          );
          if (itemsInZone.length === 0) return null;
          return (
            <div
              key={zone}
              className={`absolute flex flex-col gap-1.5 max-w-full ${ZONE_POS_CLASS[zone]}`}
            >
              {itemsInZone.map((k) => renderElement(k))}
            </div>
          );
        })}
      </div>
    );
  }
);
EuforiaWidget.displayName = 'EuforiaWidget';
