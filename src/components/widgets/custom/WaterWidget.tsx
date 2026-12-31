import React, { useEffect } from 'react';
import { Droplets, Minus, Plus } from 'lucide-react';
import { AppLanguage, NumberFormatId, WaterConfig, WidgetInstance } from '../../../types/app';
import { FEATURE_COPY } from '../../../i18n/features';
import { getLocalDateKey } from '../../../data/defaults';
import { formatNum } from '../../../utils/numberFormat';
import { subscribeMinute } from '../../../utils/scheduler';
import { hexToRgba } from '../shared/WidgetEngine';

interface WaterWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  numberFormat?: NumberFormatId;
  onUpdateConfig: (patch: Partial<WaterConfig>) => void;
}

export const WaterWidget: React.FC<WaterWidgetProps> = React.memo(({
  instance,
  appLanguage,
  numberFormat,
  onUpdateConfig,
}) => {
  const cfg = instance.config as WaterConfig;
  const effectiveLang: AppLanguage =
    instance.language === 'mix' ? appLanguage : (instance.language as AppLanguage);
  const copy = FEATURE_COPY[effectiveLang]?.water || FEATURE_COPY[appLanguage].water;

  const today = getLocalDateKey();
  const count = cfg.lastDate && cfg.lastDate !== today ? 0 : Math.max(0, cfg.count || 0);
  const goal = Math.max(1, Math.min(30, cfg.goal || 8));
  const glassMl = Math.max(50, Math.min(2000, cfg.glassMl || 250));
  const showMl = cfg.showMl ?? true;
  const showTitle = cfg.showTitle ?? true;
  const accent = cfg.accentColor || '#5BCEFA';
  const textColor = cfg.textColor || '#FFFFFF';
  const ew = instance.surface.elementWeights || {};
  const fw = instance.surface.fontWeight;

  // Auto-reset at midnight using the shared minute scheduler
  useEffect(() => {
    const checkDay = () => {
      const key = getLocalDateKey();
      if (cfg.lastDate !== key) {
        onUpdateConfig({ count: 0, lastDate: key });
      }
    };
    checkDay();
    return subscribeMinute(checkDay, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.lastDate]);

  const setCount = (next: number) => {
    const clamped = Math.max(0, Math.min(60, next));
    onUpdateConfig({ count: clamped, lastDate: getLocalDateKey() });
  };

  const pct = Math.min(100, Math.round((count / goal) * 100));
  const goalReached = count >= goal;
  const totalMl = count * glassMl;
  const goalMl = goal * glassMl;

  return (
    <div
      className="w-full h-full flex flex-col justify-between gap-2 overflow-hidden select-none"
      style={{ color: textColor }}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 min-w-0 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <Droplets className="w-3.5 h-3.5 shrink-0" style={{ color: accent }} />
          {showTitle && cfg.title && (
            <span
              className="text-[0.8em] tracking-wide opacity-90 truncate"
              style={{ fontWeight: ew.title ?? fw ?? 600 }}
            >
              {cfg.title}
            </span>
          )}
        </div>
        <span className="text-[0.7em] opacity-70 tabular-nums shrink-0">
          {goalReached ? copy.goalReached : `${formatNum(pct, 0, effectiveLang, numberFormat)}%`}
        </span>
      </div>

      {/* Main counter + +/- controls */}
      <div className="flex items-center justify-between gap-2 min-h-0">
        <button
          type="button"
          onClick={() => setCount(count - 1)}
          disabled={count <= 0}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label={copy.removeGlass}
          title={copy.removeGlass}
          className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        <div className="flex flex-col items-center leading-tight min-w-0">
          <div
            className="text-[1.65em] leading-none tabular-nums"
            style={{ fontWeight: ew.value ?? fw ?? 700 }}
          >
            <span>{formatNum(count, 0, effectiveLang, numberFormat)}</span>
            <span className="opacity-45 text-[0.65em] font-normal">
              {' '}
              / {formatNum(goal, 0, effectiveLang, numberFormat)}
            </span>
          </div>
          <div className="text-[0.68em] opacity-70 mt-1 tabular-nums truncate">
            {showMl
              ? `${formatNum(totalMl, 0, effectiveLang, numberFormat)} / ${formatNum(goalMl, 0, effectiveLang, numberFormat)} ml`
              : copy.glassesUnit}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCount(count + 1)}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label={copy.addGlass}
          title={copy.addGlass}
          className="w-8 h-8 rounded-full flex items-center justify-center transition-transform active:scale-95 cursor-pointer shrink-0"
          style={{ backgroundColor: accent, color: '#0b1520' }}
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Progress bar + glass dots */}
      <div className="space-y-1.5 shrink-0">
        <div className="w-full h-2 rounded-full bg-white/12 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${pct}%`,
              backgroundColor: accent,
              boxShadow: goalReached ? `0 0 10px ${hexToRgba(accent, 60)}` : undefined,
            }}
          />
        </div>
        {goal <= 12 && (
          <div
            className="flex items-center justify-center gap-1"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {Array.from({ length: goal }, (_, i) => {
              const filled = i < count;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCount(i + 1 === count ? i : i + 1)}
                  aria-label={`${i + 1} / ${goal}`}
                  className="h-1.5 flex-1 rounded-full transition-all cursor-pointer"
                  style={{
                    backgroundColor: filled ? accent : 'rgba(255,255,255,0.16)',
                    opacity: filled ? 1 : 0.7,
                  }}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
});
