import React, { useEffect, useRef, useState } from 'react';
import { BellOff, Flag, Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { AppLanguage, TimerConfig, TimerMode, WidgetInstance } from '../../../types/app';
import { FEATURE_COPY } from '../../../i18n/features';
import { subscribeSecond } from '../../../utils/scheduler';
import { playChime } from '../../../utils/sound';
import { hexToRgba } from '../shared/WidgetEngine';

interface TimerWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  onUpdateConfig: (patch: Partial<TimerConfig>) => void;
}

function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const TimerWidget: React.FC<TimerWidgetProps> = React.memo(({
  instance,
  appLanguage,
  onUpdateConfig,
}) => {
  const cfg = instance.config as TimerConfig;
  const effectiveLang: AppLanguage =
    instance.language === 'mix' ? appLanguage : (instance.language as AppLanguage);
  const copy = FEATURE_COPY[effectiveLang]?.timer || FEATURE_COPY[appLanguage].timer;

  const mode: TimerMode = cfg.mode === 'stopwatch' ? 'stopwatch' : 'countdown';
  const running = Boolean(cfg.running);
  const defaultDur = Math.max(1, cfg.durationSeconds || 300);
  const laps = cfg.laps || [];

  const computeSeconds = (nowMs: number): number => {
    if (mode === 'countdown') {
      if (running && typeof cfg.anchorTimestamp === 'number' && cfg.anchorTimestamp > 0) {
        return Math.max(0, Math.ceil((cfg.anchorTimestamp - nowMs) / 1000));
      }
      return typeof cfg.remainingSeconds === 'number' ? cfg.remainingSeconds : defaultDur;
    }
    // stopwatch
    if (running && typeof cfg.anchorTimestamp === 'number' && cfg.anchorTimestamp > 0) {
      return Math.max(0, Math.floor((nowMs - cfg.anchorTimestamp) / 1000));
    }
    return typeof cfg.elapsedSeconds === 'number' ? cfg.elapsedSeconds : 0;
  };

  const [displaySec, setDisplaySec] = useState<number>(() => computeSeconds(Date.now()));
  const [alarmActive, setAlarmActive] = useState(false);

  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;
  const onUpdateRef = useRef(onUpdateConfig);
  onUpdateRef.current = onUpdateConfig;

  useEffect(() => {
    if (!running) {
      setDisplaySec(computeSeconds(Date.now()));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, mode, cfg.remainingSeconds, cfg.elapsedSeconds, cfg.durationSeconds]);

  // Tick only while actively running
  useEffect(() => {
    if (!running) return;
    return subscribeSecond((nowMs) => {
      const next = computeSeconds(nowMs);
      setDisplaySec(next);
      if (mode === 'countdown' && next <= 0) {
        onUpdateRef.current({
          running: false,
          remainingSeconds: 0,
          anchorTimestamp: null,
        });
        if (cfgRef.current.alarmEnabled) {
          setAlarmActive(true);
          playChime('alarm');
        }
      }
    }, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, mode, cfg.anchorTimestamp]);

  // Optional repeating alarm every 3 seconds until dismissed
  useEffect(() => {
    if (!alarmActive || !cfg.alarmRepeat) return;
    let tickCount = 0;
    return subscribeSecond(() => {
      tickCount += 1;
      if (tickCount % 3 === 0) {
        playChime('alarm');
      }
    }, false);
  }, [alarmActive, cfg.alarmRepeat]);

  const handleToggleRun = () => {
    setAlarmActive(false);
    if (running) {
      const cur = computeSeconds(Date.now());
      if (mode === 'countdown') {
        onUpdateConfig({ running: false, remainingSeconds: cur, anchorTimestamp: null });
      } else {
        onUpdateConfig({ running: false, elapsedSeconds: cur, anchorTimestamp: null });
      }
      setDisplaySec(cur);
    } else {
      if (mode === 'countdown') {
        const base = displaySec > 0 ? displaySec : defaultDur;
        onUpdateConfig({
          running: true,
          remainingSeconds: base,
          anchorTimestamp: Date.now() + base * 1000,
        });
      } else {
        const base = displaySec;
        onUpdateConfig({
          running: true,
          elapsedSeconds: base,
          anchorTimestamp: Date.now() - base * 1000,
        });
      }
    }
  };

  const handleReset = () => {
    setAlarmActive(false);
    if (mode === 'countdown') {
      onUpdateConfig({
        running: false,
        remainingSeconds: defaultDur,
        anchorTimestamp: null,
      });
      setDisplaySec(defaultDur);
    } else {
      onUpdateConfig({
        running: false,
        elapsedSeconds: 0,
        anchorTimestamp: null,
        laps: [],
      });
      setDisplaySec(0);
    }
  };

  const handleSwitchMode = (nextMode: TimerMode) => {
    if (nextMode === mode) return;
    setAlarmActive(false);
    onUpdateConfig({
      mode: nextMode,
      running: false,
      anchorTimestamp: null,
      remainingSeconds: defaultDur,
    });
    setDisplaySec(nextMode === 'countdown' ? defaultDur : cfg.elapsedSeconds ?? 0);
  };

  const handleQuickAdjust = (deltaSeconds: number) => {
    if (running || mode !== 'countdown') return;
    const next = Math.max(10, Math.min(86400, displaySec + deltaSeconds));
    onUpdateConfig({
      durationSeconds: next,
      remainingSeconds: next,
    });
    setDisplaySec(next);
  };

  const handleAddLap = () => {
    if (mode !== 'stopwatch') return;
    const nextLaps = [displaySec, ...laps].slice(0, 12);
    onUpdateConfig({ laps: nextLaps });
  };

  const accent = cfg.accentColor || '#5BCEFA';
  const textColor = cfg.textColor || '#FFFFFF';
  const ew = instance.surface.elementWeights || {};
  const fw = instance.surface.fontWeight;
  const showTitle = cfg.showTitle ?? true;
  const progress =
    mode === 'countdown'
      ? Math.max(0, Math.min(1, 1 - displaySec / Math.max(1, defaultDur)))
      : 0;

  return (
    <div
      className="w-full h-full flex flex-col justify-between gap-2 overflow-hidden select-none"
      style={{ color: textColor }}
    >
      {/* Header + Mode Switch */}
      <div className="flex items-center justify-between gap-2 min-w-0 shrink-0">
        {showTitle && cfg.title ? (
          <span
            className="text-[0.76em] tracking-wide opacity-80 truncate"
            style={{ fontWeight: ew.title ?? fw ?? 600 }}
          >
            {cfg.title}
          </span>
        ) : (
          <span />
        )}
        <div
          className="flex items-center gap-0.5 rounded-lg p-0.5 shrink-0"
          style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          {(['countdown', 'stopwatch'] as TimerMode[]).map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                onClick={() => handleSwitchMode(m)}
                className="px-2 py-0.5 rounded-md text-[0.66em] font-medium transition-colors cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: active ? hexToRgba(accent, 88) : 'transparent',
                  color: active ? '#0d141d' : textColor,
                  opacity: active ? 1 : 0.72,
                }}
              >
                {m === 'countdown' ? copy.countdown : copy.stopwatch}
              </button>
            );
          })}
        </div>
      </div>

      {/* Alarm Banner when ringing */}
      {alarmActive ? (
        <div
          className="flex flex-col items-center justify-center gap-2 py-1"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="text-[0.95em] font-semibold" style={{ color: accent }}>
            {copy.alarmRinging}
          </div>
          <button
            type="button"
            onClick={() => {
              setAlarmActive(false);
              handleReset();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[0.78em] font-semibold cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: accent, color: '#0d141d' }}
          >
            <BellOff className="w-3.5 h-3.5" />
            <span>{copy.dismissAlarm}</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center gap-1.5 min-h-0">
          <div className="flex items-center gap-2">
            {mode === 'countdown' && !running && (
              <button
                type="button"
                onClick={() => handleQuickAdjust(-60)}
                onPointerDown={(e) => e.stopPropagation()}
                aria-label="-1m"
                className="w-6 h-6 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
              >
                <Minus className="w-3 h-3" />
              </button>
            )}
            <div
              className="text-[2.2em] leading-none tracking-tight tabular-nums"
              style={{ fontWeight: ew.time ?? fw ?? 700 }}
            >
              {formatDuration(displaySec)}
            </div>
            {mode === 'countdown' && !running && (
              <button
                type="button"
                onClick={() => handleQuickAdjust(60)}
                onPointerDown={(e) => e.stopPropagation()}
                aria-label="+1m"
                className="w-6 h-6 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
              >
                <Plus className="w-3 h-3" />
              </button>
            )}
          </div>
          {mode === 'countdown' && (
            <div className="w-full h-1.5 rounded-full bg-white/12 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${Math.round(progress * 100)}%`,
                  backgroundColor: accent,
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Controls */}
      {!alarmActive && (
        <div
          className="flex items-center justify-center gap-2 shrink-0"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={handleReset}
            aria-label={copy.reset}
            title={copy.reset}
            className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/18 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleToggleRun}
            className="px-4 h-8 rounded-full flex items-center gap-1.5 text-[0.78em] font-semibold transition-transform active:scale-95 cursor-pointer"
            style={{ backgroundColor: accent, color: '#0d141d' }}
          >
            {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{running ? copy.pause : copy.start}</span>
          </button>
          {mode === 'stopwatch' && (cfg.showLaps ?? true) && (
            <button
              type="button"
              onClick={handleAddLap}
              disabled={!running && displaySec === 0}
              aria-label={copy.lap}
              title={copy.lap}
              className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/18 disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Flag className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* Optional Stopwatch Laps */}
      {mode === 'stopwatch' && (cfg.showLaps ?? true) && laps.length > 0 && (
        <div
          className="pt-1.5 border-t border-white/10 max-h-16 overflow-y-auto eifokladka-scroll flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-[0.68em] opacity-80 tabular-nums shrink-0"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {laps.slice(0, 6).map((sec, idx) => (
            <span key={`${sec}-${idx}`}>
              #{laps.length - idx} {formatDuration(sec)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
});
