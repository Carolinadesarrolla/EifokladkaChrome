import { AmbientSoundId } from '../types/app';

/**
 * Lightweight, 100% offline procedural Web Audio API soundscape synthesizer.
 * Zero external audio files, zero network permissions, and 0% idle CPU because
 * the AudioContext and all procedural timers shut down completely when paused.
 */

export const ALL_AMBIENT_SOUNDS: AmbientSoundId[] = [
  'rain',
  'thunder',
  'birds',
  'kitchen',
  'city',
  'fireplace',
  'ocean',
  'wind',
];

interface SoundLayerHandle {
  gain: GainNode;
  stop: () => void;
}

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffers: Partial<Record<'white' | 'pink' | 'brown', AudioBuffer>> = {};
  private layers = new Map<AmbientSoundId, SoundLayerHandle>();
  private playing = false;
  private masterVolume = 0.65;
  private activeSet = new Set<AmbientSoundId>();
  private volumes: Record<AmbientSoundId, number> = {
    rain: 0.7,
    thunder: 0.45,
    birds: 0.55,
    kitchen: 0.55,
    city: 0.5,
    fireplace: 0.65,
    ocean: 0.65,
    wind: 0.5,
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.masterVolume;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext, kind: 'white' | 'pink' | 'brown'): AudioBuffer {
    const existing = this.noiseBuffers[kind];
    if (existing && existing.sampleRate === ctx.sampleRate) return existing;

    // 4 seconds looped buffer (small memory footprint, seamless enough with filtering)
    const length = ctx.sampleRate * 4;
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      if (kind === 'white') {
        for (let i = 0; i < length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      } else if (kind === 'pink') {
        let b0 = 0;
        let b1 = 0;
        let b2 = 0;
        let b3 = 0;
        let b4 = 0;
        let b5 = 0;
        let b6 = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.045;
          b6 = white * 0.115926;
        }
      } else {
        let lastOut = 0;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          data[i] = (lastOut + 0.02 * white) / 1.02;
          lastOut = data[i];
          data[i] *= 2.8;
        }
      }
    }

    this.noiseBuffers[kind] = buffer;
    return buffer;
  }

  private createLoopedNoise(ctx: AudioContext, kind: 'white' | 'pink' | 'brown'): AudioBufferSourceNode {
    const src = ctx.createBufferSource();
    src.buffer = this.getNoiseBuffer(ctx, kind);
    src.loop = true;
    src.start(0, Math.random() * 2);
    return src;
  }

  private startLayer(id: AmbientSoundId): void {
    if (this.layers.has(id)) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const outGain = ctx.createGain();
    const targetVol = this.volumes[id] ?? 0.6;
    outGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    outGain.gain.exponentialRampToValueAtTime(Math.max(0.001, targetVol), ctx.currentTime + 0.35);
    outGain.connect(this.masterGain);

    const nodes: AudioNode[] = [outGain];
    const sources: AudioScheduledSourceNode[] = [];
    const timers: number[] = [];

    if (id === 'rain') {
      // Steady gentle rain (pink noise bandpassed + crisp light drizzle hiss)
      const bodySrc = this.createLoopedNoise(ctx, 'pink');
      const bodyFilter = ctx.createBiquadFilter();
      bodyFilter.type = 'bandpass';
      bodyFilter.frequency.value = 1150;
      bodyFilter.Q.value = 0.55;
      const bodyGain = ctx.createGain();
      bodyGain.gain.value = 0.85;
      bodySrc.connect(bodyFilter);
      bodyFilter.connect(bodyGain);
      bodyGain.connect(outGain);

      const topSrc = this.createLoopedNoise(ctx, 'white');
      const topFilter = ctx.createBiquadFilter();
      topFilter.type = 'highpass';
      topFilter.frequency.value = 3400;
      const topGain = ctx.createGain();
      topGain.gain.value = 0.075;
      topSrc.connect(topFilter);
      topFilter.connect(topGain);
      topGain.connect(outGain);

      sources.push(bodySrc, topSrc);
      nodes.push(bodyFilter, bodyGain, topFilter, topGain);
    } else if (id === 'thunder') {
      // Distant storm ambiance + randomized deep rolling thunder swells
      const bedSrc = this.createLoopedNoise(ctx, 'brown');
      const bedFilter = ctx.createBiquadFilter();
      bedFilter.type = 'lowpass';
      bedFilter.frequency.value = 220;
      const bedGain = ctx.createGain();
      bedGain.gain.value = 0.38;
      bedSrc.connect(bedFilter);
      bedFilter.connect(bedGain);
      bedGain.connect(outGain);
      sources.push(bedSrc);
      nodes.push(bedFilter, bedGain);

      const triggerRumble = () => {
        if (!this.ctx || !this.playing || !this.layers.has('thunder')) return;
        const now = this.ctx.currentTime;
        const rumble = this.createLoopedNoise(this.ctx, 'brown');
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(160 + Math.random() * 140, now);
        lp.frequency.exponentialRampToValueAtTime(55, now + 3.4);
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.001, now);
        env.gain.linearRampToValueAtTime(0.9 + Math.random() * 0.4, now + 0.35);
        env.gain.exponentialRampToValueAtTime(0.001, now + 3.6 + Math.random() * 1.4);
        rumble.connect(lp);
        lp.connect(env);
        env.connect(outGain);
        rumble.stop(now + 5.2);
      };

      const scheduleNext = () => {
        const waitMs = 4500 + Math.random() * 8500;
        const t = window.setTimeout(() => {
          triggerRumble();
          scheduleNext();
        }, waitMs);
        timers.push(t);
      };
      timers.push(window.setTimeout(triggerRumble, 700));
      scheduleNext();
    } else if (id === 'birds') {
      // Soft meadow air bed + organic multi-note harmonic bird chirps
      const airSrc = this.createLoopedNoise(ctx, 'pink');
      const airFilter = ctx.createBiquadFilter();
      airFilter.type = 'bandpass';
      airFilter.frequency.value = 900;
      airFilter.Q.value = 0.8;
      const airGain = ctx.createGain();
      airGain.gain.value = 0.08;
      airSrc.connect(airFilter);
      airFilter.connect(airGain);
      airGain.connect(outGain);
      sources.push(airSrc);
      nodes.push(airFilter, airGain);

      const triggerChirp = () => {
        if (!this.ctx || !this.playing || !this.layers.has('birds')) return;
        const now = this.ctx.currentTime;
        const notes = 2 + Math.floor(Math.random() * 3);
        const baseFreq = 2400 + Math.random() * 1800;
        for (let n = 0; n < notes; n++) {
          const start = now + n * (0.09 + Math.random() * 0.06);
          const dur = 0.075 + Math.random() * 0.06;
          const osc = this.ctx.createOscillator();
          osc.type = 'sine';
          const f1 = baseFreq * (0.9 + Math.random() * 0.25);
          const f2 = f1 * (Math.random() > 0.4 ? 1.24 : 0.82);
          osc.frequency.setValueAtTime(f1, start);
          osc.frequency.exponentialRampToValueAtTime(f2, start + dur);
          const env = this.ctx.createGain();
          env.gain.setValueAtTime(0.0001, start);
          env.gain.linearRampToValueAtTime(0.11 + Math.random() * 0.06, start + dur * 0.3);
          env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
          osc.connect(env);
          env.connect(outGain);
          osc.start(start);
          osc.stop(start + dur + 0.02);
        }
      };

      const scheduleNext = () => {
        const waitMs = 900 + Math.random() * 2400;
        const t = window.setTimeout(() => {
          triggerChirp();
          scheduleNext();
        }, waitMs);
        timers.push(t);
      };
      timers.push(window.setTimeout(triggerChirp, 300));
      scheduleNext();
    } else if (id === 'kitchen') {
      // Cozy kitchen/café: warm gentle simmering sizzle + soft kettle/ceramic clinks
      const simmerSrc = this.createLoopedNoise(ctx, 'pink');
      const simmerFilter = ctx.createBiquadFilter();
      simmerFilter.type = 'bandpass';
      simmerFilter.frequency.value = 2100;
      simmerFilter.Q.value = 0.9;
      const simmerGain = ctx.createGain();
      simmerGain.gain.value = 0.35;
      simmerSrc.connect(simmerFilter);
      simmerFilter.connect(simmerGain);
      simmerGain.connect(outGain);

      const hoodSrc = this.createLoopedNoise(ctx, 'brown');
      const hoodFilter = ctx.createBiquadFilter();
      hoodFilter.type = 'lowpass';
      hoodFilter.frequency.value = 340;
      const hoodGain = ctx.createGain();
      hoodGain.gain.value = 0.28;
      hoodSrc.connect(hoodFilter);
      hoodFilter.connect(hoodGain);
      hoodGain.connect(outGain);

      sources.push(simmerSrc, hoodSrc);
      nodes.push(simmerFilter, simmerGain, hoodFilter, hoodGain);

      const triggerClink = () => {
        if (!this.ctx || !this.playing || !this.layers.has('kitchen')) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        osc.type = 'triangle';
        const freq = 1800 + Math.random() * 2200;
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.94, now + 0.12);
        const env = this.ctx.createGain();
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.065, now + 0.005);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
        osc.connect(env);
        env.connect(outGain);
        osc.start(now);
        osc.stop(now + 0.16);
      };

      const scheduleNext = () => {
        const waitMs = 1600 + Math.random() * 3800;
        const t = window.setTimeout(() => {
          triggerClink();
          scheduleNext();
        }, waitMs);
        timers.push(t);
      };
      scheduleNext();
    } else if (id === 'city') {
      // Distant urban hum: warm low-mid traffic swell modulated slowly
      const humSrc = this.createLoopedNoise(ctx, 'brown');
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 420;
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.09;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 140;
      lfo.connect(lfoGain);
      lfoGain.connect(lp.frequency);
      lfo.start();

      const humGain = ctx.createGain();
      humGain.gain.value = 0.65;
      humSrc.connect(lp);
      lp.connect(humGain);
      humGain.connect(outGain);

      const airSrc = this.createLoopedNoise(ctx, 'pink');
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 950;
      bp.Q.value = 0.7;
      const airGain = ctx.createGain();
      airGain.gain.value = 0.16;
      airSrc.connect(bp);
      bp.connect(airGain);
      airGain.connect(outGain);

      sources.push(humSrc, airSrc, lfo);
      nodes.push(lp, lfoGain, humGain, bp, airGain);
    } else if (id === 'fireplace') {
      // Warm roaring low ember bed + random crisp wood crackles/pops
      const emberSrc = this.createLoopedNoise(ctx, 'brown');
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 290;
      const emberGain = ctx.createGain();
      emberGain.gain.value = 0.72;
      emberSrc.connect(lp);
      lp.connect(emberGain);
      emberGain.connect(outGain);
      sources.push(emberSrc);
      nodes.push(lp, emberGain);

      const triggerCrackle = () => {
        if (!this.ctx || !this.playing || !this.layers.has('fireplace')) return;
        const now = this.ctx.currentTime;
        const pop = this.createLoopedNoise(this.ctx, 'white');
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'bandpass';
        hp.frequency.value = 2600 + Math.random() * 3200;
        hp.Q.value = 1.8;
        const env = this.ctx.createGain();
        const peak = 0.12 + Math.random() * 0.18;
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(peak, now + 0.004);
        env.gain.exponentialRampToValueAtTime(0.0001, now + 0.025 + Math.random() * 0.04);
        pop.connect(hp);
        hp.connect(env);
        env.connect(outGain);
        pop.stop(now + 0.08);
      };

      const scheduleNext = () => {
        const waitMs = 140 + Math.random() * 650;
        const t = window.setTimeout(() => {
          triggerCrackle();
          scheduleNext();
        }, waitMs);
        timers.push(t);
      };
      scheduleNext();
    } else if (id === 'ocean') {
      // Rhythmic rolling ocean surf (slow LFO modulating pink noise filter + amplitude)
      const surfSrc = this.createLoopedNoise(ctx, 'pink');
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 520;
      const waveGain = ctx.createGain();
      waveGain.gain.value = 0.55;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.13; // ~7.7s wave cycle
      const freqMod = ctx.createGain();
      freqMod.gain.value = 340;
      const ampMod = ctx.createGain();
      ampMod.gain.value = 0.28;
      lfo.connect(freqMod);
      lfo.connect(ampMod);
      freqMod.connect(filter.frequency);
      ampMod.connect(waveGain.gain);
      lfo.start();

      surfSrc.connect(filter);
      filter.connect(waveGain);
      waveGain.connect(outGain);
      sources.push(surfSrc, lfo);
      nodes.push(filter, waveGain, freqMod, ampMod);
    } else if (id === 'wind') {
      // Soft sweeping forest wind (bandpass pink noise with gentle sweeping pitch LFO)
      const windSrc = this.createLoopedNoise(ctx, 'pink');
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 460;
      bp.Q.value = 2.4;

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.11;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 230;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);
      lfo.start();

      const wGain = ctx.createGain();
      wGain.gain.value = 0.65;
      windSrc.connect(bp);
      bp.connect(wGain);
      wGain.connect(outGain);
      sources.push(windSrc, lfo);
      nodes.push(bp, lfoGain, wGain);
    }

    this.layers.set(id, {
      gain: outGain,
      stop: () => {
        timers.forEach((t) => window.clearTimeout(t));
        sources.forEach((s) => {
          try {
            s.stop();
            s.disconnect();
          } catch {
            // already stopped
          }
        });
        nodes.forEach((n) => {
          try {
            n.disconnect();
          } catch {
            // already disconnected
          }
        });
      },
    });
  }

  private stopLayer(id: AmbientSoundId): void {
    const handle = this.layers.get(id);
    if (!handle) return;
    this.layers.delete(id);
    handle.stop();
  }

  public sync(
    playing: boolean,
    masterVolumePct: number,
    activeSounds: AmbientSoundId[],
    volumesPct: Partial<Record<AmbientSoundId, number>>
  ): void {
    this.playing = playing;
    this.masterVolume = Math.max(0, Math.min(1, masterVolumePct / 100));
    this.activeSet = new Set(activeSounds);

    for (const id of ALL_AMBIENT_SOUNDS) {
      const v = volumesPct[id];
      if (typeof v === 'number') {
        this.volumes[id] = Math.max(0, Math.min(1, v / 100));
      }
    }

    if (!this.playing || this.activeSet.size === 0) {
      this.stopAll();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    this.masterGain.gain.setTargetAtTime(this.masterVolume, ctx.currentTime, 0.08);

    // Stop deactivated layers
    for (const id of Array.from(this.layers.keys())) {
      if (!this.activeSet.has(id)) {
        this.stopLayer(id);
      }
    }

    // Start newly active layers and update active gains
    for (const id of this.activeSet) {
      if (!this.layers.has(id)) {
        this.startLayer(id);
      } else {
        const handle = this.layers.get(id);
        if (handle) {
          handle.gain.gain.setTargetAtTime(this.volumes[id] ?? 0.6, ctx.currentTime, 0.08);
        }
      }
    }
  }

  public stopAll(): void {
    for (const id of Array.from(this.layers.keys())) {
      this.stopLayer(id);
    }
    if (this.ctx && this.ctx.state === 'running') {
      this.ctx.suspend().catch(() => {});
    }
  }
}

export const ambientAudioEngine = new AmbientAudioEngine();
