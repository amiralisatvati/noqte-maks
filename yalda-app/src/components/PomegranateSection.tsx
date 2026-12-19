import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Loader2,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Square,
} from 'lucide-react';
import { HAFEZ_GHAZALS, POMEGRANATE_OPEN_COUPLET, YALDA_IMAGES } from '../data/yaldaData';
import { ShareFaalModal } from './ShareFaalModal';
import { copyTextSafely } from '../utils/shareHelper';
import { addFaalHistoryEntry } from '../utils/faalHistoryStore';
import {
  fetchGanjoorFaal,
  fromFallbackPoem,
  pickRandomFallbackFaal,
  type GanjoorRecitation,
  type LiveFaalPoem,
} from '../utils/ganjoorClient';
import { persianAmbientAudio } from '../utils/persianAmbientAudio';
import {
  registerRecitationStopper,
  stopOtherRecitations,
} from '../utils/recitationCoordinator';
import {
  downloadTextFile,
  playYaldaSound,
  spawnPomegranateBurst,
  stopPersianSpeech,
  toFa,
} from '../utils/yaldaHelpers';

interface PomegranateSectionProps {
  soundEnabled: boolean;
  onAfterShare?: (label: string) => void;
}

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '۰۰:۰۰';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${toFa(String(m).padStart(2, '0'))}:${toFa(String(s).padStart(2, '0'))}`;
}

export function PomegranateSection({ soundEnabled, onAfterShare }: PomegranateSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedPoem, setSelectedPoem] = useState<LiveFaalPoem>(() =>
    fromFallbackPoem(HAFEZ_GHAZALS[0])
  );
  const [selectedRecIdx, setSelectedRecIdx] = useState(0);
  const [audioStatus, setAudioStatus] = useState<'idle' | 'loading' | 'playing' | 'paused' | 'error'>('idle');
  const [audioTime, setAudioTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);

  const imageTriggerRef = useRef<HTMLButtonElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playIntentRef = useRef(0);

  const activeRecitation: GanjoorRecitation | null =
    selectedPoem.recitations[selectedRecIdx] || null;

  const stopAudio = useCallback(() => {
    playIntentRef.current += 1;
    stopPersianSpeech();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setAudioStatus('idle');
    setAudioTime(0);
    setAudioNotice(null);
    persianAmbientAudio.setDucked(false);
  }, []);

  useEffect(() => {
    const unregister = registerRecitationStopper('pomegranate', stopAudio);
    return () => {
      unregister();
      stopAudio();
    };
  }, [stopAudio]);

  const speakFallback = useCallback((poem: LiveFaalPoem): boolean => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setAudioNotice('فایل صوتی برای این غزل در دسترس نیست.');
      return false;
    }
    const voices = window.speechSynthesis.getVoices();
    const faVoice =
      voices.find((v) => /^fa(-|$)/i.test(v.lang)) ||
      voices.find((v) => /persian|farsi/i.test(v.name));
    if (!faVoice) {
      setAudioNotice('برای این غزل خوانش صوتی ثبت نشده و صدای فارسی روی مرورگر نصب نیست.');
      return false;
    }
    const text = poem.couplets
      .slice(0, 4)
      .map((c) => `${c.first}. ${c.second}`)
      .join('. ');
    const utter = new SpeechSynthesisUtterance(text);
    utter.voice = faVoice;
    utter.lang = faVoice.lang || 'fa-IR';
    utter.rate = 0.85;
    utter.onend = () => stopAudio();
    utter.onerror = () => stopAudio();
    stopOtherRecitations('pomegranate');
    persianAmbientAudio.setDucked(true);
    setAudioStatus('playing');
    setAudioNotice('در حال بلندخوانی ابیات انار با صدای مرورگر…');
    window.speechSynthesis.speak(utter);
    return true;
  }, [stopAudio]);

  const startRecitationForPoem = useCallback(
    async (poem: LiveFaalPoem, recIdx = 0) => {
      const intentId = ++playIntentRef.current;
      stopOtherRecitations('pomegranate');
      stopPersianSpeech();
      setAudioNotice(null);
      setAudioTime(0);
      setAudioDuration(0);

      const rec = poem.recitations[recIdx];
      if (!rec) {
        speakFallback(poem);
        return;
      }

      const el = audioRef.current;
      if (!el) return;

      try {
        setAudioStatus('loading');
        el.src = rec.mp3Url;
        el.load();
        persianAmbientAudio.setDucked(true);
        await el.play();
        if (playIntentRef.current === intentId) {
          setAudioStatus('playing');
        }
      } catch {
        if (playIntentRef.current !== intentId) return;
        persianAmbientAudio.setDucked(false);
        setAudioStatus('paused');
        setAudioNotice('برای شنیدن دکلمهٔ این غزل، دکمهٔ «شنیدن دکلمه» را بزنید.');
      }
    },
    [speakFallback]
  );

  const loadNewPoemAndRecite = async (autoPlay: boolean) => {
    stopAudio();
    setLoading(true);
    let nextPoem: LiveFaalPoem;
    try {
      nextPoem = await fetchGanjoorFaal();
    } catch {
      nextPoem = pickRandomFallbackFaal(selectedPoem.id);
    }
    setSelectedPoem(nextPoem);
    setSelectedRecIdx(0);
    setLoading(false);
    addFaalHistoryEntry({
      guest: 'آیین انار',
      poem: nextPoem,
      source: 'pomegranate',
    });

    if (autoPlay) {
      await startRecitationForPoem(nextPoem, 0);
    }
  };

  const handleOpen = async () => {
    if (!isOpen) {
      setIsOpen(true);
      playYaldaSound('pomegranate', soundEnabled);
      spawnPomegranateBurst(imageTriggerRef.current);
      // Light unlock inside direct user click gesture so async MP3 autoplay works reliably
      if (audioRef.current) {
        audioRef.current.muted = false;
      }
      await loadNewPoemAndRecite(true);
    } else {
      stopAudio();
      setIsOpen(false);
      playYaldaSound('tap', soundEnabled);
    }
  };

  const handleAnother = async () => {
    playYaldaSound('pomegranate', soundEnabled);
    spawnPomegranateBurst(imageTriggerRef.current);
    await loadNewPoemAndRecite(true);
  };

  const handleToggleAudio = async () => {
    if (!activeRecitation) {
      if (audioStatus === 'playing') {
        stopAudio();
      } else {
        speakFallback(selectedPoem);
      }
      return;
    }

    const el = audioRef.current;
    if (!el) return;

    if (audioStatus === 'playing') {
      el.pause();
      setAudioStatus('paused');
      persianAmbientAudio.setDucked(false);
      return;
    }

    try {
      stopOtherRecitations('pomegranate');
      setAudioNotice(null);
      setAudioStatus('loading');
      if (el.src !== activeRecitation.mp3Url) {
        el.src = activeRecitation.mp3Url;
        el.load();
      }
      persianAmbientAudio.setDucked(true);
      await el.play();
      setAudioStatus('playing');
    } catch {
      setAudioStatus('error');
      persianAmbientAudio.setDucked(false);
      setAudioNotice('پخش صوتی این راوی ممکن نشد؛ می‌توانید راوی دیگری را انتخاب کنید.');
    }
  };

  const formatResult = () => {
    const text = selectedPoem.couplets.map((c) => `${c.first}\n${c.second}`).join('\n\n');
    return [
      'فال انار یلدایی · نقطه‌مکث',
      `حافظ · ${selectedPoem.title}`,
      text,
      `برداشت ادبی:\n${selectedPoem.interpretation}`,
    ].join('\n\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextSafely(formatResult());
    if (ok) {
      setCopied(true);
      playYaldaSound('success', soundEnabled);
      window.setTimeout(() => setCopied(false), 2000);
      onAfterShare?.('متن فال انار برای ارسال کپی شد');
    } else {
      downloadTextFile('faal-anar-noqte-maks.txt', formatResult());
      onAfterShare?.('فایل متن فال انار ذخیره شد');
    }
  };

  const progressPct = audioDuration > 0 ? Math.min(100, (audioTime / audioDuration) * 100) : 0;

  return (
    <section
      id="pomegranate-section"
      aria-labelledby="pomegranate-title"
      className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8"
    >
      {/* Persistent audio element unlocked on pomegranate open gesture */}
      <audio
        ref={audioRef}
        preload="none"
        onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration || 0)}
        onTimeUpdate={(e) => setAudioTime(e.currentTarget.currentTime)}
        onEnded={() => {
          setAudioStatus('idle');
          setAudioTime(0);
          persianAmbientAudio.setDucked(false);
        }}
        onError={() => {
          if (!activeRecitation || !isOpen) return;
          setAudioStatus('error');
          persianAmbientAudio.setDucked(false);
          setAudioNotice('بارگذاری فایل صوتی این راوی انجام نشد؛ راوی دیگری را امتحان کنید.');
        }}
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Editorial Pomegranate Interactive Trigger */}
          <div className="lg:col-span-5 flex flex-col">
            <button
              ref={imageTriggerRef}
              type="button"
              onClick={handleOpen}
              aria-expanded={isOpen}
              aria-label={isOpen ? 'بستن انار' : 'باز کردن انار و شنیدن بیت شب'}
              className={`group relative flex-1 min-h-[320px] sm:min-h-[400px] w-full overflow-hidden rounded-xl border border-[#F4EFE6]/12 bg-[#0F1523] text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE68] ${isOpen ? "pomegranate-trigger-open" : ""}`}
            >
              <img
                src={YALDA_IMAGES.pomegranateMacro}
                alt="انار سرخ گشوده‌شده در نور شمع"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-transform duration-500 ${
                  isOpen ? 'scale-105 brightness-90' : 'group-hover:scale-105'
                }`}
              />
              {isOpen && (
                <div className="pomegranate-laugh-overlay" aria-hidden="true">
                  <div className="pomegranate-laugh-face">
                    <svg viewBox="0 0 120 88" role="presentation">
                      <circle className="pomegranate-laugh-cheek" cx="27" cy="51" r="8" />
                      <circle className="pomegranate-laugh-cheek" cx="93" cy="51" r="8" />
                      <ellipse className="pomegranate-laugh-eye" cx="43" cy="34" rx="4" ry="5" />
                      <ellipse className="pomegranate-laugh-eye" cx="77" cy="34" rx="4" ry="5" />
                      <path className="pomegranate-laugh-mouth" d="M36 49 Q60 78 84 49" />
                    </svg>
                    <span>هاها! نیت کن</span>
                  </div>
                </div>
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#090D16]/90 via-[#090D16]/20 to-transparent"
              />
              <div className="absolute bottom-0 inset-x-0 p-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-[#D6AE68] mb-1">
                    {isOpen
                      ? audioStatus === 'playing'
                        ? 'انار گشوده شد · در حال خوانش'
                        : 'انار گشوده شد'
                      : 'برای گشودن انار لمس کن'}
                  </p>
                  <p className="font-poetry text-xl text-[#F4EFE6]">
                    یک دانه، یک آرزو، یک بیت
                  </p>
                </div>
                <span className="text-xs text-[#F4EFE6]/80 border-b border-[#D6AE68]/60 pb-0.5 whitespace-nowrap shrink-0">
                  {isOpen ? 'بستن' : 'گشودن'}
                </span>
              </div>
            </button>
          </div>

          {/* Copy & Poem Reveal */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs text-[#D6AE68] mb-3">۰۱ · آیین انار</p>
            <h2
              id="pomegranate-title"
              className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-4"
            >
              انار را باز کن
            </h2>
            <p className="text-base text-[#B7B0A3] leading-[1.9] max-w-xl mb-8">
              برای شروع، روی انار بزن. دانه‌ها که پیدا شوند، غزلی از دیوان حافظ باز می‌شود و خوانش صوتی‌اش آغاز خواهد شد.
            </p>

            {!isOpen ? (
              <div className="border-t border-b border-[#F4EFE6]/10 py-8 mb-8">
                <p className="font-poetry text-2xl sm:text-[26px] leading-[1.9] text-[#F4EFE6]/90 mb-3">
                  {POMEGRANATE_OPEN_COUPLET.line1}
                  <br />
                  {POMEGRANATE_OPEN_COUPLET.line2}
                </p>
                <p className="text-xs text-[#B7B0A3]">
                  {POMEGRANATE_OPEN_COUPLET.label}
                </p>
              </div>
            ) : loading ? (
              <div className="border-t border-b border-[#D6AE68]/30 py-14 min-h-[260px] mb-8 flex items-center gap-3 text-[#B7B0A3]">
                <Loader2 className="w-5 h-5 animate-spin text-[#D6AE68]" aria-hidden="true" />
                <span className="text-sm">دانه‌ها که پیدا شدند، غزل حافظ باز و خوانده می‌شود…</span>
              </div>
            ) : (
              <div
                aria-live="polite"
                className="border-t border-b border-[#D6AE68]/30 py-7 mb-8 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B7B0A3]">
                  <span className="text-[#D6AE68]">
                    حافظ · {selectedPoem.title}
                  </span>
                  {activeRecitation && (
                    <span className="text-[#8E887C]">
                      با صدای {activeRecitation.audioArtist}
                    </span>
                  )}
                </div>

                {/* Inline Recitation Deck */}
                <div className="p-3.5 rounded-xl bg-[#0F1523]/90 border border-[#F4EFE6]/10 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleToggleAudio}
                        className={`px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                          audioStatus === 'playing'
                            ? 'bg-[#D6AE68] text-[#090D16] hover:bg-[#E2BF7D]'
                            : 'bg-[#B82E46] text-[#F4EFE6] hover:bg-[#D6415C]'
                        }`}
                      >
                        {audioStatus === 'loading' ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        ) : audioStatus === 'playing' ? (
                          <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {audioStatus === 'playing'
                            ? 'مکث دکلمه'
                            : audioStatus === 'paused'
                            ? 'ادامهٔ دکلمه'
                            : 'شنیدن دکلمه'}
                        </span>
                      </button>

                      {audioStatus !== 'idle' && (
                        <button
                          type="button"
                          onClick={stopAudio}
                          aria-label="توقف کامل دکلمه"
                          className="w-8 h-8 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6415C] text-[#B7B0A3] hover:text-[#F4EFE6] inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <Square className="w-3 h-3" aria-hidden="true" />
                        </button>
                      )}
                    </div>

                    {selectedPoem.recitations.length > 1 && (
                      <div className="flex items-center gap-1.5 text-xs">
                        <Mic className="w-3.5 h-3.5 text-[#D6AE68] shrink-0" aria-hidden="true" />
                        <label htmlFor="pomegranate-narrator" className="sr-only">
                          انتخاب راوی
                        </label>
                        <select
                          id="pomegranate-narrator"
                          value={selectedRecIdx}
                          onChange={(e) => {
                            const nextIdx = Number(e.target.value);
                            setSelectedRecIdx(nextIdx);
                            startRecitationForPoem(selectedPoem, nextIdx);
                          }}
                          className="h-8 px-2.5 rounded-lg bg-[#090D16] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-xs text-[#F4EFE6] max-w-[165px]"
                        >
                          {selectedPoem.recitations.map((r, i) => (
                            <option key={r.id} value={i}>
                              {r.audioArtist}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {activeRecitation && (
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs text-[#8E887C] tabular-nums w-11 text-left">
                        {formatClock(audioTime)}
                      </span>
                      <div
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={Math.round(audioDuration || 100)}
                        aria-valuenow={Math.round(audioTime)}
                        onClick={(e) => {
                          if (!audioRef.current || !audioDuration) return;
                          const rect = e.currentTarget.getBoundingClientRect();
                          const ratio = Math.max(0, Math.min(1, (rect.right - e.clientX) / rect.width));
                          audioRef.current.currentTime = ratio * audioDuration;
                        }}
                        className="flex-1 h-1.5 rounded-full bg-[#1E2942] overflow-hidden cursor-pointer"
                      >
                        <div
                          className="h-full bg-[#D6AE68] transition-all duration-150"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <span className="text-xs text-[#8E887C] tabular-nums w-11">
                        {audioDuration > 0 ? formatClock(audioDuration) : '--:--'}
                      </span>
                    </div>
                  )}

                  {audioNotice && (
                    <p role="status" className="text-xs text-[#D6AE68] leading-relaxed">
                      {audioNotice}
                    </p>
                  )}
                </div>

                <div className="font-poetry text-xl sm:text-2xl leading-[2.1] text-[#F4EFE6] space-y-3">
                  {selectedPoem.couplets.slice(0, 4).map((c, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-0.5">
                      <p>{c.first}</p>
                      <p className="sm:text-left text-[#E8DFCE]">{c.second}</p>
                    </div>
                  ))}
                </div>

                <div className="pt-5 border-t border-[#F4EFE6]/10">
                  <p className="text-xs text-[#D6AE68] mb-2">برداشت ادبی نقطه‌مکث</p>
                  <p className="text-sm leading-[1.95] text-[#D5CFC3] max-w-2xl">
                    {selectedPoem.interpretation}
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleOpen}
                className="px-6 py-2.5 rounded-lg bg-[#B82E46] hover:bg-[#D6415C] text-[#F4EFE6] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isOpen ? 'بستن انار' : 'گشودن انار'}
              </button>

              {isOpen && (
                <>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleAnother}
                    className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>بیت دیگری</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShareOpen(true);
                      playYaldaSound('tap', soundEnabled);
                    }}
                    className="px-4 py-2.5 rounded-lg bg-[#1E3348] hover:bg-[#26425E] border border-[#7DA4B8]/40 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Share2 className="w-4 h-4 text-[#9FD0E8]" aria-hidden="true" />
                    <span>اینستا و تلگرام</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copied ? <Check className="w-4 h-4 text-[#D6AE68]" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'کپی شد' : 'کپی فال'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      downloadTextFile('faal-anar-noqte-maks.txt', formatResult());
                      onAfterShare?.('فایل متن فال انار ذخیره شد');
                    }}
                    className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>دانلود متن (.txt)</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <ShareFaalModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        poem={selectedPoem}
        soundEnabled={soundEnabled}
        onAfterShare={onAfterShare}
      />
    </section>
  );
}
