import React, { useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import {
  CustomFontMix,
  CustomUserFont,
  WidgetFontFamily,
  WidgetSurfaceConfig,
} from '../../../types/app';
import { resolveFontFamily } from '../../../utils/fonts';
import {
  getPrefersReducedMotion,
  subscribeMinute,
  subscribePausableInterval,
  subscribeRaf,
  subscribeSecond,
  TickListener,
} from '../../../utils/scheduler';

/**
 * Converts a 6-digit hex color string into an rgba() CSS string.
 */
export function hexToRgba(hex: string, alphaPercent: number): string {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (!Number.isFinite(num)) {
    const a = Math.max(0, Math.min(1, alphaPercent / 100));
    return `rgba(255, 255, 255, ${a.toFixed(3)})`;
  }
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  const a = Math.max(0, Math.min(1, alphaPercent / 100));
  return `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
}

/**
 * Shared requestAnimationFrame hook backed by the unified singleton scheduler.
 * Accepts optional `minIntervalMs` so widgets throttle automatically to their real cadence.
 */
export function useSharedRaf(
  listener: TickListener,
  active: boolean = true,
  minIntervalMs: number = 0
) {
  const ref = useRef<TickListener>(listener);
  ref.current = listener;

  useEffect(() => {
    if (!active) return;
    return subscribeRaf((nowMs) => ref.current(nowMs), minIntervalMs);
  }, [active, minIntervalMs]);
}

/**
 * Shared 1-second aligned tick hook (paused automatically when tab is hidden).
 */
export function useSharedSecond(listener: TickListener, active: boolean = true) {
  const ref = useRef<TickListener>(listener);
  ref.current = listener;

  useEffect(() => {
    if (!active) return;
    return subscribeSecond((nowMs) => ref.current(nowMs), true);
  }, [active]);
}

/**
 * Shared 1-minute aligned tick hook (paused automatically when tab is hidden).
 */
export function useSharedMinute(
  listener: TickListener,
  active: boolean = true,
  immediate: boolean = false
) {
  const ref = useRef<TickListener>(listener);
  ref.current = listener;

  useEffect(() => {
    if (!active) return;
    return subscribeMinute((nowMs) => ref.current(nowMs), immediate);
  }, [active, immediate]);
}

/**
 * Shared visibility-aware custom interval hook (pauses completely when tab is hidden).
 */
export function usePausableInterval(
  intervalMs: number,
  listener: TickListener,
  active: boolean = true,
  immediate: boolean = true
) {
  const ref = useRef<TickListener>(listener);
  ref.current = listener;

  useEffect(() => {
    if (!active || intervalMs <= 0) return;
    return subscribePausableInterval(intervalMs, (nowMs) => ref.current(nowMs), immediate);
  }, [active, intervalMs, immediate]);
}

/**
 * Imperative Rolling Odometer wheel (shared by edad and euforia).
 * Uses 20 stacked spans (0-9 repeated twice) for seamless 9 -> 0 wrap
 * with zero React re-renders per frame.
 */
export interface OdometerHandle {
  setValue: (text: string) => void;
}

interface RollingOdometerProps {
  initialValue?: string;
  className?: string;
  style?: React.CSSProperties;
}

interface SlotMeta {
  char: string;
  track?: HTMLDivElement;
  currentDigit?: number;
  wrapTimer?: number | null;
}

export const RollingOdometer = React.memo(
  React.forwardRef<OdometerHandle, RollingOdometerProps>(
    ({ initialValue = '0,0000000', className = '', style }, ref) => {
      const containerRef = useRef<HTMLDivElement>(null);
      const slotsRef = useRef<SlotMeta[]>([]);
      const lastTextRef = useRef<string>('');

      const rebuild = (text: string) => {
        const container = containerRef.current;
        if (!container) return;

        for (const s of slotsRef.current) {
          if (s.wrapTimer != null) window.clearTimeout(s.wrapTimer);
        }
        const frag = document.createDocumentFragment();
        const nextSlots: SlotMeta[] = [];

        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          if (ch >= '0' && ch <= '9') {
            const digit = Number(ch);
            const slot = document.createElement('span');
            slot.className = 'odometer-slot';

            const track = document.createElement('div');
            track.className = 'odometer-track';
            for (let d = 0; d < 20; d++) {
              const cell = document.createElement('span');
              cell.textContent = String(d % 10);
              track.appendChild(cell);
            }
            track.style.transform = `translate3d(0, ${-((digit * 100) / 20)}%, 0)`;

            slot.appendChild(track);
            frag.appendChild(slot);
            nextSlots.push({ char: ch, track, currentDigit: digit, wrapTimer: null });
          } else {
            const charEl = document.createElement('span');
            charEl.className = 'odometer-char';
            charEl.textContent = ch;
            frag.appendChild(charEl);
            nextSlots.push({ char: ch });
          }
        }

        container.replaceChildren(frag);
        slotsRef.current = nextSlots;
        lastTextRef.current = text;
      };

      const update = (text: string) => {
        if (text === lastTextRef.current) return;
        const slots = slotsRef.current;

        let structuralChange = slots.length !== text.length;
        if (!structuralChange) {
          for (let i = 0; i < text.length; i++) {
            const isDigit = text[i] >= '0' && text[i] <= '9';
            const wasDigit = Boolean(slots[i].track);
            if (isDigit !== wasDigit) {
              structuralChange = true;
              break;
            }
          }
        }

        if (structuralChange) {
          rebuild(text);
          return;
        }

        const reduced = getPrefersReducedMotion();
        for (let i = 0; i < text.length; i++) {
          const ch = text[i];
          const meta = slots[i];
          if (!meta.track) {
            if (meta.char !== ch) {
              const el = containerRef.current?.children[i] as HTMLElement | undefined;
              if (el) el.textContent = ch;
              meta.char = ch;
            }
            continue;
          }
          const target = Number(ch);
          const current = meta.currentDigit ?? 0;
          if (target === current) continue;

          const track = meta.track;
          if (meta.wrapTimer != null) {
            window.clearTimeout(meta.wrapTimer);
            meta.wrapTimer = null;
          }

          if (reduced) {
            track.style.transition = 'none';
            track.style.transform = `translate3d(0, ${-((target * 100) / 20)}%, 0)`;
          } else if (target > current) {
            track.style.transition = 'transform 0.25s cubic-bezier(0.25, 1, 0.5, 1)';
            track.style.transform = `translate3d(0, ${-((target * 100) / 20)}%, 0)`;
          } else {
            track.style.transition = 'transform 0.25s cubic-bezier(0.25, 1, 0.5, 1)';
            track.style.transform = `translate3d(0, ${-(((10 + target) * 100) / 20)}%, 0)`;
            meta.wrapTimer = window.setTimeout(() => {
              track.style.transition = 'none';
              track.style.transform = `translate3d(0, ${-((target * 100) / 20)}%, 0)`;
              meta.wrapTimer = null;
            }, 250);
          }

          meta.currentDigit = target;
          meta.char = ch;
        }

        lastTextRef.current = text;
      };

      useImperativeHandle(ref, () => ({ setValue: update }));

      useEffect(() => {
        rebuild(initialValue);
        return () => {
          for (const s of slotsRef.current) {
            if (s.wrapTimer != null) window.clearTimeout(s.wrapTimer);
          }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, []);

      return (
        <div
          ref={containerRef}
          className={`inline-flex items-end whitespace-nowrap ${className}`}
          style={style}
        />
      );
    }
  )
);
RollingOdometer.displayName = 'RollingOdometer';

function getStableSlotClass(ch: string): string {
  if (ch >= '0' && ch <= '9') return 'stable-digit';
  if (ch === '.' || ch === ',' || ch === ':' || ch === "'" || ch === '\u00A0') return 'stable-sep';
  return '';
}

/**
 * Imperatively updates a DOM element with anti-jitter fixed-width digit &
 * separator slots IN-PLACE (zero DOM teardown/recreation when length matches).
 */
export function writeStableDigits(el: HTMLElement | null, text: string) {
  if (!el) return;
  const prev = el.dataset.stableText;
  if (prev === text) return;
  el.dataset.stableText = text;

  const existingCount = el.children.length;
  if (existingCount === text.length && existingCount > 0) {
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const child = el.children[i] as HTMLElement;
      if (child.textContent !== ch) {
        const cls = getStableSlotClass(ch);
        if (child.className !== cls) {
          child.className = cls;
        }
        child.textContent = ch;
      }
    }
    return;
  }

  const frag = document.createDocumentFragment();
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const span = document.createElement('span');
    const cls = getStableSlotClass(ch);
    if (cls) span.className = cls;
    span.textContent = ch;
    frag.appendChild(span);
  }
  el.replaceChildren(frag);
}

/**
 * Declarative anti-jitter numeric component sharing identical slot metrics.
 */
export const StableDigits: React.FC<{
  text: string;
  className?: string;
  style?: React.CSSProperties;
}> = React.memo(({ text, className = '', style }) => {
  return (
    <span className={`stable-num whitespace-nowrap ${className}`} style={style}>
      {Array.from(text).map((ch, idx) => {
        const cls = getStableSlotClass(ch);
        return (
          <span key={idx} className={cls || undefined}>
            {ch}
          </span>
        );
      })}
    </span>
  );
});
StableDigits.displayName = 'StableDigits';

/**
 * Unified surface wrapper ensuring every widget shares identical customization:
 * transparent, solid color + opacity, frosted glass + blur, border, radius,
 * padding, text shadow, and scale.
 */
interface WidgetSurfaceProps {
  surface: WidgetSurfaceConfig;
  globalFont?: WidgetFontFamily;
  customFontMixes?: CustomFontMix[];
  customFonts?: CustomUserFont[];
  allowOverflow?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const WidgetSurface: React.FC<WidgetSurfaceProps> = React.memo(
  ({
    surface,
    globalFont,
    customFontMixes = [],
    customFonts = [],
    allowOverflow = false,
    className = '',
    children,
  }) => {
    const style = useMemo<React.CSSProperties>(() => {
      const isTransparent = surface.mode === 'transparent';
      const isFrosted = surface.mode === 'frosted';
      return {
        borderRadius: `${surface.radius}px`,
        padding: `${surface.padding}px`,
        backgroundColor: isTransparent ? 'transparent' : hexToRgba(surface.color, surface.opacity),
        backdropFilter: isFrosted ? `blur(${surface.blur}px) saturate(125%)` : undefined,
        WebkitBackdropFilter: isFrosted ? `blur(${surface.blur}px) saturate(125%)` : undefined,
        border: surface.borderEnabled
          ? `1px solid ${hexToRgba(surface.borderColor || '#ffffff', surface.borderOpacity)}`
          : '1px solid transparent',
        textShadow: surface.textShadow ? '0 2px 14px rgba(0, 0, 0, 0.55)' : 'none',
        fontSize: `${surface.fontScale}em`,
        fontFamily: resolveFontFamily(surface.fontFamily, globalFont, customFontMixes, customFonts),
        fontWeight: surface.fontWeight,
        contain: allowOverflow ? undefined : 'layout style',
      };
    }, [surface, globalFont, customFontMixes, customFonts, allowOverflow]);

    return (
      <div
        className={`eifokladka-widget-surface w-full h-full flex flex-col items-center justify-center relative ${
          allowOverflow ? 'overflow-visible' : 'overflow-hidden'
        } transition-[background-color,border-color,border-radius] duration-200 ${className}`}
        style={style}
      >
        {children}
      </div>
    );
  }
);
WidgetSurface.displayName = 'WidgetSurface';

/**
 * Shared understated empty state when a personal date is not yet configured.
 */
interface UnconfiguredPromptProps {
  title: string;
  subtitle: string;
  buttonLabel: string;
  accentColor?: string;
  onConfigure: () => void;
}

export const UnconfiguredPrompt: React.FC<UnconfiguredPromptProps> = React.memo(
  ({ title, subtitle, buttonLabel, accentColor = '#F5A9B8', onConfigure }) => {
    return (
      <div className="flex flex-col items-center justify-center text-center gap-1.5 px-2 max-w-full">
        <div className="text-[0.82rem] font-semibold tracking-wide text-white/90 truncate max-w-full">
          {title}
        </div>
        <div className="text-[0.7rem] leading-snug text-white/60 max-w-[240px]">{subtitle}</div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onConfigure();
          }}
          className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[0.7rem] font-medium text-white transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 cursor-pointer whitespace-nowrap shrink-0"
          style={{
            backgroundColor: hexToRgba(accentColor, 20),
            border: `1px solid ${hexToRgba(accentColor, 40)}`,
          }}
        >
          <SlidersHorizontal className="w-3 h-3" />
          {buttonLabel}
        </button>
      </div>
    );
  }
);
UnconfiguredPrompt.displayName = 'UnconfiguredPrompt';
