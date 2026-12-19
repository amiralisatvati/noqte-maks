/**
 * Procedural Persian ambient audio engine using Web Audio API.
 * Synthesizes traditional Santur (hammered dulcimer) and Ney (breathy reed flute)
 * phrases in classical nocturnal modes (Homayoun-inspired) with hall reverb
 * and smooth auto-ducking during Hafez poem recitation.
 */

export type AmbientInstrumentMode = 'duet' | 'santur' | 'ney';

interface AmbientState {
  isPlaying: boolean;
  mode: AmbientInstrumentMode;
  volume: number; // 0..1
  ducked: boolean;
}

// Dastgah-e Homayoun-inspired frequencies anchored around D4 (293.66 Hz)
// with expressive microtonal intervals (koron ~ 3/4 tone) characteristic of Persian music
const HOMAYOUN_SCALE = [
  293.66, // D4 (Shāhed / tonic)
  319.5,  // Eb4-koron (softened minor/neutral 2nd)
  369.99, // F#4
  392.0,  // G4
  440.0,  // A4
  466.16, // Bb4
  523.25, // C5
  587.33, // D5
  639.0,  // Eb5-koron
  739.99, // F#5
];

const NEY_PHRASES: number[][] = [
  [0, 3, 4, 3, 2, 1, 0],
  [4, 5, 4, 3, 2, 3, 2, 0],
  [7, 6, 5, 4, 3, 2, 1, 0],
  [2, 3, 4, 5, 6, 5, 4],
  [0, 1, 2, 3, 2, 1, 0],
];

const SANTUR_PATTERNS: number[][] = [
  [0, 2, 4, 7, 4, 2],
  [0, 3, 4, 6, 4, 3],
  [4, 6, 7, 9, 7, 6],
  [3, 5, 7, 5, 4, 2],
  [2, 4, 6, 4, 2, 0],
];

class PersianAmbientEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private duckGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private droneOscs: OscillatorNode[] = [];
  private droneGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private santurTimer: number | null = null;
  private neyTimer: number | null = null;
  private state: AmbientState = {
    isPlaying: false,
    mode: 'duet',
    volume: 0.45,
    ducked: false,
  };
  private listeners = new Set<(state: AmbientState) => void>();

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

      const dry = ctx.createGain();
      dry.gain.value = 0.58;
      dry.connect(duck);
      this.dryGain = dry;

      const wet = ctx.createGain();
      wet.gain.value = 0.62;
      wet.connect(duck);
      this.wetGain = wet;

      // Build warm midnight hall impulse response for Persian acoustic depth
      const reverb = ctx.createConvolver();
      reverb.buffer = this.createImpulseResponse(ctx, 3.6, 2.5);
      reverb.connect(wet);
      this.reverbNode = reverb;

      // Reusable filtered white noise buffer for Ney breath & Santur hammer transient
      const sampleRate = ctx.sampleRate;
      const length = sampleRate * 2;
      const buf = ctx.createBuffer(1, length, sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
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
        // Gentle low-pass smoothing for warm wooden/stone hall acoustics
        const white = Math.random() * 2 - 1;
        last = last * 0.72 + white * 0.28;
        data[i] = last * env * 0.48;
      }
    }
    return impulse;
  }

  private connectVoice(node: AudioNode): void {
    if (this.dryGain) node.connect(this.dryGain);
    if (this.reverbNode) node.connect(this.reverbNode);
  }

  private startDrone(ctx: AudioContext): void {
    if (this.droneGain || !this.duckGain) return;
    const gain = ctx.createGain();
    gain.gain.value = 0.0001;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    filter.Q.value = 1.2;

    const droneFreqs = [146.83, 220.0]; // D3 + A3 soft warm fifth
    droneFreqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freq;
      osc.detune.value = idx === 0 ? -3 : 3;

      const oscGain = ctx.createGain();
      oscGain.gain.value = idx === 0 ? 0.05 : 0.03;

      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      this.droneOscs.push(osc);
    });

    filter.connect(gain);
    this.connectVoice(gain);
    gain.gain.exponentialRampToValueAtTime(0.65, ctx.currentTime + 2.5);
    this.droneGain = gain;
  }

  private stopDrone(): void {
    const ctx = this.ctx;
    const gain = this.droneGain;
    const oscs = this.droneOscs;
    this.droneGain = null;
    this.droneOscs = [];
    if (!ctx || !gain) {
      oscs.forEach((o) => {
        try {
          o.stop();
        } catch {
          // ignore already stopped
        }
      });
      return;
    }
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(Math.max(0.0001, gain.gain.value), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8);
    window.setTimeout(() => {
      oscs.forEach((o) => {
        try {
          o.stop();
        } catch {
          // ignore
        }
      });
    }, 900);
  }

  /**
   * Triggers a single hammered Santur note with metallic dual-string shimmer
   * and an authentic delicate wooden mezrab strike transient.
   */
  public playSanturNote(freq: number, velocity = 0.14, delaySec = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + delaySec;

    const panner = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, start);
    noteGain.gain.linearRampToValueAtTime(velocity, start + 0.006);
    noteGain.gain.exponentialRampToValueAtTime(velocity * 0.42, start + 0.25);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, start + 2.4);

    // Filter gives Santur its silky bright-to-warm decay
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(5200, freq * 7.5), start);
    filter.frequency.exponentialRampToValueAtTime(Math.max(600, freq * 1.8), start + 1.8);

    // Triple slightly-detuned strings simulate a real Santur bridge course
    const partials: Array<{ ratio: number; detune: number; amp: number; type: OscillatorType }> = [
      { ratio: 1, detune: -4.5, amp: 0.48, type: 'triangle' },
      { ratio: 1, detune: 4.5, amp: 0.44, type: 'sine' },
      { ratio: 2, detune: 2, amp: 0.2, type: 'sine' },
      { ratio: 3, detune: -2, amp: 0.08, type: 'sine' },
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
      osc.stop(start + 2.6);
    });

    // Mezrab (wooden mallet) transient click
    if (this.noiseBuffer) {
      const click = ctx.createBufferSource();
      click.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(Math.min(4800, freq * 4), start);
      bp.Q.value = 3.2;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(velocity * 0.45, start);
      cg.gain.exponentialRampToValueAtTime(0.0001, start + 0.025);
      click.connect(bp);
      bp.connect(cg);
      cg.connect(filter);
      click.start(start);
      click.stop(start + 0.03);
    }

    filter.connect(noteGain);
    if (panner) {
      panner.pan.setValueAtTime((Math.random() - 0.5) * 0.45, start);
      noteGain.connect(panner);
      this.connectVoice(panner);
    } else {
      this.connectVoice(noteGain);
    }
  }

  /**
   * Triggers a single breathy Persian Ney note with warm air turbulence
   * and gentle vibrato (tahrir) swell.
   */
  public playNeyNote(freq: number, durationSec = 2.6, velocity = 0.13, delaySec = 0): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const start = ctx.currentTime + delaySec;
    const end = start + durationSec;

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, start);
    noteGain.gain.linearRampToValueAtTime(velocity, start + durationSec * 0.24);
    noteGain.gain.setValueAtTime(velocity * 0.88, start + durationSec * 0.68);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, end + 0.35);

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    // Subtle slide-in from slightly below
    osc.frequency.setValueAtTime(freq * 0.985, start);
    osc.frequency.exponentialRampToValueAtTime(freq, start + 0.22);

    // Gentle second harmonic for wooden reed hollow warmth
    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, start);
    const osc2Gain = ctx.createGain();
    osc2Gain.gain.value = 0.08;

    // Vibrato (gentle Persian tahrir wobble)
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 5.2;
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0, start);
    lfoGain.gain.linearRampToValueAtTime(freq * 0.011, start + 0.6);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfoGain.connect(osc2.frequency);

    const toneFilter = ctx.createBiquadFilter();
    toneFilter.type = 'lowpass';
    toneFilter.frequency.setValueAtTime(Math.min(2400, freq * 3.8), start);

    osc.connect(toneFilter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(toneFilter);
    toneFilter.connect(noteGain);

    // Breathy reed air noise
    if (this.noiseBuffer) {
      const breath = ctx.createBufferSource();
      breath.buffer = this.noiseBuffer;
      breath.loop = true;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freq * 2.1, start);
      bp.Q.value = 4.5;
      const bg = ctx.createGain();
      bg.gain.setValueAtTime(0.0001, start);
      bg.gain.linearRampToValueAtTime(velocity * 0.28, start + 0.35);
      bg.gain.exponentialRampToValueAtTime(0.0001, end + 0.2);
      breath.connect(bp);
      bp.connect(bg);
      bg.connect(noteGain);
      breath.start(start);
      breath.stop(end + 0.45);
    }

    const panner = typeof ctx.createStereoPanner === 'function' ? ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.setValueAtTime(-0.18 + Math.random() * 0.36, start);
      noteGain.connect(panner);
      this.connectVoice(panner);
    } else {
      this.connectVoice(noteGain);
    }

    osc.start(start);
    osc2.start(start);
    lfo.start(start);
    osc.stop(end + 0.45);
    osc2.stop(end + 0.45);
    lfo.stop(end + 0.45);
  }

  private scheduleSantur(): void {
    if (!this.state.isPlaying) return;
    if (this.state.mode === 'ney') return;

    const pattern = SANTUR_PATTERNS[Math.floor(Math.random() * SANTUR_PATTERNS.length)];
    const baseVel = this.state.mode === 'santur' ? 0.14 : 0.105;
    let offset = 0;

    pattern.forEach((deg, idx) => {
      const freq = HOMAYOUN_SCALE[deg % HOMAYOUN_SCALE.length];
      // Occasional delicate Santur "riz" double-strike embellishment
      this.playSanturNote(freq, baseVel * (idx === 0 ? 1.15 : 0.85), offset);
      if (Math.random() < 0.24) {
        this.playSanturNote(freq, baseVel * 0.48, offset + 0.13);
      }
      offset += 0.48 + Math.random() * 0.38;
    });

    const pauseMs = Math.round((offset + 1.8 + Math.random() * 2.2) * 1000);
    this.santurTimer = window.setTimeout(() => this.scheduleSantur(), pauseMs);
  }

  private scheduleNey(): void {
    if (!this.state.isPlaying) return;
    if (this.state.mode === 'santur') return;

    const phrase = NEY_PHRASES[Math.floor(Math.random() * NEY_PHRASES.length)];
    const baseVel = this.state.mode === 'ney' ? 0.16 : 0.115;
    let offset = 0.6;

    phrase.forEach((deg, idx) => {
      const freq = HOMAYOUN_SCALE[deg % HOMAYOUN_SCALE.length];
      const isLongHold = idx === phrase.length - 1 || idx === 2;
      const dur = isLongHold ? 2.4 + Math.random() * 0.8 : 1.15 + Math.random() * 0.55;
      this.playNeyNote(freq, dur, baseVel * (isLongHold ? 1.05 : 0.88), offset);
      offset += dur * 0.82;
    });

    const pauseMs = Math.round((offset + 3.2 + Math.random() * 3.0) * 1000);
    this.neyTimer = window.setTimeout(() => this.scheduleNey(), pauseMs);
  }

  private clearSchedulers(): void {
    if (this.santurTimer !== null) {
      window.clearTimeout(this.santurTimer);
      this.santurTimer = null;
    }
    if (this.neyTimer !== null) {
      window.clearTimeout(this.neyTimer);
      this.neyTimer = null;
    }
  }

  private applyMasterGain(fadeSec = 0.9): void {
    if (!this.ctx || !this.masterGain || !this.duckGain) return;
    const now = this.ctx.currentTime;
    const targetMaster = this.state.isPlaying ? Math.max(0.0001, this.state.volume) : 0.0001;
    const currentMaster = Math.max(0.0001, this.masterGain.gain.value);
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(currentMaster, now);
    this.masterGain.gain.exponentialRampToValueAtTime(targetMaster, now + fadeSec);

    const targetDuck = this.state.ducked ? 0.25 : 1.0;
    this.duckGain.gain.cancelScheduledValues(now);
    this.duckGain.gain.setValueAtTime(this.duckGain.gain.value, now);
    this.duckGain.gain.linearRampToValueAtTime(targetDuck, now + 0.4);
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
    this.clearSchedulers();
    this.startDrone(ctx);
    this.applyMasterGain(1.0);
    this.scheduleSantur();
    this.scheduleNey();
    this.emit();
  }

  public stop(): void {
    this.state.isPlaying = false;
    this.clearSchedulers();
    this.applyMasterGain(0.65);
    this.stopDrone();
    this.emit();
  }

  public toggle(): void {
    if (this.state.isPlaying) this.stop();
    else this.start();
  }

  public setMode(mode: AmbientInstrumentMode): void {
    if (this.state.mode === mode) return;
    this.state.mode = mode;
    if (this.state.isPlaying) {
      this.clearSchedulers();
      this.scheduleSantur();
      this.scheduleNey();
    }
    this.emit();
  }

  public setVolume(value: number): void {
    this.state.volume = Math.max(0, Math.min(1, value));
    this.applyMasterGain(0.15);
    this.emit();
  }

  public setDucked(ducked: boolean): void {
    if (this.state.ducked === ducked) return;
    this.state.ducked = ducked;
    this.applyMasterGain(0.4);
    this.emit();
  }

  /** Plays one delicate Santur pluck safely whether or not ambient playback is active. */
  public playRecitationAccent(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (!this.state.isPlaying) {
      const now = ctx.currentTime;
      const accentVol = Math.max(0.22, this.state.volume * 0.55);
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(accentVol, now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);
    }
    const note = HOMAYOUN_SCALE[Math.floor(Math.random() * 5)];
    this.playSanturNote(note, 0.085, 0);
  }
}

export const persianAmbientAudio = new PersianAmbientEngine();
