import React, { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import {
  AppLanguage,
  NumberFormatId,
  PomodoroConfig,
  PomodoroPhase,
  WidgetInstance,
} from '../../../types/app';
import { FEATURE_COPY } from '../../../i18n/features';
import { formatNum } from '../../../utils/numberFormat';
import { subscribeSecond } from '../../../utils/scheduler';
import { playChime } from '../../../utils/sound';
import { hexToRgba } from '../shared/WidgetEngine';

interface PomodoroWidgetProps {
  instance: WidgetInstance;
  appLanguage: AppLanguage;
  numberFormat?: NumberFormatId;
  onUpdateConfig: (patch: Partial<PomodoroConfig>) => void;
}

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function phaseDurationSeconds(cfg: PomodoroConfig, phase: PomodoroPhase): number {
  if (phase === 'shortBreak') return Math.max(1, cfg.shortBreakMinutes || 5) * 60;
  if (phase === 'longBreak') return Math.max(1, cfg.longBreakMinutes || 15) * 60;
  return Math.max(1, cfg.workMinutes || 25) * 60;
}

export const PomodoroWidget: React.FC<PomodoroWidgetProps> = React.memo(({
  instance,
  appLanguage,
  numberFormat,
  onUpdateConfig,
}) => {
  const cfg = instance.config as PomodoroConfig;
  const effectiveLang: AppLanguage =
    instance.language === 'mix' ? appLanguage : (instance.language as AppLanguage);
  const copy = FEATURE_COPY[effectiveLang]?.pomodoro || FEATURE_COPY[appLanguage].pomodoro;

  const phase: PomodoroPhase = cfg.phase || 'work';
  const running = Boolean(cfg.running);
  const completedCycles = cfg.completedCycles ?? 0;
  const cyclesBeforeLong = Math.max(1, cfg.cyclesBeforeLongBreak || 4);
  const stats = cfg.stats || { sessions: 0, focusMinutes: 0, breaks: 0 };

  const totalForPhase = phaseDurationSeconds(cfg, phase);

  const computeRemaining = (nowMs: number) => {
    if (running && typeof cfg.endTimestamp === 'number' && cfg.endTimestamp > 0) {
      return Math.max(0, Math.ceil((cfg.endTimestamp - nowMs) / 1000));
    }
    return typeof cfg.remainingSeconds === 'number' ? cfg.remainingSeconds : totalForPhase;
  };

  const [displaySec, setDisplaySec] = useState<number>(() => computeRemaining(Date.now()));
  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;
  const onUpdateRef = useRef(onUpdateConfig);
  onUpdateRef.current = onUpdateConfig;

  const completePhase = (naturalFinish: boolean) => {
    const cur = cfgRef.current;
    const curPhase: PomodoroPhase = cur.phase || 'work';
    const curCycles = cur.completedCycles ?? 0;
    const targetCycles = Math.max(1, cur.cyclesBeforeLongBreak || 4);
    const curStats = cur.stats || { sessions: 0, focusMinutes: 0, breaks: 0 };

    if (naturalFinish && cur.soundEnabled) {
      playChime('pomodoro');
    }

    let nextPhase: PomodoroPhase = 'work';
    let nextCycles = curCycles;
    const nextStats = { ...curStats };

    if (curPhase === 'work') {
      nextCycles = curCycles + 1;
      if (naturalFinish) {
        nextStats.sessions += 1;
        nextStats.focusMinutes += Math.max(1, cur.workMinutes || 25);
      }
      if (nextCycles >= targetCycles) {
        nextPhase = 'longBreak';
        nextCycles = 0;
      } else {
        nextPhase = 'shortBreak';
      }
    } else {
      if (naturalFinish) {
        nextStats.breaks += 1;
      }
      nextPhase = 'work';
    }

    const nextDur = phaseDurationSeconds(cur, nextPhase);
    const shouldAutoStart =
      naturalFinish && (nextPhase === 'work' ? cur.autoStartWork : cur.autoStartBreak);

    onUpdateRef.current({
      phase: nextPhase,
      completedCycles: nextCycles,
      remainingSeconds: nextDur,
      running: shouldAutoStart,
      endTimestamp: shouldAutoStart ? Date.now() + nextDur * 1000 : null,
      stats: nextStats,
    });
    setDisplaySec(nextDur);
  };

  // Keep display in sync when stopped or settings change
  useEffect(() => {
    if (!running) {
      setDisplaySec(computeRemaining(Date.now()));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, cfg.remainingSeconds, cfg.phase, cfg.workMinutes, cfg.shortBreakMinutes, cfg.longBreakMinutes]);

  // Only subscribe to the shared 1s clock while running (zero idle CPU)
  useEffect(() => {
    if (!running) return;
    return subscribeSecond((nowMs) => {
      const rem = computeRemaining(nowMs);
      setDisplaySec(rem);
      if (rem <= 0) {
        completePhase(true);
      }
    }, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, cfg.endTimestamp]);

  const handleToggleRun = () => {
    if (running) {
      const rem = computeRemaining(Date.now());
      onUpdateConfig({
        running: false,
        remainingSeconds: rem,
        endTimestamp: null,
      });
      setDisplaySec(rem);
    } else {
      const base = displaySec > 0 ? displaySec : totalForPhase;
      onUpdateConfig({
        running: true,
        remainingSeconds: base,
        endTimestamp: Date.now() + base * 1000,
      });
    }
  };

  const handleReset = () => {
    const dur = phaseDurationSeconds(cfg, phase);
    onUpdateConfig({
      running: false,
      remainingSeconds: dur,
      endTimestamp: null,
    });
    setDisplaySec(dur);
  };

  const handleSwitchPhase = (target: PomodoroPhase) => {
    const dur = phaseDurationSeconds(cfg, target);
    onUpdateConfig({
      phase: target,
      running: false,
      remainingSeconds: dur,
      endTimestamp: null,
    });
    setDisplaySec(dur);
  };

  const activeColor =
    phase === 'work' ? cfg.accentColor || '#D58A78' : cfg.breakColor || '#438F91';
  const textColor = cfg.textColor || '#FFFFFF';
  const progress = Math.max(0, Math.min(1, 1 - displaySec / Math.max(1, totalForPhase)));
  const ew = instance.surface.elementWeights || {};
  const fw = instance.surface.fontWeight;
  const showTitle = cfg.showTitle ?? true;
  const showStats = cfg.showStats ?? true;

  return (
    <div
      className="w-full h-full flex flex-col justify-between gap-2 overflow-hidden select-none"
      style={{ color: textColor }}
    >
      {/* Top row: Title & phase switcher */}
      <div className="flex items-center justify-between gap-2 min-w-0 shrink-0">
        {showTitle && cfg.title ? (
          <span
            className="text-[0.76em] tracking-wide opacity-80 truncate"
            style={{ fontWeight: ew.title ?? fw ?? 600 }}
          >
            {cfg.title}
          </span>
        ) : (
          <span className="text-[0.72em] opacity-65 tabular-nums">
            {copy.cycleLabel(Math.min(completedCycles + 1, cyclesBeforeLong), cyclesBeforeLong)}
          </span>
        )}
        <div
          className="flex items-center gap-0.5 rounded-lg p-0.5 shrink-0"
          style={{ backgroundColor: 'rgba(255,255,255,0.08)' }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          {(['work', 'shortBreak', 'longBreak'] as PomodoroPhase[]).map((p) => {
            const active = phase === p;
            const label =
              p === 'work' ? copy.work : p === 'shortBreak' ? copy.shortBreak : copy.longBreak;
            return (
              <button
                key={p}
                type="button"
                onClick={() => handleSwitchPhase(p)}
                className="px-2 py-0.5 rounded-md text-[0.66em] font-medium transition-colors cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: active ? hexToRgba(activeColor, 88) : 'transparent',
                  color: active ? '#111318' : textColor,
                  opacity: active ? 1 : 0.72,
                }}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main countdown display + progress bar */}
      <div className="flex flex-col items-center justify-center gap-1.5 min-h-0">
        <div
          className="text-[2.35em] leading-none tracking-tight tabular-nums"
          style={{ fontWeight: ew.time ?? fw ?? 700, color: textColor }}
        >
          {formatClock(displaySec)}
        </div>
        <div className="w-full h-1.5 rounded-full bg-white/12 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.round(progress * 100)}%`,
              backgroundColor: activeColor,
            }}
          />
        </div>
      </div>

      {/* Controls */}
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
          style={{
            backgroundColor: activeColor,
            color: '#111318',
          }}
        >
          {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          <span>{running ? copy.pause : copy.start}</span>
        </button>
        <button
          type="button"
          onClick={() => completePhase(false)}
          aria-label={copy.skip}
          title={copy.skip}
          className="w-8 h-8 rounded-full flex items-center justify-center bg-white/10 hover:bg-white/18 transition-colors cursor-pointer"
        >
          <SkipForward className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Pomodoro Statistics Strip */}
      {showStats && (
        <div className="pt-1.5 border-t border-white/10 flex items-center justify-around gap-2 text-[0.68em] shrink-0">
          <div className="flex flex-col items-center leading-tight">
            <span className="font-semibold tabular-nums" style={{ color: cfg.accentColor || '#D58A78' }}>
              {formatNum(stats.sessions, 0, effectiveLang, numberFormat)}
            </span>
            <span className="opacity-65 truncate">{copy.sessions}</span>
          </div>
          <div className="w-px h-5 bg-white/10" aria-hidden="true" />
          <div className="flex flex-col items-center leading-tight">
            <span className="font-semibold tabular-nums">
              {formatNum(stats.focusMinutes, 0, effectiveLang, numberFormat)}
            </span>
            <span className="opacity-65 truncate">{copy.focusMin}</span>
          </div>
          <div className="w-px h-5 bg-white/10" aria-hidden="true" />
          <div className="flex flex-col items-center leading-tight">
            <span className="font-semibold tabular-nums" style={{ color: cfg.breakColor || '#438F91' }}>
              {formatNum(stats.breaks, 0, effectiveLang, numberFormat)}
            </span>
            <span className="opacity-65 truncate">{copy.breaks}</span>
          </div>
        </div>
      )}
    </div>
  );
});
