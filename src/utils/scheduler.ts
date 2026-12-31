/**
 * Unified singleton background clock & animation scheduler shared by all widgets,
 * timed wallpaper rotation, and previews.
 *
 * Guarantees:
 * - Zero duplicate timers per widget across 1-second, 1-minute, and RAF cadences.
 * - Automatic full pause when the browser tab is hidden (`document.hidden === true`)
 *   and instant resynchronization when returning to the tab.
 * - Cached reduced-motion media query (zero per-frame `matchMedia` calls).
 */

export type TickListener = (nowMs: number) => void;

interface RafSub {
  listener: TickListener;
  minIntervalMs: number;
  lastRunMs: number;
}

const rafSubs = new Set<RafSub>();
const secondSubs = new Set<TickListener>();
const minuteSubs = new Set<TickListener>();
const visibilitySubs = new Set<(hidden: boolean) => void>();

let rafId: number | null = null;
let secondTimerId: number | null = null;
let minuteTimerId: number | null = null;
let visibilityBound = false;

// Cached prefers-reduced-motion query
let reducedMotionValue = false;
let reducedMotionBound = false;

export function getPrefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  if (!reducedMotionBound) {
    reducedMotionBound = true;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    reducedMotionValue = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      reducedMotionValue = e.matches;
    };
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
    }
  }
  return reducedMotionValue;
}

export function isDocumentHidden(): boolean {
  return typeof document !== 'undefined' && document.hidden;
}

function bindVisibilityOnce(): void {
  if (visibilityBound || typeof document === 'undefined') return;
  visibilityBound = true;
  document.addEventListener('visibilitychange', handleVisibilityChange);
}

function scheduleRaf(): void {
  if (rafId !== null || rafSubs.size === 0 || isDocumentHidden()) return;
  rafId = window.requestAnimationFrame(runRafLoop);
}

function runRafLoop(perfNow: number): void {
  if (isDocumentHidden() || rafSubs.size === 0) {
    rafId = null;
    return;
  }
  const nowMs = Date.now();
  rafSubs.forEach((sub) => {
    if (sub.minIntervalMs <= 0 || perfNow - sub.lastRunMs >= sub.minIntervalMs) {
      sub.lastRunMs = perfNow;
      sub.listener(nowMs);
    }
  });
  if (rafSubs.size > 0 && !isDocumentHidden()) {
    rafId = window.requestAnimationFrame(runRafLoop);
  } else {
    rafId = null;
  }
}

function scheduleNextSecond(): void {
  if (secondTimerId !== null || secondSubs.size === 0 || isDocumentHidden()) return;
  const nowMs = Date.now();
  const delay = Math.max(20, 1000 - (nowMs % 1000) + 12);
  secondTimerId = window.setTimeout(() => {
    secondTimerId = null;
    if (isDocumentHidden() || secondSubs.size === 0) return;
    const ts = Date.now();
    secondSubs.forEach((fn) => fn(ts));
    scheduleNextSecond();
  }, delay);
}

function scheduleNextMinute(): void {
  if (minuteTimerId !== null || minuteSubs.size === 0 || isDocumentHidden()) return;
  const nowMs = Date.now();
  const delay = Math.max(50, 60_000 - (nowMs % 60_000) + 25);
  minuteTimerId = window.setTimeout(() => {
    minuteTimerId = null;
    if (isDocumentHidden() || minuteSubs.size === 0) return;
    const ts = Date.now();
    minuteSubs.forEach((fn) => fn(ts));
    scheduleNextMinute();
  }, delay);
}

function handleVisibilityChange(): void {
  const hidden = isDocumentHidden();
  if (hidden) {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (secondTimerId !== null) {
      window.clearTimeout(secondTimerId);
      secondTimerId = null;
    }
    if (minuteTimerId !== null) {
      window.clearTimeout(minuteTimerId);
      minuteTimerId = null;
    }
  } else {
    const nowMs = Date.now();
    const perfNow = typeof performance !== 'undefined' ? performance.now() : 0;
    rafSubs.forEach((sub) => {
      sub.lastRunMs = perfNow;
      sub.listener(nowMs);
    });
    secondSubs.forEach((fn) => fn(nowMs));
    minuteSubs.forEach((fn) => fn(nowMs));
    scheduleRaf();
    scheduleNextSecond();
    scheduleNextMinute();
  }
  visibilitySubs.forEach((fn) => fn(hidden));
}

export function subscribeRaf(listener: TickListener, minIntervalMs = 0): () => void {
  bindVisibilityOnce();
  const sub: RafSub = {
    listener,
    minIntervalMs: Math.max(0, minIntervalMs),
    lastRunMs: typeof performance !== 'undefined' ? performance.now() : 0,
  };
  rafSubs.add(sub);
  listener(Date.now());
  scheduleRaf();
  return () => {
    rafSubs.delete(sub);
    if (rafSubs.size === 0 && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
  };
}

export function subscribeSecond(listener: TickListener, immediate = true): () => void {
  bindVisibilityOnce();
  secondSubs.add(listener);
  if (immediate) {
    listener(Date.now());
  }
  scheduleNextSecond();
  return () => {
    secondSubs.delete(listener);
    if (secondSubs.size === 0 && secondTimerId !== null) {
      window.clearTimeout(secondTimerId);
      secondTimerId = null;
    }
  };
}

export function subscribeMinute(listener: TickListener, immediate = false): () => void {
  bindVisibilityOnce();
  minuteSubs.add(listener);
  if (immediate) {
    listener(Date.now());
  }
  scheduleNextMinute();
  return () => {
    minuteSubs.delete(listener);
    if (minuteSubs.size === 0 && minuteTimerId !== null) {
      window.clearTimeout(minuteTimerId);
      minuteTimerId = null;
    }
  };
}

export function subscribeVisibility(listener: (hidden: boolean) => void): () => void {
  bindVisibilityOnce();
  visibilitySubs.add(listener);
  return () => {
    visibilitySubs.delete(listener);
  };
}

/**
 * Visibility-aware custom cadence interval (used by Latidos BPM pulse & TransitionPreview).
 * Completely suspends timer callbacks when the tab is hidden and resyncs on return.
 */
export function subscribePausableInterval(
  intervalMs: number,
  listener: TickListener,
  immediate = true
): () => void {
  bindVisibilityOnce();
  const safeInterval = Math.max(100, intervalMs);
  let timerId: number | null = null;
  let disposed = false;

  const stop = () => {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };

  const start = () => {
    if (disposed || timerId !== null || isDocumentHidden()) return;
    timerId = window.setInterval(() => {
      if (isDocumentHidden()) {
        stop();
        return;
      }
      listener(Date.now());
    }, safeInterval);
  };

  const unsubVis = subscribeVisibility((hidden) => {
    if (hidden) {
      stop();
    } else if (!disposed) {
      listener(Date.now());
      start();
    }
  });

  if (immediate) {
    listener(Date.now());
  }
  start();

  return () => {
    disposed = true;
    stop();
    unsubVis();
  };
}
