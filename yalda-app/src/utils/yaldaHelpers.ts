export const toFa = (value: number | string): string =>
  String(value).replace(/\d/g, (digit) => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);

export interface PersianDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export function getTehranNow(date: Date = new Date()): PersianDateParts {
  const calFmt = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
    timeZone: 'Asia/Tehran',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
  });
  const timeFmt = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tehran',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hourCycle: 'h23',
  });

  const calParts = Object.fromEntries(
    calFmt
      .formatToParts(date)
      .filter((p) => p.type !== 'literal')
      .map((p) => [p.type, Number(p.value)])
  );
  const timeParts = Object.fromEntries(
    timeFmt
      .formatToParts(date)
      .filter((p) => p.type !== 'literal')
      .map((p) => [p.type, Number(p.value)])
  );

  return {
    year: calParts.year || 1405,
    month: calParts.month || 9,
    day: calParts.day || 29,
    hour: timeParts.hour ?? 20,
    minute: timeParts.minute ?? 0,
    second: timeParts.second ?? 0,
  };
}

export interface YaldaCountdownInfo {
  isYaldaTonight: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  label: string;
  sublabel: string;
  chelleTitle: string;
  chelleLine: string;
}

const DAY_LINES = [
  'امروز یک کار کوچک و خوب بکن.',
  'یک بیت بخوان و کمی مکث کن.',
  'به کسی که دوستش داری پیام بده.',
  'امروز آرام‌تر قدم بزن.',
  'یک چای گرم بنوش و بی‌عجله بنشین.',
  'به آسمان نگاه کن.',
  'چیزی را که دوست داشتی دوباره بخوان.',
  'یک نفس عمیق بکش و ادامه بده.',
];

export function getHourlyMessage(hour: number): string {
  if (hour >= 18 && hour < 20) return 'عصرِ آخرین روز پاییز؛ زمان چیدن سفره و روشن‌کردن شمع است.';
  if (hour >= 20 && hour < 22) return 'سر شب است؛ وقتِ انار، هندوانه و نخستین فال‌های جمع.';
  if (hour >= 22 && hour <= 23) return 'شب به اوج رسیده؛ بهترین لحظه برای قصه‌گویی و شاهنامه‌خوانی.';
  if (hour >= 0 && hour < 4) return 'از نیمه‌شب گذشته؛ آرامشِ چای گرم و گفت‌وگوهای عمیق تا سپیده.';
  if (hour >= 4 && hour < 7) return 'نزدیکِ سپیده‌دم؛ بلندترین شب هم سرانجام به روشنایی می‌رسد.';
  return 'هر ساعتی از شب، قصه‌ای برای خودش دارد.';
}

export function getYaldaCountdown(date: Date = new Date()): YaldaCountdownInfo {
  const tehran = getTehranNow(date);
  // Find next 30 Azar (Dec 21 in standard Gregorian alignment; accurately check calendar day)
  const isYalda = tehran.month === 9 && tehran.day === 30;

  let chelleTitle = 'چله‌ی بزرگ هنوز شروع نشده';
  let chelleLine = 'از اول دی آغاز می‌شود.';
  if (isYalda) {
    chelleTitle = 'امشب شب یلداست';
    chelleLine = 'فردا چله‌ی بزرگ آغاز می‌شود.';
  } else if (tehran.month === 10 || (tehran.month === 11 && tehran.day <= 10)) {
    const dayOfChelle = tehran.month === 10 ? tehran.day : 30 + tehran.day;
    chelleTitle = `روز ${toFa(dayOfChelle)} از ۴۰ روز چله‌ی بزرگ`;
    chelleLine = DAY_LINES[(dayOfChelle - 1) % DAY_LINES.length];
  } else if ((tehran.month === 11 && tehran.day > 10) || tehran.month === 12) {
    chelleTitle = 'چله‌ی بزرگ به پایان رسیده';
    chelleLine = 'تا یلدای بعدی، قصه و شعر می‌مانند.';
  }

  // Approximate target timestamp by scanning forward up to 366 days for month=9, day=30 00:00 Tehran time
  if (isYalda) {
    const remSec = 24 * 3600 - (tehran.hour * 3600 + tehran.minute * 60 + tehran.second);
    return {
      isYaldaTonight: true,
      days: 0,
      hours: Math.floor(remSec / 3600),
      minutes: Math.floor((remSec % 3600) / 60),
      seconds: remSec % 60,
      label: 'تا پایان شب یلدا',
      sublabel: 'شب ۳۰ آذر · آغاز زمستان',
      chelleTitle,
      chelleLine,
    };
  }

  // Find exact start of next 30 Azar (00:00 Asia/Tehran, UTC+03:30)
  let msTarget = date.getTime() + 86400000;
  for (let d = 1; d <= 366; d++) {
    const probe = new Date(date.getTime() + d * 86400000);
    const p = getTehranNow(probe);
    if (p.month === 9 && p.day === 30) {
      const secIntoDay = p.hour * 3600 + p.minute * 60 + p.second;
      msTarget = probe.getTime() - secIntoDay * 1000;
      break;
    }
  }
  const finalSec = Math.max(0, Math.floor((msTarget - date.getTime()) / 1000));

  return {
    isYaldaTonight: false,
    days: Math.floor(finalSec / 86400),
    hours: Math.floor((finalSec % 86400) / 3600),
    minutes: Math.floor((finalSec % 3600) / 60),
    seconds: finalSec % 60,
    label: 'تا شب یلدا',
    sublabel: 'شب ۳۰ آذر',
    chelleTitle,
    chelleLine,
  };
}

let sharedAudioCtx: AudioContext | null = null;

export type SoundKind = 'tap' | 'pomegranate' | 'seedPop' | 'candle' | 'star' | 'shuffle' | 'success';

export function playYaldaSound(kind: SoundKind, enabled: boolean): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    sharedAudioCtx = sharedAudioCtx || new Ctx();
    const ctx = sharedAudioCtx;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;

    if (kind === 'pomegranate') {
      // 1) Crisp organic shell crack (short filtered noise burst)
      const len = Math.floor(ctx.sampleRate * 0.08);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.2);
      }
      const crack = ctx.createBufferSource();
      crack.buffer = buf;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(1450, now);
      bp.Q.value = 1.6;
      const cg = ctx.createGain();
      cg.gain.setValueAtTime(0.085, now);
      cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      crack.connect(bp);
      bp.connect(cg);
      cg.connect(ctx.destination);
      crack.start(now);

      // 2) Warm resonant hollow body thump
      const body = ctx.createOscillator();
      const bg = ctx.createGain();
      body.type = 'triangle';
      body.frequency.setValueAtTime(215, now);
      body.frequency.exponentialRampToValueAtTime(84, now + 0.18);
      bg.gain.setValueAtTime(0.075, now);
      bg.gain.exponentialRampToValueAtTime(0.0001, now + 0.21);
      body.connect(bg);
      bg.connect(ctx.destination);
      body.start(now);
      body.stop(now + 0.23);

      // 3) Cascading jewel-like ruby aril waterdrop pops across a warm Persian scale
      const arilFreqs = [659.25, 739.99, 880, 987.77, 1174.66, 1318.51];
      arilFreqs.forEach((base, idx) => {
        const start = now + 0.055 + idx * 0.048 + Math.random() * 0.025;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(base * 0.88, start);
        osc.frequency.exponentialRampToValueAtTime(base * 1.18, start + 0.07);
        osc.frequency.exponentialRampToValueAtTime(base, start + 0.24);
        const vol = 0.028 * (1 - idx * 0.08);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(vol, start + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.26);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.28);
      });
      return;
    }

    if (kind === 'seedPop') {
      const tones = [740, 880, 988, 1175, 1318, 1480];
      const base = tones[Math.floor(Math.random() * tones.length)] * (0.94 + Math.random() * 0.12);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(base * 0.82, now);
      osc.frequency.exponentialRampToValueAtTime(base * 1.24, now + 0.045);
      osc.frequency.exponentialRampToValueAtTime(base * 0.96, now + 0.14);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.026, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.17);
      return;
    }

    const presets: Record<Exclude<SoundKind, 'pomegranate' | 'seedPop'>, Array<[number, number, number, number, OscillatorType]>> = {
      tap: [[560, 440, 0.08, 0.015, 'sine']],
      candle: [
        [520, 760, 0.22, 0.022, 'sine'],
        [880, 1120, 0.2, 0.012, 'sine'],
      ],
      star: [
        [880, 1320, 0.26, 0.022, 'sine'],
        [1320, 1760, 0.22, 0.012, 'sine'],
      ],
      shuffle: [
        [660, 990, 0.12, 0.018, 'sine'],
        [990, 1320, 0.15, 0.014, 'sine'],
      ],
      success: [
        [520, 780, 0.14, 0.024, 'sine'],
        [780, 1040, 0.18, 0.02, 'sine'],
        [1040, 1560, 0.22, 0.016, 'sine'],
      ],
    };
    (presets[kind] || presets.tap).forEach(([from, to, duration, volume, type], i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = now + i * 0.045;
      osc.type = type;
      osc.frequency.setValueAtTime(from, start);
      osc.frequency.exponentialRampToValueAtTime(to, start + duration);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + 0.02);
    });
  } catch {
    // AudioContext unavailable in restricted environments
  }
}

export function spawnPomegranateBurst(originEl: HTMLElement | null): void {
  if (!originEl || typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const rect = originEl.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height * 0.5;
  const created: HTMLDivElement[] = [];

  for (let i = 0; i < 28; i++) {
    const angle = (Math.PI * 2 * i) / 28 + Math.random() * 0.35;
    const dist = 70 + Math.random() * 140;
    const size = 5 + Math.random() * 6;
    const dot = document.createElement('div');
    dot.className = 'seed-particle';
    dot.style.left = `${cx}px`;
    dot.style.top = `${cy}px`;
    dot.style.width = `${size}px`;
    dot.style.height = `${size * 1.15}px`;
    dot.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
    dot.style.setProperty('--ty', `${Math.sin(angle) * dist - 35}px`);
    dot.style.setProperty('--dur', `${650 + Math.random() * 600}ms`);
    document.body.appendChild(dot);
    created.push(dot);
  }
  window.setTimeout(() => {
    created.forEach((el) => el.remove());
  }, 1400);
}

export function spawnCelebrationConfetti(): void {
  if (typeof window === 'undefined') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const colors = ['#D6AE68', '#B82E46', '#F4EFE6', '#D6415C', '#7DA4B8'];
  const pieces: HTMLDivElement[] = [];
  for (let i = 0; i < 80; i++) {
    const p = document.createElement('div');
    p.className = 'confetti-piece';
    const w = 6 + Math.random() * 7;
    p.style.left = `${Math.random() * 100}vw`;
    p.style.width = `${w}px`;
    p.style.height = `${w * 0.55}px`;
    p.style.backgroundColor = colors[i % colors.length];
    p.style.borderRadius = '2px';
    p.style.setProperty('--drift', `${(Math.random() - 0.5) * 180}px`);
    p.style.setProperty('--dur', `${2600 + Math.random() * 2000}ms`);
    p.style.animationDelay = `${Math.random() * 600}ms`;
    document.body.appendChild(p);
    pieces.push(p);
  }
  window.setTimeout(() => {
    pieces.forEach((el) => el.remove());
  }, 5400);
}

export function speakPersian(text: string, onStateChange?: (speaking: boolean) => void): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false;
  }
  if (window.speechSynthesis.speaking) {
    window.speechSynthesis.cancel();
    onStateChange?.(false);
    return false;
  }
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = 'fa-IR';
  utterance.rate = 0.85;
  utterance.pitch = 0.96;
  const voices = window.speechSynthesis.getVoices();
  const faVoice =
    voices.find((v) => /^fa(-|$)/i.test(v.lang)) ||
    voices.find((v) => /persian|farsi/i.test(v.name));
  if (faVoice) utterance.voice = faVoice;
  utterance.onend = () => onStateChange?.(false);
  utterance.onerror = () => onStateChange?.(false);
  onStateChange?.(true);
  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopPersianSpeech(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1200);
}

export function loadStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}
