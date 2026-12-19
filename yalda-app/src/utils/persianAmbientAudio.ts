/**
 * Procedural Persian ambient music engine using Web Audio API.
 * Features 4 genuinely distinct composed Yalda tracks with separate tempos,
 * meters, timbres, atmospheres, and percussion — isolated per-track audio buses
 * so switching tracks or instrument modes transitions cleanly without bleed:
 *
 *  1. homayoun — «شبِ همایون»: slow free-meter Avaz, Santur + Ney call-and-response.
 *  2. esfahan  — «خلوتِ اصفهان»: gentle 6/8 Tasnif lullaby with harmonic pad, Riz shimmer & night rain.
 *  3. dashti   — «آوای دشتی»: deep midnight solo Ney with tahrir bends, Setar bass & cozy hearth/wind.
 *  4. mahour   — «مهتابِ ماهور»: bright 4/4 Chaharmezrab with rhythmic Tombak/Daf & sparkling Santur runs.
 */

export type AmbientInstrumentMode = 'duet' | 'santur' | 'ney';
export type AmbientTrackId = 'homayoun' | 'esfahan' | 'dashti' | 'mahour';

export interface AmbientTrackDef {
  id: AmbientTrackId;
  title: string;
  subtitle: string;
  styleTag: string;
  scale: number[];
  droneFreqs: [number, number];
  defaultMode: AmbientInstrumentMode;
  bpm: number;
  rainLevel: number; // 0..1 gentle night rain bed
  hasTombak: boolean;
  hasHearth: boolean;
}

export const AMBIENT_TRACKS: AmbientTrackDef[] = [
  {
    id: 'homayoun',
    title: 'شبِ همایون',
    subtitle: 'آواز آرام و شاعرانهٔ سنتور و نی',
    styleTag: 'آواز سنتی',
    // D Homayoun (D, Eb-, F#, G, A, Bb, C, D, Eb-, F#)
    scale: [293.66, 319.5, 369.99, 392.0, 440.0, 466.16, 523.25, 587.33, 639.0, 739.99],
    droneFreqs: [146.83, 220.0],
    defaultMode: 'duet',
    bpm: 64,
    rainLevel: 0,
    hasTombak: false,
    hasHearth: false,
  },
  {
    id: 'esfahan',
    title: 'خلوتِ اصفهان',
    subtitle: 'تصنیف ۶/۸ با ریزِ سنتور و باران شب',
    styleTag: 'باران و تصنیف',
    // G Esfahan (G, A, Bb, C, D, Eb+, F#, G, A, Bb)
    scale: [392.0, 440.0, 466.16, 523.25, 587.33, 639.0, 739.99, 783.99, 880.0, 932.33],
    droneFreqs: [196.0, 293.66],
    defaultMode: 'duet',
    bpm: 88,
    rainLevel: 0.65,
    hasTombak: false,
    hasHearth: false,
  },
  {
    id: 'dashti',
    title: 'آوای دشتی',
    subtitle: 'دمِ سوزناکِ نی، بمِ سه‌تار و نسیم شب',
    styleTag: 'شب‌نوازی آرام',
    // E Dashti (E, F koron, G, A, B, C, D, E, F koron)
    scale: [329.63, 358.2, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25, 716.4],
    droneFreqs: [164.81, 246.94],
    defaultMode: 'ney',
    bpm: 52,
    rainLevel: 0.12,
    hasTombak: false,
    hasHearth: true,
  },
  {
    id: 'mahour',
    title: 'مهتابِ ماهور',
    subtitle: 'چهارمضراب شاد و ریتمیک با سنتور و تمبک',
    styleTag: 'چهارمضراب و تمبک',
    // C Mahour (C, D, E, F, G, A, B, C, D, E)
    scale: [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25, 587.33, 659.25],
    droneFreqs: [130.81, 196.0],
    defaultMode: 'santur',
    bpm: 112,
    rainLevel: 0,
    hasTombak: true,
    hasHearth: false,
  },
];

interface AmbientState {
  isPlaying: boolean;
  trackId: AmbientTrackId;
  mode: AmbientInstrumentMode;
  volume: number; // 0..1
  ducked: boolean;
}

class PersianAmbientEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private duckGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  // Per-session bus so switching track or mode immediately silences old scheduled oscillators
  private activeBus: GainNode | null = null;
  private activeDry: GainNode | null = null;
  private activeWet: GainNode | null = null;
  private activeNodes: AudioScheduledSourceNode[] = [];
  private activeTimers: number[] = [];
  private generation = 0;

  private state: AmbientState = {
    isPlaying: false,
    trackId: 'homayoun',
    mode: 'duet',
    volume: 0.5,
    ducked: false,
  };
  private listeners = new Set<(state: AmbientState) => void>();

  private getCurrentTrack(): AmbientTrackDef {
    return AMBIENT_TRACKS.find((t) => t.id === this.state.trackId) || AMBIENT_TRACKS[0];
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);
      this.masterGain = master;

      const duck = ctx.createGain();
      duck.gain.value = 1;
      duck.connect(master);
      this.duckGain = duck;

      const reverb = ctx.createConvolver();
      reverb.buffer = this.createImpulseResponse(ctx, 3.6, 2.5);
      reverb.connect(duck);
      this.reverbNode = reverb;

      const sampleRate = ctx.sampleRate;
      const length = sampleRate * 4;
      const buf = ctx.createBuffer(1, length, sampleRate);
      const data = buf.getChannelData(0);
      // Slight pink/brown warmth instead of harsh white hiss
      let b0 = 0;
      let b1 = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99 * b0 + white * 0.06;
        b1 = 0.94 * b1 + white * 0.12;
        data[i] = Math.max(-1, Math.min(1, (b0 + b1 + white * 0.25) * 0.72));
      }
      this.noiseBuffer = buf;
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private createImpulseResponse(
    ctx: AudioContext,
    duration: number,
    decay: number
  ): AudioBuffer {
    const rate = ctx.sampleRate;
    const length = Math.floor(rate * duration);
    const impulse = ctx.createBuffer(2, length, rate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let last = 0;
      for (let i = 0; i < length; i++) {
        const env = Math.pow(1 - i / length, decay);
        const white = Math.random() * 2 - 1;
        last = last * 0.72 + white * 0.28;
        data[i] = last * env * 0.48;
      }
    }
    return impulse;
  }

  private createSessionBus(ctx: AudioContext): void {
    this.retireActiveBus(ctx, 0.22);
    if (!this.duckGain) return;

    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, ctx.currentTime);
    bus.gain.linearRampToValueAtTime(1, ctx.currentTime + 0.14);
    bus.connect(this.duckGain);

    const dry = ctx.createGain();
    dry.gain.value = 0.68;
    dry.connect(bus);

    const wet = ctx.createGain();
    wet.gain.value = 0.44;
    if (this.reverbNode) {
      // Connect wet send cleanly through the per-session bus by giving each session a gentle delay/echo tail too
      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = this.state.trackId === 'mahour' ? 0.26 : 0.38;
      const fb = ctx.createGain();
      fb.gain.value = this.state.trackId === 'dashti' ? 0.38 : 0.24;
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 1800;

      wet.connect(delay);
      delay.connect(lp);
      lp.connect(fb);
      fb.connect(delay);
      lp.connect(bus);
      wet.connect(this.reverbNode);
    } else {
      wet.connect(bus);
    }

    this.activeBus = bus;
    this.activeDry = dry;
    this.activeWet = wet;
  }

  private retireActiveBus(ctx: AudioContext | null, fadeSec = 0.2): void {
    this.activeTimers.forEach((id) => window.clearTimeout(id));
    this.activeTimers = [];

    const bus = this.activeBus;
    const wet = this.activeWet;
    const nodes = this.activeNodes;
    this.activeBus = null;
    this.activeDry = null;
    this.activeWet = null;
    this.activeNodes = [];

    if (ctx && bus) {
      const now = ctx.currentTime;
      try {
        bus.gain.cancelScheduledValues(now);
        bus.gain.setValueAtTime(Math.max(0.0001, bus.gain.value), now);
        bus.gain.linearRampToValueAtTime(0.0001, now + fadeSec);
        if (wet) {
          wet.gain.cancelScheduledValues(now);
          wet.gain.setValueAtTime(Math.max(0.0001, wet.gain.value), now);
          wet.gain.linearRampToValueAtTime(0.0001, now + Math.min(0.12, fadeSec));
        }
      } catch {
        // ignore
      }
      window.setTimeout(() => {
        nodes.forEach((n) => {
          try {
            n.stop();
          } catch {
            // already stopped
          }
        });
        try {
          wet?.disconnect();
          bus.disconnect();
        } catch {
          // ignore
        }
      }, Math.round((fadeSec + 0.08) * 1000));
    } else {
      nodes.forEach((n) => {
        try {
          n.stop();
        } catch {
          // ignore
        }
      });
    }
  }

  private connectVoice(node: AudioNode): void {
    if (this.activeDry) node.connect(this.activeDry);
    if (this.activeWet) node.connect(this.activeWet);
  }

  private trackSource(node: AudioScheduledSourceNode): void {
    this.activeNodes.push(node);
    // Prune unbounded arrays periodically
    if (this.activeNodes.length > 180) {
      this.activeNodes = this.activeNodes.slice(-100);
    }
  }

  private later(gen: number, ms: number, fn: () => void): void {
    const id = window.setTimeout(() => {
      if (this.generation !== gen || !this.state.isPlaying) return;
      fn();
    }, ms);
    this.activeTimers.push(id);
  }

  private startDrone(ctx: AudioContext, freqs: [number, number], level = 0.045): void {
    if (!this.activeBus) return;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(level, ctx.currentTime + 1.0);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 320;
    filter.Q.value = 1.4;

    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      osc.detune.value = idx === 0 ? -3.5 : 3.5;

      const og = ctx.createGain();
      og.gain.value = idx === 0 ? 1 : 0.55;
      osc.connect(og);
      og.connect(filter);
      osc.start();
      this.trackSource(osc);
    });

    filter.connect(gain);
    gain.connect(this.activeBus);
  }

  private startRainBed(ctx: AudioContext, level: number): void {
    if (!this.noiseBuffer || !this.activeBus || level <= 0) return;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1150;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 310;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(level * 0.14, ctx.currentTime + 0.9);

    src.connect(lp);
    lp.connect(hp);
    hp.connect(gain);
    gain.connect(this.activeBus);
    src.start();
    this.trackSource(src);
  }

  private startHearthBed(ctx: AudioContext, gen: number): void {
    if (!this.noiseBuffer || !this.activeBus) return;
    // Soft night wind bed
    const wind = ctx.createBufferSource();
    wind.buffer = this.noiseBuffer;
    wind.loop = true;
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 280;
    bp.Q.value = 1.6;
    const wg = ctx.createGain();
    wg.gain.value = 0.04;
    wind.connect(bp);
    bp.connect(wg);
    wg.connect(this.activeBus);
    wind.start();
    this.trackSource(wind);

    // Subtle korsi/hearth ember crackle loop
    const crackle = () => {
      if (!this.activeBus || !this.noiseBuffer) return;
      const now = ctx.currentTime;
      const pop = ctx.createBufferSource();
      pop.buffer = this.noiseBuffer;
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.value = 900 + Math.random() * 1400;
      hp.Q.value = 3.5;
      const pg = ctx.createGain();
      pg.gain.setValueAtTime(0.0001, now);
      pg.gain.linearRampToValueAtTime(0.025 + Math.random() * 0.03, now + 0.004);
      pg.gain.exponentialRampToValueAtTime(0.0001, now + 0.03 + Math.random() * 0.04);
      pop.connect(hp);
      hp.connect(pg);
      pg.connect(this.activeBus);
      pop.start(now, Math.random() * 2, 0.08);
      this.later(gen, 450 + Math.random() * 1600, crackle);
    };
    this.later(gen, 400, crackle);
  }

  /** Crisp hammered-string Santur note with metallic overtones & mezrab click */
  public playSanturNote(
    freq: number,
    velocity = 0.16,
    delaySec = 0,
    decaySec = 2.0,
    pan = 0
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.activeBus) return;
    const start = ctx.currentTime + delaySec;

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, start);
    noteGain.gain.linearRampToValueAtTime(velocity, start + 0.005);
    noteGain.gain.exponentialRampToValueAtTime(velocity * 0.42, start + 0.18);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, start + decaySec);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(5800, freq * 8), start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(700, freq * 1.9), start + decaySec * 0.8);

    const partials: Array<{ ratio: number; detune: number; amp: number; type: OscillatorType }> = [
      { ratio: 1, detune: -5, amp: 0.5, type: 'triangle' },
      { ratio: 1, detune: 5, amp: 0.45, type: 'sine' },
      { ratio: 2, detune: 2.5, amp: 0.24, type: 'sine' },
      { ratio: 3, detune: -2, amp: 0.1, type: 'sine' },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      osc.type = p.type;
      osc.frequency.setValueAtTime(freq * p.ratio, start);
      osc.detune.setValueAtTime(p.detune, start);
      const pg = ctx.createGain();
      pg.gain.value = p.amp;
      osc.connect(pg);
      pg.connect(filter);
      osc.start(start);
      osc.stop(start + decaySec + 0.15);
      this.trackSource(osc);
    });

    if (this.noiseBuffer) {
      const click = ctx.createBufferSource();
      click.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(Math.min(4800, freq * 4.2), start);
      bp.Q.value = 3.6;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(velocity * 0.55, start);
      cg.gain.exponentialRampToValueAtTime(0.0001, start + 0.022);
      click.connect(bp);
      bp.connect(cg);
      cg.connect(filter);
      click.start(start, Math.random() * 2, 0.04);
      this.trackSource(click);
    }

    filter.connect(noteGain);
    if (typeof ctx.createStereoPanner === 'function') {
      const panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(pan, start);
      noteGain.connect(panner);
      this.connectVoice(panner);
    } else {
      this.connectVoice(noteGain);
    }
  }

  /** Fast shimmering Santur tremolo (Riz) characteristic of Esfahan/Homayoun */
  private playSanturRiz(freq: number, hits = 5, spacing = 0.085, velocity = 0.11): void {
    for (let i = 0; i < hits; i++) {
      const amp = velocity * (0.7 + 0.35 * Math.sin((i / hits) * Math.PI));
      this.playSanturNote(freq, amp, i * spacing, 1.35, -0.15 + (i % 2) * 0.3);
    }
  }

  /** Warm woody plucked Setar/Tar bass note for Dashti */
  private playSetarPluck(freq: number, velocity = 0.19, delaySec = 0): void {
    const ctx = this.ctx;
    if (!ctx || !this.activeBus) return;
    const start = ctx.currentTime + delaySec;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.996, start + 1.8);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(freq * 5.2, start);
    filter.frequency.exponentialRampToValueAtTime(freq * 1.15, start + 1.2);
    filter.Q.value = 2.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(velocity, start + 0.009);
    gain.gain.exponentialRampToValueAtTime(velocity * 0.32, start + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 2.8);

    osc.connect(filter);
    filter.connect(gain);
    this.connectVoice(gain);
    osc.start(start);
    osc.stop(start + 2.9);
    this.trackSource(osc);
  }

  /** Breathy Persian Ney reed flute with expressive pitch bend & tahrir vibrato */
  public playNeyNote(
    freq: number,
    durationSec = 2.4,
    velocity = 0.16,
    delaySec = 0,
    expressiveBend = false
  ): void {
    const ctx = this.ctx;
    if (!ctx || !this.activeBus) return;
    const start = ctx.currentTime + delaySec;
    const end = start + durationSec;

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, start);
    noteGain.gain.linearRampToValueAtTime(velocity, start + Math.min(0.45, durationSec * 0.25));
    noteGain.gain.setValueAtTime(velocity * 0.85, start + durationSec * 0.68);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, end + 0.3);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    const startRatio = expressiveBend ? 0.94 : 0.985;
    osc.frequency.setValueAtTime(freq * startRatio, start);
    osc.frequency.exponentialRampToValueAtTime(freq, start + (expressiveBend ? 0.34 : 0.18));

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, start);
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.11;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = expressiveBend ? 5.9 : 5.0;
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0, start);
    lfoGain.gain.linearRampToValueAtTime(
      freq * (expressiveBend ? 0.019 : 0.011),
      start + Math.min(0.7, durationSec * 0.4)
    );
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfoGain.connect(osc2.frequency);

    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    toneFilter.frequency.setValueAtTime(Math.min(2600, freq * 4.2), start);

    osc.connect(toneFilter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(toneFilter);
    toneFilter.connect(noteGain);

    if (this.noiseBuffer) {
      const breath = ctx.createBufferSource();
      breath.buffer = this.noiseBuffer;
      breath.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freq * 2.0, start);
      bp.Q.value = 4.2;
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.0001, start);
      bg.gain.linearRampToValueAtTime(velocity * 0.36, start + 0.3);
      bg.gain.exponentialRampToValueAtTime(0.0001, end + 0.18);
      breath.connect(bp);
      bp.connect(bg);
      bg.connect(noteGain);
      breath.start(start);
      breath.stop(end + 0.38);
      this.trackSource(breath);
    }

    this.connectVoice(noteGain);
    osc.start(start);
    osc2.start(start);
    lfo.start(start);
    osc.stop(end + 0.38);
    osc2.stop(end + 0.38);
    lfo.stop(end + 0.38);
    this.trackSource(osc);
    this.trackSource(osc2);
    this.trackSource(lfo);
  }

  /** Synthesized Tombak / Daf drum hit for Mahour Chaharmezrab */
  private playTombak(kind: 'tom' | 'bak', delaySec = 0, velocity = 0.22): void {
    const ctx = this.ctx;
    if (!ctx || !this.activeBus) return;
    const start = ctx.currentTime + delaySec;

    if (kind === 'tom') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(148, start);
      osc.frequency.exponentialRampToValueAtTime(64, start + 0.18);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(velocity, start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.34);
      osc.connect(gain);
      gain.connect(this.activeBus);
      osc.start(start);
      osc.stop(start + 0.38);
      this.trackSource(osc);
    } else if (this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(760, start);
      bp.Q.value = 2.4;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(velocity * 0.65, start + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.09);
      src.connect(bp);
      bp.connect(gain);
      gain.connect(this.activeBus);
      src.start(start, Math.random() * 2, 0.12);
      this.trackSource(src);
    }
  }

  /** Warm bowed harmonic pad chord for Esfahan 6/8 Tasnif */
  private playPadChord(freqs: number[], durSec: number, velocity = 0.032): void {
    const ctx = this.ctx;
    if (!ctx || !this.activeBus) return;
    const start = ctx.currentTime;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 620;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(velocity, start + 0.85);
    gain.gain.setValueAtTime(velocity * 0.9, start + Math.max(0.9, durSec - 0.8));
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durSec + 0.3);

    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = f;
      osc.connect(filter);
      osc.start(start);
      osc.stop(start + durSec + 0.4);
      this.trackSource(osc);
    });
    filter.connect(gain);
    gain.connect(this.activeBus);
  }

  // ---------------------------------------------------------------------------
  // 4 GENUINELY DISTINCT TRACK ARRANGERS
  // ---------------------------------------------------------------------------

  /** TRACK 1: «شبِ همایون» — Classic slow free-meter Avaz (D Homayoun) */
  private runHomayoun(ctx: AudioContext, gen: number, track: AmbientTrackDef): void {
    const s = track.scale;
    const mode = this.state.mode;
    this.startDrone(ctx, track.droneFreqs, 0.055);

    const motifs: Array<{ santur: number[]; ney: number[] }> = [
      { santur: [0, 2, 3, 4, 3, 2], ney: [4, 5, 4, 3, 2, 0] },
      { santur: [7, 6, 4, 3, 2, 0], ney: [2, 3, 4, 3, 1, 0] },
      { santur: [3, 4, 5, 7, 5, 4], ney: [7, 6, 5, 4, 3, 2] },
    ];
    let bar = 0;

    const playBar = () => {
      const m = motifs[bar % motifs.length];
      bar += 1;

      if (mode !== 'ney') {
        m.santur.forEach((deg, i) => {
          const offset = i * 0.62;
          this.playSanturNote(s[deg], mode === 'santur' ? 0.2 : 0.145, offset, 2.5, -0.3 + i * 0.1);
          if (i === 3 && mode === 'santur') {
            this.playSanturRiz(s[deg], 4, 0.09, 0.095);
          }
        });
      }

      if (mode !== 'santur') {
        const neyDelay = mode === 'duet' ? 3.8 : 0.15;
        let t = neyDelay;
        m.ney.forEach((deg, i) => {
          const dur = i === m.ney.length - 1 ? 2.8 : i === 2 ? 2.0 : 1.25;
          this.playNeyNote(s[deg], dur, mode === 'ney' ? 0.21 : 0.15, t, i === 2);
          t += dur * 0.78;
        });
      }

      const nextMs = mode === 'santur' ? 5400 : mode === 'ney' ? 8800 : 10800;
      this.later(gen, nextMs, playBar);
    };

    playBar();
  }

  /** TRACK 2: «خلوتِ اصفهان» — Swaying 6/8 Tasnif lullaby + harmonic pads + rain */
  private runEsfahan(ctx: AudioContext, gen: number, track: AmbientTrackDef): void {
    const s = track.scale;
    const mode = this.state.mode;
    this.startRainBed(ctx, track.rainLevel);

    // 4-bar chord cycle in G Esfahan (Gm - Cm - D - Gm)
    const chords = [
      [196.0, 233.08, 293.66], // Gm
      [130.81, 196.0, 233.08], // Cm7-ish
      [146.83, 185.0, 220.0], // D
      [196.0, 233.08, 293.66], // Gm
    ];
    const arpPatterns = [
      [0, 2, 4, 2, 4, 7],
      [3, 5, 3, 2, 3, 4],
      [4, 6, 4, 2, 4, 1],
      [0, 2, 4, 7, 4, 2],
    ];
    const neyLines = [
      [4, 4, 3, 2],
      [5, 4, 3],
      [6, 4, 2, 1],
      [2, 1, 0],
    ];

    const stepSec = 0.34; // graceful 6/8 rocking pulse
    let bar = 0;

    const playBar = () => {
      const idx = bar % chords.length;
      const barDur = stepSec * 6;
      this.playPadChord(chords[idx], barDur + 0.5, mode === 'duet' ? 0.032 : 0.024);

      if (mode !== 'ney') {
        const pat = arpPatterns[idx];
        pat.forEach((deg, i) => {
          const vel = i === 0 || i === 3 ? 0.165 : 0.105;
          this.playSanturNote(
            s[deg % s.length],
            mode === 'santur' ? vel * 1.18 : vel,
            i * stepSec,
            1.7,
            (i % 2 === 0 ? -0.32 : 0.32)
          );
        });
        if (idx === 3) {
          this.playSanturRiz(s[4], 5, 0.075, 0.085);
        }
      }

      if (mode !== 'santur') {
        const line = neyLines[idx];
        let t = 0.1;
        line.forEach((deg, i) => {
          const dur = (barDur / line.length) * 1.15;
          this.playNeyNote(s[deg % s.length], dur, mode === 'ney' ? 0.2 : 0.13, t, i === 0);
          t += barDur / line.length;
        });
      }

      bar += 1;
      this.later(gen, Math.round(barDur * 1000), playBar);
    };

    playBar();
  }

  /** TRACK 3: «آوای دشتی» — Midnight lonely Ney lament + Setar bass + korsi hearth/wind */
  private runDashti(ctx: AudioContext, gen: number, track: AmbientTrackDef): void {
    const s = track.scale;
    const mode = this.state.mode;
    this.startDrone(ctx, track.droneFreqs, 0.048);
    this.startRainBed(ctx, track.rainLevel);
    this.startHearthBed(ctx, gen);

    const neyPhrases = [
      [3, 4, 3, 2, 1, 0],
      [4, 5, 4, 3, 2, 1],
      [7, 6, 4, 3, 2, 0],
    ];
    const bassNotes = [0, 3, 2, 0];
    let bar = 0;

    const playPhrase = () => {
      const phrase = neyPhrases[bar % neyPhrases.length];
      bar += 1;

      if (mode !== 'ney') {
        // Low woody Setar/Santur answer
        bassNotes.forEach((deg, i) => {
          if (mode === 'santur') {
            this.playSanturNote(s[deg] * 0.5, 0.22, i * 1.05, 3.0, -0.2);
            this.playSanturNote(s[(deg + 2) % s.length], 0.13, i * 1.05 + 0.52, 2.0, 0.22);
          } else {
            this.playSetarPluck(s[deg] * 0.5, 0.17, i * 1.65);
          }
        });
      }

      if (mode !== 'santur') {
        let t = 0.2;
        phrase.forEach((deg, i) => {
          const isClimax = i === 1 || i === phrase.length - 1;
          const dur = isClimax ? 2.9 : 1.55;
          this.playNeyNote(
            s[deg % s.length],
            dur,
            mode === 'ney' ? 0.22 : 0.17,
            t,
            true
          );
          t += dur * 0.78;
        });
      }

      this.later(gen, mode === 'santur' ? 5200 : 10200, playPhrase);
    };

    playPhrase();
  }

  /** TRACK 4: «مهتابِ ماهور» — Bright 4/4 Chaharmezrab with Tombak rhythm & cascading Santur */
  private runMahour(ctx: AudioContext, gen: number, track: AmbientTrackDef): void {
    const s = track.scale;
    const mode = this.state.mode;
    this.startDrone(ctx, track.droneFreqs, 0.042);

    const eighth = 0.225; // lively ~133 BPM eighth-note sparkle
    const patterns = [
      [0, 4, 2, 4, 5, 4, 3, 4],
      [7, 4, 6, 4, 5, 4, 2, 4],
      [0, 2, 4, 7, 5, 3, 2, 1],
      [4, 2, 0, 2, 4, 5, 4, 0],
    ];
    const neyHooks = [
      [4, 5, 7, 4],
      [5, 4, 3, 2],
    ];
    let bar = 0;

    const playBar = () => {
      const pat = patterns[bar % patterns.length];
      const barDur = eighth * 8;

      // Traditional Tombak groove (Tom - Bak - rest - Tom - Bak - Bak - rest - Bak)
      if (mode !== 'ney') {
        this.playTombak('tom', 0 * eighth, 0.22);
        this.playTombak('bak', 2 * eighth, 0.18);
        this.playTombak('tom', 3 * eighth, 0.17);
        this.playTombak('bak', 4 * eighth, 0.19);
        this.playTombak('bak', 6 * eighth, 0.16);
        this.playTombak('bak', 7 * eighth, 0.14);
      }

      if (mode !== 'ney') {
        pat.forEach((deg, i) => {
          const isStrong = i === 0 || i === 4;
          this.playSanturNote(
            s[deg % s.length],
            (mode === 'santur' ? 0.2 : 0.155) * (isStrong ? 1.15 : 0.85),
            i * eighth,
            0.95,
            i % 2 === 0 ? -0.35 : 0.35
          );
        });
      }

      if (mode === 'ney' || (mode === 'duet' && bar % 2 === 1)) {
        const hook = neyHooks[Math.floor(bar / 2) % neyHooks.length];
        hook.forEach((deg, i) => {
          this.playNeyNote(
            s[deg % s.length],
            eighth * 2.1,
            mode === 'ney' ? 0.2 : 0.125,
            i * eighth * 2,
            false
          );
        });
      }

      bar += 1;
      this.later(gen, Math.round(barDur * 1000), playBar);
    };

    playBar();
  }

  private applyMasterGain(fadeSec = 0.5): void {
    if (!this.ctx || !this.masterGain || !this.duckGain) return;
    const now = this.ctx.currentTime;
    const targetMaster = this.state.isPlaying ? Math.max(0.0001, this.state.volume) : 0.0001;
    const currentMaster = Math.max(0.0001, this.masterGain.gain.value);
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(currentMaster, now);
    this.masterGain.gain.exponentialRampToValueAtTime(targetMaster, now + fadeSec);

    const targetDuck = this.state.ducked ? 0.24 : 1.0;
    this.duckGain.gain.cancelScheduledValues(now);
    this.duckGain.gain.setValueAtTime(this.duckGain.gain.value, now);
    this.duckGain.gain.linearRampToValueAtTime(targetDuck, now + 0.35);
  }

  private emit(): void {
    const snap = { ...this.state };
    this.listeners.forEach((cb) => cb(snap));
  }

  public getState(): AmbientState {
    return { ...this.state };
  }

  public subscribe(cb: (state: AmbientState) => void): () => void {
    this.listeners.add(cb);
    cb({ ...this.state });
    return () => {
      this.listeners.delete(cb);
    };
  }

  public start(mode?: AmbientInstrumentMode): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (mode) this.state.mode = mode;
    this.state.isPlaying = true;
    this.generation += 1;
    const gen = this.generation;

    this.createSessionBus(ctx);
    this.applyMasterGain(0.45);

    const track = this.getCurrentTrack();
    if (track.id === 'homayoun') {
      this.runHomayoun(ctx, gen, track);
    } else if (track.id === 'esfahan') {
      this.runEsfahan(ctx, gen, track);
    } else if (track.id === 'dashti') {
      this.runDashti(ctx, gen, track);
    } else {
      this.runMahour(ctx, gen, track);
    }

    this.emit();
  }

  public stop(): void {
    this.state.isPlaying = false;
    this.generation += 1;
    this.applyMasterGain(0.35);
    this.retireActiveBus(this.ctx, 0.35);
    this.emit();
  }

  public toggle(): void {
    if (this.state.isPlaying) this.stop();
    else this.start();
  }

  public setTrack(trackId: AmbientTrackId, autoPlay = true): void {
    const track = AMBIENT_TRACKS.find((t) => t.id === trackId) || AMBIENT_TRACKS[0];
    this.state.trackId = track.id;
    this.state.mode = track.defaultMode;
    if (autoPlay || this.state.isPlaying) {
      this.start(track.defaultMode);
    } else {
      this.emit();
    }
  }

  public nextTrack(): void {
    const idx = AMBIENT_TRACKS.findIndex((t) => t.id === this.state.trackId);
    const next = AMBIENT_TRACKS[(idx + 1) % AMBIENT_TRACKS.length];
    this.setTrack(next.id, this.state.isPlaying);
  }

  public prevTrack(): void {
    const idx = AMBIENT_TRACKS.findIndex((t) => t.id === this.state.trackId);
    const prev = AMBIENT_TRACKS[(idx - 1 + AMBIENT_TRACKS.length) % AMBIENT_TRACKS.length];
    this.setTrack(prev.id, this.state.isPlaying);
  }

  public setMode(mode: AmbientInstrumentMode): void {
    if (this.state.mode === mode) return;
    this.state.mode = mode;
    if (this.state.isPlaying) {
      this.start(mode);
    } else {
      this.emit();
    }
  }

  public setVolume(value: number): void {
    this.state.volume = Math.max(0, Math.min(1, value));
    this.applyMasterGain(0.12);
    this.emit();
  }

  public setDucked(ducked: boolean): void {
    if (this.state.ducked === ducked) return;
    this.state.ducked = ducked;
    this.applyMasterGain(0.35);
    this.emit();
  }

  public playRecitationAccent(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const track = this.getCurrentTrack();
    const note = track.scale[Math.floor(Math.random() * 5)];

    if (!this.state.isPlaying) {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = note;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, ctx.currentTime);
      g.gain.linearRampToValueAtTime(0.075, ctx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.8);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.9);
      return;
    }

    this.playSanturNote(note, 0.09, 0, 1.6);
  }
}

export const persianAmbientAudio = new PersianAmbientEngine();
