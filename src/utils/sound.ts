/**
 * Lightweight Web Audio API chime helper for Pomodoro & Timer alarms.
 * Zero external audio assets, 100% CSP & offline safe in Firefox MV3.
 */
let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

export function playChime(variant: 'pomodoro' | 'alarm' = 'pomodoro'): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notes =
      variant === 'alarm'
        ? [
            { freq: 880, start: 0, dur: 0.16 },
            { freq: 1174.66, start: 0.18, dur: 0.18 },
            { freq: 880, start: 0.42, dur: 0.16 },
            { freq: 1174.66, start: 0.6, dur: 0.28 },
          ]
        : [
            { freq: 523.25, start: 0, dur: 0.22 },
            { freq: 659.25, start: 0.16, dur: 0.24 },
            { freq: 783.99, start: 0.34, dur: 0.38 },
          ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = variant === 'alarm' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.start);

      gain.gain.setValueAtTime(0.0001, now + n.start);
      gain.gain.exponentialRampToValueAtTime(0.18, now + n.start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + n.start + n.dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.02);
    }
  } catch {
    // Audio playback blocked before user gesture — fail silently
  }
}
