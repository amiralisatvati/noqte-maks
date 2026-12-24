// Procedural Web Audio API Christmas Music Box & SFX Synthesizer — zero external MP3 files.
// Includes 5 classic/festive polyphonic melodies, live volume control, blizzard whoosh,
// and beat callbacks for reactive aurora & 3D snow visuals.

type PersonaId = 'kind' | 'iranian' | 'grumpy';

export type MelodyId = 'jingle' | 'silent' | 'wish' | 'deck' | 'yalda';

export interface MelodyTrack {
  id: MelodyId;
  titleFa: string;
  subtitleFa: string;
  bpm: number;
  notes: Array<[string | null, number, string | null]>; // [melodyNote, beats, bassNote]
}

const NOTE_FREQ: Record<string, number> = {
  C3: 130.81, D3: 146.83, Eb3: 155.56, E3: 164.81, F3: 174.61, Fs3: 185.0, G3: 196.0, Ab3: 207.65, A3: 220.0, Bb3: 233.08, B3: 246.94,
  C4: 261.63, Db4: 277.18, D4: 293.66, Eb4: 311.13, E4: 329.63, F4: 349.23, Fs4: 369.99, G4: 392.0, Ab4: 415.3, A4: 440.0, Bb4: 466.16, B4: 493.88,
  C5: 523.25, Db5: 554.37, D5: 587.33, Eb5: 622.25, E5: 659.25, F5: 698.46, Fs5: 739.99, G5: 783.99, Ab5: 830.61, A5: 880.0, Bb5: 932.33, B5: 987.77,
  C6: 1046.5, D6: 1174.66, E6: 1318.51,
};

export const MELODY_TRACKS: MelodyTrack[] = [
  {
    id: 'jingle',
    titleFa: 'جینگل بلز',
    subtitleFa: 'شاد و پرزنگوله',
    bpm: 148,
    notes: [
      ['E5', 1, 'C4'], ['E5', 1, null], ['E5', 2, 'G3'],
      ['E5', 1, 'C4'], ['E5', 1, null], ['E5', 2, 'G3'],
      ['E5', 1, 'C4'], ['G5', 1, null], ['C5', 1.5, 'E3'], ['D5', 0.5, null], ['E5', 4, 'C4'],
      ['F5', 1, 'F3'], ['F5', 1, null], ['F5', 1.5, 'A3'], ['F5', 0.5, null],
      ['F5', 1, 'C4'], ['E5', 1, null], ['E5', 1, 'G3'], ['E5', 0.5, null], ['E5', 0.5, null],
      ['E5', 1, 'G3'], ['D5', 1, null], ['D5', 1, 'D4'], ['E5', 1, null], ['D5', 2, 'G3'], ['G5', 2, 'B3'],
      ['E5', 1, 'C4'], ['E5', 1, null], ['E5', 2, 'G3'],
      ['E5', 1, 'C4'], ['E5', 1, null], ['E5', 2, 'G3'],
      ['E5', 1, 'C4'], ['G5', 1, null], ['C5', 1.5, 'E3'], ['D5', 0.5, null], ['E5', 4, 'C4'],
      ['F5', 1, 'F3'], ['F5', 1, null], ['F5', 1.5, 'A3'], ['F5', 0.5, null],
      ['F5', 1, 'C4'], ['E5', 1, null], ['E5', 1, 'G3'], ['E5', 0.5, null], ['E5', 0.5, null],
      ['G5', 1, 'G3'], ['G5', 1, null], ['F5', 1, 'B3'], ['D5', 1, null], ['C5', 4, 'C4'],
    ],
  },
  {
    id: 'silent',
    titleFa: 'شب آرام',
    subtitleFa: 'لالایی لطیف جعبه موسیقی',
    bpm: 96,
    notes: [
      ['G4', 1.5, 'C3'], ['A4', 0.5, 'G3'], ['G4', 1, 'C4'], ['E4', 3, 'C3'],
      ['G4', 1.5, 'C3'], ['A4', 0.5, 'G3'], ['G4', 1, 'C4'], ['E4', 3, 'C3'],
      ['D5', 2, 'G3'], ['D5', 1, 'B3'], ['B4', 3, 'G3'],
      ['C5', 2, 'C3'], ['C5', 1, 'G3'], ['G4', 3, 'C3'],
      ['A4', 2, 'F3'], ['A4', 1, 'C4'], ['C5', 1.5, 'A3'], ['B4', 0.5, 'F3'], ['A4', 1, 'C4'],
      ['G4', 1.5, 'C3'], ['A4', 0.5, 'G3'], ['G4', 1, 'E3'], ['E4', 3, 'C3'],
      ['D5', 2, 'G3'], ['D5', 1, 'B3'], ['F5', 1.5, 'G3'], ['D5', 0.5, 'B3'], ['B4', 1, 'G3'],
      ['C5', 3, 'C3'], ['E5', 3, 'C4'],
      ['C5', 1.5, 'C3'], ['G4', 0.5, 'G3'], ['E4', 1, 'C3'], ['G4', 1.5, 'G3'], ['F4', 0.5, 'B3'], ['D4', 1, 'G3'],
      ['C4', 5, 'C3'], [null, 1, null],
    ],
  },
  {
    id: 'wish',
    titleFa: 'کریسمس مبارک',
    subtitleFa: 'کلاسیک و نوستالژیک',
    bpm: 132,
    notes: [
      ['G4', 1, null],
      ['C5', 1, 'C4'], ['C5', 0.5, null], ['D5', 0.5, null], ['C5', 0.5, null], ['B4', 0.5, 'G3'],
      ['A4', 1, 'F3'], ['A4', 1, null], ['A4', 1, null],
      ['D5', 1, 'G3'], ['D5', 0.5, null], ['E5', 0.5, null], ['D5', 0.5, null], ['C5', 0.5, null],
      ['B4', 1, 'G3'], ['G4', 1, null], ['G4', 1, null],
      ['E5', 1, 'A3'], ['E5', 0.5, null], ['F5', 0.5, null], ['E5', 0.5, null], ['D5', 0.5, null],
      ['C5', 1, 'F3'], ['A4', 1, null], ['G4', 0.5, null], ['G4', 0.5, null],
      ['A4', 1, 'D3'], ['D5', 1, 'G3'], ['B4', 1, null], ['C5', 3, 'C4'],
      ['G4', 1, 'C3'], ['C5', 1, 'C4'], ['C5', 1, null], ['C5', 1, null],
      ['B4', 2, 'G3'], ['B4', 1, null], ['C5', 1, 'A3'], ['B4', 1, null], ['A4', 1, null],
      ['G4', 2, 'G3'], ['D5', 1, 'D4'], ['E5', 1, 'C4'], ['D5', 1, null], ['C5', 1, null],
      ['G5', 1, 'G3'], ['G4', 1, null], ['G4', 0.5, null], ['G4', 0.5, null],
      ['A4', 1, 'F3'], ['D5', 1, 'G3'], ['B4', 1, null], ['C5', 3, 'C4'],
    ],
  },
  {
    id: 'deck',
    titleFa: 'تزئین تالار',
    subtitleFa: 'سرزنده و جشن‌آور',
    bpm: 138,
    notes: [
      ['G5', 1.5, 'C4'], ['F5', 0.5, null], ['E5', 1, 'G3'], ['D5', 1, null],
      ['C5', 1, 'C4'], ['D5', 1, 'G3'], ['E5', 1, 'C4'], ['C5', 1, null],
      ['D5', 0.5, 'F3'], ['E5', 0.5, null], ['F5', 0.5, 'A3'], ['D5', 0.5, null],
      ['E5', 1.5, 'G3'], ['D5', 0.5, null], ['C5', 1, 'G3'], ['B4', 1, null], ['C5', 2, 'C4'],
      ['G5', 1.5, 'C4'], ['F5', 0.5, null], ['E5', 1, 'G3'], ['D5', 1, null],
      ['C5', 1, 'C4'], ['D5', 1, 'G3'], ['E5', 1, 'C4'], ['C5', 1, null],
      ['D5', 0.5, 'F3'], ['E5', 0.5, null], ['F5', 0.5, 'A3'], ['D5', 0.5, null],
      ['E5', 1.5, 'G3'], ['D5', 0.5, null], ['C5', 1, 'G3'], ['B4', 1, null], ['C5', 2, 'C4'],
      ['D5', 1.5, 'G3'], ['E5', 0.5, null], ['F5', 1, 'D4'], ['D5', 1, null],
      ['E5', 1.5, 'C4'], ['F5', 0.5, null], ['G5', 1, 'G3'], ['D5', 1, null],
      ['E5', 0.5, 'A3'], ['F5', 0.5, null], ['G5', 1, 'C4'], ['A5', 0.5, 'F3'], ['B5', 0.5, null], ['C6', 2, 'C4'],
      ['G5', 1.5, 'C4'], ['F5', 0.5, null], ['E5', 1, 'G3'], ['D5', 1, null],
      ['C5', 1, 'F3'], ['E5', 1, 'G3'], ['D5', 2, 'G3'], ['C5', 3, 'C4'], [null, 1, null],
    ],
  },
  {
    id: 'yalda',
    titleFa: 'زمستان و یلدا',
    subtitleFa: 'نغمه شرقی جادویی',
    bpm: 108,
    notes: [
      ['D5', 1.5, 'D3'], ['Eb5', 0.5, null], ['Fs5', 1, 'A3'], ['G5', 1, 'D4'],
      ['A5', 2, 'D3'], ['G5', 1, 'G3'], ['Fs5', 1, 'D4'],
      ['Eb5', 1.5, 'Eb3'], ['D5', 0.5, null], ['C5', 1, 'C3'], ['D5', 1, 'D3'],
      ['Fs5', 2, 'A3'], ['Eb5', 1, null], ['D5', 2, 'D3'],
      ['G5', 1.5, 'G3'], ['A5', 0.5, null], ['Bb5', 1, 'Bb3'], ['A5', 1, 'A3'],
      ['G5', 1.5, 'G3'], ['Fs5', 0.5, null], ['Eb5', 1, 'Eb3'], ['D5', 1, 'D3'],
      ['Fs5', 1, 'D4'], ['G5', 1, 'G3'], ['Fs5', 0.5, null], ['Eb5', 0.5, null], ['D5', 3, 'D3'], [null, 1, null],
    ],
  },
];

const VOL_STORAGE_KEY = 'santa_audio_volume_v1';

type BeatListener = (intensity: number) => void;

class AudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private ambientTimer: number | null = null;
  private melodyTimer: number | null = null;
  private scannerOsc: OscillatorNode | null = null;
  private scannerSub: OscillatorNode | null = null;
  private scannerGain: GainNode | null = null;

  private enabled = false;
  private musicPlaying = false;
  private currentTrackId: MelodyId = 'jingle';
  private noteIndex = 0;
  private volume = 0.65;
  private beatListeners = new Set<BeatListener>();

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const saved = Number(localStorage.getItem(VOL_STORAGE_KEY));
        if (!Number.isNaN(saved) && saved >= 0 && saved <= 1) {
          this.volume = saved;
        }
      } catch {
        // ignore storage errors
      }
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public isMusicPlaying(): boolean {
    return this.enabled && this.musicPlaying;
  }

  public getTrackId(): MelodyId {
    return this.currentTrackId;
  }

  public getVolume(): number {
    return this.volume;
  }

  public subscribeBeat(fn: BeatListener): () => void {
    this.beatListeners.add(fn);
    return () => this.beatListeners.delete(fn);
  }

  private emitBeat(intensity: number): void {
    this.beatListeners.forEach((fn) => fn(intensity));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.72;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.92;
      this.sfxGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setVolume(next: number): void {
    const clamped = Math.max(0, Math.min(1, next));
    this.volume = clamped;
    try {
      localStorage.setItem(VOL_STORAGE_KEY, clamped.toFixed(2));
    } catch {
      // ignore
    }
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.03);
    }
  }

  public toggle(): boolean {
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.ensureContext();
      this.playChime(783.99, 0.35, 0.16);
      window.setTimeout(() => {
        if (this.enabled) this.playChime(1046.5, 0.55, 0.14);
      }, 90);
      this.musicPlaying = true;
      this.startMelodyLoop();
    } else {
      this.stopMelodyLoop();
      this.stopAmbientChimes();
      this.stopScannerHum();
      this.musicPlaying = false;
    }
    return this.enabled;
  }

  public selectTrack(trackId: MelodyId, autoPlay = true): void {
    this.currentTrackId = trackId;
    this.noteIndex = 0;
    if (autoPlay) {
      if (!this.enabled) {
        this.enabled = true;
        this.ensureContext();
      }
      this.musicPlaying = true;
      this.stopAmbientChimes();
      this.startMelodyLoop();
    } else if (this.musicPlaying) {
      this.startMelodyLoop();
    }
  }

  public toggleMusic(): boolean {
    if (!this.enabled) {
      this.enabled = true;
      this.ensureContext();
      this.musicPlaying = true;
      this.stopAmbientChimes();
      this.startMelodyLoop();
      return true;
    }
    this.musicPlaying = !this.musicPlaying;
    if (this.musicPlaying) {
      this.stopAmbientChimes();
      this.startMelodyLoop();
    } else {
      this.stopMelodyLoop();
      this.startAmbientChimes();
    }
    return this.musicPlaying;
  }

  private playMusicBoxNote(freq: number, durSec: number, gainPeak: number, isBass = false): void {
    if (!this.enabled || !this.musicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const env = ctx.createGain();
    const overGain = ctx.createGain();

    if (isBass) {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, now);
      overGain.gain.setValueAtTime(0.14, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(gainPeak, now + 0.03);
      env.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.35, durSec * 1.65));
    } else {
      // Sparkling celesta / music-box tone
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      overtone.type = 'triangle';
      overtone.frequency.setValueAtTime(freq * 3, now);
      overGain.gain.setValueAtTime(0.1, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
      env.gain.exponentialRampToValueAtTime(gainPeak * 0.42, now + 0.14);
      env.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.28, durSec * 1.3));
    }

    osc.connect(env);
    overtone.connect(overGain);
    overGain.connect(env);
    env.connect(this.musicGain);

    const stopAt = now + Math.max(0.45, durSec * 1.8);
    osc.start(now);
    overtone.start(now);
    osc.stop(stopAt);
    overtone.stop(stopAt);
  }

  private playSoftSleighPulse(): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain || !this.enabled || !this.musicPlaying) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(3520 + (Math.random() * 180 - 90), now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.014, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    osc.connect(g);
    g.connect(this.musicGain);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  private startMelodyLoop(): void {
    this.stopMelodyLoop();
    const step = () => {
      if (!this.enabled || !this.musicPlaying) return;
      const track = MELODY_TRACKS.find((t) => t.id === this.currentTrackId) ?? MELODY_TRACKS[0];
      const beatMs = (60 / track.bpm) * 1000;
      const entry = track.notes[this.noteIndex % track.notes.length];
      this.noteIndex = (this.noteIndex + 1) % track.notes.length;

      const [melNote, beats, bassNote] = entry;
      const durSec = (beats * beatMs) / 1000;

      if (melNote && NOTE_FREQ[melNote]) {
        this.playMusicBoxNote(NOTE_FREQ[melNote], durSec, 0.16, false);
      }
      if (bassNote && NOTE_FREQ[bassNote]) {
        this.playMusicBoxNote(NOTE_FREQ[bassNote], durSec * 1.4, 0.11, true);
        this.emitBeat(0.95);
        if (track.id === 'jingle' || track.id === 'deck') {
          this.playSoftSleighPulse();
        }
      } else if (melNote) {
        this.emitBeat(0.42);
      }

      this.melodyTimer = window.setTimeout(step, Math.max(120, beats * beatMs));
    };
    step();
  }

  private stopMelodyLoop(): void {
    if (this.melodyTimer !== null) {
      clearTimeout(this.melodyTimer);
      this.melodyTimer = null;
    }
  }

  private startAmbientChimes(): void {
    this.stopAmbientChimes();
    const scale = [1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0];
    const schedule = () => {
      if (!this.enabled || this.musicPlaying) return;
      const delay = 3600 + Math.random() * 4200;
      this.ambientTimer = window.setTimeout(() => {
        if (!this.enabled || this.musicPlaying) return;
        const note = scale[Math.floor(Math.random() * scale.length)];
        this.playChime(note, 1.9, 0.036, 'sine');
        schedule();
      }, delay);
    };
    schedule();
  }

  private stopAmbientChimes(): void {
    if (this.ambientTimer !== null) {
      clearTimeout(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  private playChime(
    freq: number,
    duration = 0.8,
    volume = 0.12,
    type: OscillatorType = 'sine',
    delay = 0
  ): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const harmonic = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    harmonic.type = 'triangle';
    harmonic.frequency.setValueAtTime(freq * 2, now);

    const hGain = ctx.createGain();
    hGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    harmonic.connect(hGain);
    hGain.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    harmonic.start(now);
    osc.stop(now + duration + 0.04);
    harmonic.stop(now + duration + 0.04);
  }

  public playBlizzardWhoosh(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;
    const dur = 1.45;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(1250, now + 0.55);
    filter.frequency.exponentialRampToValueAtTime(320, now + dur);
    filter.Q.value = 1.8;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.exponentialRampToValueAtTime(0.22, now + 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    noise.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    noise.start(now);

    [2637, 3135, 3520, 4186].forEach((f, i) => {
      this.playChime(f, 0.25, 0.032, 'sine', 0.08 + i * 0.06);
    });
  }

  public playPersonaSwitch(persona: PersonaId): void {
    if (!this.enabled) return;
    if (persona === 'kind') {
      this.playChime(523.25, 0.45, 0.1, 'sine', 0);
      this.playChime(659.25, 0.5, 0.1, 'sine', 0.08);
      this.playChime(783.99, 0.65, 0.11, 'sine', 0.16);
    } else if (persona === 'iranian') {
      this.playChime(587.33, 0.42, 0.11, 'triangle', 0);
      this.playChime(622.25, 0.42, 0.1, 'triangle', 0.09);
      this.playChime(739.99, 0.52, 0.11, 'triangle', 0.18);
      this.playChime(880.0, 0.7, 0.12, 'sine', 0.27);
    } else {
      const ctx = this.ensureContext();
      if (!ctx || !this.sfxGain) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(246.94, now);
      osc.frequency.exponentialRampToValueAtTime(164.81, now + 0.34);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.45);
    }
  }

  public playBoxSelect(): void {
    if (!this.enabled) return;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.playChime(f, 0.75, 0.09, 'sine', idx * 0.065);
    });
  }

  public playLockedClink(): void {
    if (!this.enabled) return;
    this.playChime(280, 0.18, 0.08, 'square', 0);
    this.playChime(210, 0.24, 0.07, 'triangle', 0.06);
  }

  public playShakeRattle(intensity = 1): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const clamped = Math.min(1.6, Math.max(0.5, intensity));

    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    const now = ctx.currentTime;
    thump.type = 'sine';
    thump.frequency.setValueAtTime(130, now);
    thump.frequency.exponentialRampToValueAtTime(52, now + 0.08);
    thumpGain.gain.setValueAtTime(0.11 * clamped, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    thump.connect(thumpGain);
    thumpGain.connect(this.sfxGain);
    thump.start(now);
    thump.stop(now + 0.1);

    const bells = [2637, 3135, 3520, 4186];
    const count = 2 + Math.floor(Math.random() * 2);
    for (let i = 0; i < count; i++) {
      const freq = bells[Math.floor(Math.random() * bells.length)] + (Math.random() * 140 - 70);
      this.playChime(freq, 0.16 + Math.random() * 0.08, 0.032 * clamped, 'sine', i * 0.035);
    }
  }

  public playTapRibbon(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime;

    const bufSize = Math.floor(ctx.sampleRate * 0.28);
    const buffer = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(600, now);
    filter.frequency.exponentialRampToValueAtTime(2400, now + 0.26);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.07);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    noise.start(now);

    this.playChime(987.77, 0.45, 0.09, 'sine', 0.06);
    this.playChime(1318.51, 0.58, 0.09, 'sine', 0.13);
  }

  public playTapIntensify(): void {
    if (!this.enabled) return;
    [392.0, 493.88, 587.33, 739.99, 987.77].forEach((f, i) => {
      this.playChime(f, 0.6, 0.08 + i * 0.01, 'triangle', i * 0.055);
    });
  }

  public playHatClick(stage: number): void {
    if (!this.enabled) return;
    if (stage < 3) {
      const f = stage === 1 ? 520 : 680;
      const ctx = this.ensureContext();
      if (!ctx || !this.sfxGain) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f * 0.72, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.4, now + 0.12);
      g.gain.setValueAtTime(0.14, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.2);
    } else {
      [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98, 2093.0].forEach((freq, i) => {
        this.playChime(freq, 0.9, 0.11, i % 2 === 0 ? 'sine' : 'triangle', i * 0.065);
      });
    }
  }

  public startScannerHum(): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    this.stopScannerHum();

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const sub = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(196, now);

    sub.type = 'triangle';
    sub.frequency.setValueAtTime(98, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.18);

    osc.connect(gain);
    sub.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    sub.start(now);

    this.scannerOsc = osc;
    this.scannerSub = sub;
    this.scannerGain = gain;
  }

  public updateScannerHum(progress: number): void {
    if (!this.enabled || !this.ctx || !this.scannerOsc || !this.scannerSub) return;
    const p = Math.min(1, Math.max(0, progress));
    const now = this.ctx.currentTime;
    this.scannerOsc.frequency.setTargetAtTime(196 + p * 392, now, 0.05);
    this.scannerSub.frequency.setTargetAtTime(98 + p * 147, now, 0.05);
  }

  public stopScannerHum(): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    if (this.scannerGain) {
      try {
        this.scannerGain.gain.cancelScheduledValues(now);
        this.scannerGain.gain.setTargetAtTime(0.0001, now, 0.05);
      } catch {
        // ignore closed node
      }
    }
    const osc = this.scannerOsc;
    const sub = this.scannerSub;
    window.setTimeout(() => {
      try {
        osc?.stop();
        sub?.stop();
      } catch {
        // ignore already stopped
      }
    }, 180);
    this.scannerOsc = null;
    this.scannerSub = null;
    this.scannerGain = null;
  }

  public playScannerComplete(): void {
    if (!this.enabled) return;
    this.stopScannerHum();
    [659.25, 880, 1174.66].forEach((f, idx) => {
      this.playChime(f, 0.65, 0.11, 'sine', idx * 0.07);
    });
  }

  public playRevealExplosion(isLegendary: boolean): void {
    if (!this.enabled) return;
    const chord = isLegendary
      ? [261.63, 329.63, 392.0, 493.88, 587.33, 783.99, 1046.5]
      : [261.63, 329.63, 392.0, 523.25, 659.25];
    chord.forEach((f, i) => {
      this.playChime(f, 2.2, 0.075, 'triangle', i * 0.02);
    });

    [1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2637.0].forEach((f, i) => {
      this.playChime(f, 0.9, 0.055, 'sine', 0.18 + i * 0.06);
    });
  }
}

export const audioEngine = new AudioEngine();
