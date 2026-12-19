import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Loader2,
  Mic,
  Pause,
  Play,
  RefreshCw,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  NIGHT_STORIES,
  PERSIAN_PROVERBS,
  SHAHNAMEH_SECTIONS,
} from '../data/yaldaData';
import {
  fetchGanjoorShahnameh,
  fetchRecitationSyncMap,
  type GanjoorRecitation,
  type LiveShahnameh,
} from '../utils/ganjoorClient';
import { persianAmbientAudio } from '../utils/persianAmbientAudio';
import {
  registerRecitationStopper,
  stopOtherRecitations,
} from '../utils/recitationCoordinator';
import {
  playYaldaSound,
  speakPersian,
  stopPersianSpeech,
  toFa,
} from '../utils/yaldaHelpers';

interface LiteratureSectionProps {
  soundEnabled: boolean;
}

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '۰۰:۰۰';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${toFa(String(m).padStart(2, '0'))}:${toFa(String(s).padStart(2, '0'))}`;
}

export function LiteratureSection({ soundEnabled }: LiteratureSectionProps) {
  const [currentShahnameh, setCurrentShahnameh] = useState<LiveShahnameh>({
    title: SHAHNAMEH_SECTIONS[0].title,
    url: SHAHNAMEH_SECTIONS[0].url,
    verses: SHAHNAMEH_SECTIONS[0].verses.slice(0, 6),
    recitations: [],
    isLive: false,
  });
  const [loadingShahnameh, setLoadingShahnameh] = useState(false);

  // Audio recitation state (real human narrators + XML sync)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [selectedRecIdx, setSelectedRecIdx] = useState(0);
  const [syncMap, setSyncMap] = useState<Array<{ coupletIndex: number; timeSec: number }>>([]);
  const [audioStatus, setAudioStatus] = useState<'idle' | 'loading' | 'playing' | 'paused' | 'error'>('idle');
  const [audioTime, setAudioTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [activeCouplet, setActiveCouplet] = useState<number | null>(null);
  const [audioNotice, setAudioNotice] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const activeRecitation: GanjoorRecitation | null =
    currentShahnameh.recitations[selectedRecIdx] || null;

  const stopAll = useCallback(() => {
    stopPersianSpeech();
    setIsSpeaking(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setAudioStatus('idle');
    setAudioTime(0);
    setActiveCouplet(null);
    setAudioNotice(null);
    persianAmbientAudio.setDucked(false);
  }, []);

  useEffect(() => {
    const unregister = registerRecitationStopper('shahnameh', stopAll);
    return () => {
      unregister();
      stopAll();
    };
  }, [stopAll]);

  // Load initial audio-backed Shahnameh passage on mount
  useEffect(() => {
    let active = true;
    setLoadingShahnameh(true);
    fetchGanjoorShahnameh()
      .then((next) => {
        if (!active) return;
        setCurrentShahnameh(next);
        setSelectedRecIdx(0);
      })
      .catch(() => {
        // keep clean fallback
      })
      .finally(() => {
        if (active) setLoadingShahnameh(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Fetch XML millisecond karaoke sync map whenever selected narrator changes
  useEffect(() => {
    let active = true;
    setSyncMap([]);
    if (!activeRecitation) return;
    fetchRecitationSyncMap(activeRecitation, currentShahnameh.verses.length).then((map) => {
      if (active) setSyncMap(map);
    });
    return () => {
      active = false;
    };
  }, [activeRecitation, currentShahnameh.verses.length]);

  const nextShahnameh = async () => {
    stopAll();
    setAudioDuration(0);
    setLoadingShahnameh(true);
    playYaldaSound('tap', soundEnabled);
    try {
      const next = await fetchGanjoorShahnameh(currentShahnameh.url);
      setCurrentShahnameh(next);
      setSelectedRecIdx(0);
    } finally {
      setLoadingShahnameh(false);
    }
  };

  const handleAudioToggle = async () => {
    if (!activeRecitation) {
      if (isSpeaking) {
        stopAll();
        return;
      }
      stopOtherRecitations('shahnameh');
      const raw = `شاهنامهٔ فردوسی، ${currentShahnameh.title}. ${currentShahnameh.verses
        .map(([a, b]) => `${a}. ${b}`)
        .join('. ')}`;
      const started = speakPersian(raw, (speaking) => {
        setIsSpeaking(speaking);
        setAudioStatus(speaking ? 'playing' : 'idle');
        persianAmbientAudio.setDucked(speaking);
      });
      if (!started) {
        setAudioNotice('برای این بخش فایل صوتی موجود نیست و مرورگر نیز صدای فارسی ندارد.');
        persianAmbientAudio.setDucked(false);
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
      stopOtherRecitations('shahnameh');
      setAudioNotice(null);
      setAudioStatus('loading');
      persianAmbientAudio.setDucked(true);
      await el.play();
      setAudioStatus('playing');
    } catch {
      setAudioStatus('error');
      persianAmbientAudio.setDucked(false);
      setAudioNotice('پخش صوتی این راوی ممکن نشد؛ می‌توانید راوی دیگری را امتحان کنید.');
    }
  };

  const handleTimeUpdate = () => {
    const el = audioRef.current;
    if (!el) return;
    const t = el.currentTime;
    setAudioTime(t);
    if (syncMap.length > 0) {
      let current: number | null = null;
      for (const point of syncMap) {
        if (t >= point.timeSec) current = point.coupletIndex;
        else break;
      }
      setActiveCouplet(current);
    }
  };

  const handleCoupletClick = async (idx: number) => {
    if (!activeRecitation || !audioRef.current) return;
    const target = syncMap.find((s) => s.coupletIndex === idx);
    if (!target) return;
    audioRef.current.currentTime = Math.max(0, target.timeSec);
    setActiveCouplet(idx);
    if (audioStatus !== 'playing') {
      try {
        stopOtherRecitations('shahnameh');
        persianAmbientAudio.setDucked(true);
        await audioRef.current.play();
        setAudioStatus('playing');
      } catch {
        // ignore gesture block
      }
    }
  };

  const progressPct = audioDuration > 0 ? Math.min(100, (audioTime / audioDuration) * 100) : 0;

  return (
    <>
      {/* Shahnameh Reading & Listening Stage */}
      <section
        id="shahnameh"
        aria-labelledby="shahnameh-title"
        className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8 bg-[#0B101C]/70"
      >
        {activeRecitation && (
          <audio
            ref={audioRef}
            key={activeRecitation.mp3Url}
            src={activeRecitation.mp3Url}
            muted={isMuted}
            preload="none"
            onLoadedMetadata={(e) => setAudioDuration(e.currentTarget.duration || 0)}
            onTimeUpdate={handleTimeUpdate}
            onEnded={() => {
              setAudioStatus('idle');
              setActiveCouplet(null);
              setAudioTime(0);
              persianAmbientAudio.setDucked(false);
            }}
            onError={() => {
              setAudioStatus('error');
              persianAmbientAudio.setDucked(false);
              setAudioNotice('بارگذاری فایل صوتی این راوی انجام نشد؛ راوی دیگری را انتخاب کنید.');
            }}
          />
        )}

        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center">
          <p className="text-xs text-[#D6AE68] mb-3">۰۴ · از دفتر حماسه</p>
          <h2
            id="shahnameh-title"
            className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-4"
          >
            چند بیت شاهنامه
          </h2>
          <p className="text-sm sm:text-base text-[#B7B0A3] max-w-xl mx-auto mb-10 leading-relaxed">
            هر بار چند بیت از شاهنامهٔ فردوسی را بخوانید یا با صدای راویان فارسی گوش دهید.
          </p>

          {/* Integrated Shahnameh Audio Recitation Deck */}
          <div className="max-w-2xl mx-auto mb-8 p-4 rounded-xl bg-[#0F1523]/90 border border-[#F4EFE6]/10 space-y-3 text-right">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleAudioToggle}
                  disabled={loadingShahnameh}
                  className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 ${
                    audioStatus === 'playing' || isSpeaking
                      ? 'bg-[#D6AE68] text-[#090D16] hover:bg-[#E2BF7D]'
                      : 'bg-[#B82E46] text-[#F4EFE6] hover:bg-[#D6415C]'
                  }`}
                >
                  {audioStatus === 'loading' ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : audioStatus === 'playing' || isSpeaking ? (
                    activeRecitation ? (
                      <Pause className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <VolumeX className="w-4 h-4" aria-hidden="true" />
                    )
                  ) : activeRecitation ? (
                    <Play className="w-4 h-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {audioStatus === 'playing' || isSpeaking
                      ? 'مکث دکلمه'
                      : audioStatus === 'paused'
                      ? 'ادامهٔ دکلمه'
                      : 'شنیدن دکلمهٔ شاهنامه'}
                  </span>
                </button>

                {(audioStatus !== 'idle' || isSpeaking) && (
                  <button
                    type="button"
                    onClick={stopAll}
                    aria-label="توقف کامل پخش شاهنامه"
                    className="w-11 h-11 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6415C] text-[#B7B0A3] hover:text-[#F4EFE6] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Square className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}

                {activeRecitation && (
                  <button
                    type="button"
                    aria-pressed={isMuted}
                    aria-label={isMuted ? 'وصل کردن صدای شاهنامه' : 'بی‌صدا کردن شاهنامه'}
                    onClick={() => {
                      setIsMuted((prev) => {
                        const next = !prev;
                        if (audioRef.current) audioRef.current.muted = next;
                        return next;
                      });
                    }}
                    className={`w-11 h-11 rounded-lg border inline-flex items-center justify-center transition-colors cursor-pointer ${
                      isMuted
                        ? 'border-[#D6AE68]/70 bg-[#1B263B] text-[#D6AE68]'
                        : 'border-[#F4EFE6]/15 text-[#B7B0A3] hover:text-[#F4EFE6] hover:border-[#D6AE68]/50'
                    }`}
                  >
                    {isMuted ? (
                      <VolumeX className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                )}
              </div>

              {currentShahnameh.recitations.length > 0 && (
                <div className="flex items-center gap-2 text-xs">
                  <Mic className="w-3.5 h-3.5 text-[#D6AE68] shrink-0" aria-hidden="true" />
                  <label htmlFor="shahnameh-narrator" className="sr-only">
                    انتخاب راوی شاهنامه
                  </label>
                  <select
                    id="shahnameh-narrator"
                    value={selectedRecIdx}
                    onChange={(e) => {
                      stopAll();
                      setSelectedRecIdx(Number(e.target.value));
                      setAudioDuration(0);
                    }}
                    className="h-11 px-3 rounded-lg bg-[#090D16] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-xs text-[#F4EFE6] max-w-[190px]"
                  >
                    {currentShahnameh.recitations.map((r, i) => (
                      <option key={r.id} value={i}>
                        {r.audioArtist}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            {activeRecitation && (
              <div className="flex items-center gap-3">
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

            <p className="text-xs text-[#8E887C] leading-relaxed">
              {activeRecitation
                ? syncMap.length > 0
                  ? `با صدای ${activeRecitation.audioArtist} · برای پرش به هر بیت، روی آن بزنید`
                  : `با صدای ${activeRecitation.audioArtist} · برای این راوی همگام‌سازی بیت‌به‌بیت ثبت نشده است`
                : 'برای خوانش صوتی می‌توانید از دکمهٔ بالا (صدای مرورگر) استفاده کنید.'}
            </p>

            {audioNotice && (
              <p role="status" className="text-xs text-[#D6AE68] leading-relaxed">
                {audioNotice}
              </p>
            )}
          </div>

          <div
            aria-live="polite"
            className="border-t border-b border-[#D6AE68]/25 py-10 sm:py-14 mb-8 min-h-[260px] flex flex-col justify-center"
          >
            {loadingShahnameh ? (
              <div className="flex items-center justify-center gap-3 text-[#B7B0A3]">
                <Loader2 className="w-5 h-5 animate-spin text-[#D6AE68]" aria-hidden="true" />
                <span className="text-sm">در حال گشودن برگ تازه‌ای از شاهنامه…</span>
              </div>
            ) : (
              <>
                <p className="text-xs text-[#D6AE68] mb-6 max-w-2xl mx-auto leading-relaxed">
                  فردوسی · شاهنامه · {currentShahnameh.title}
                </p>
                <div className="font-poetry text-xl sm:text-2xl lg:text-[28px] leading-[2.2] text-[#F4EFE6] space-y-2">
                  {currentShahnameh.verses.map(([a, b], idx) => {
                    const isActive = activeCouplet === idx;
                    const canSeek = syncMap.some((s) => s.coupletIndex === idx);
                    return (
                      <div
                        key={idx}
                        onClick={() => canSeek && handleCoupletClick(idx)}
                        className={`max-w-3xl mx-auto px-4 py-2 rounded-xl border transition-colors ${
                          canSeek ? 'cursor-pointer' : ''
                        } ${
                          isActive
                            ? 'bg-[#1A243A] border-[#D6AE68]/45 text-[#F8E7C0]'
                            : canSeek
                            ? 'border-transparent hover:bg-[#141C2E]/70 text-[#F4EFE6]'
                            : 'border-transparent text-[#F4EFE6]'
                        }`}
                      >
                        <p>{a}</p>
                        <p className={isActive ? 'text-[#F8E7C0]' : 'text-[#E6DAC2]'}>{b}</p>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={loadingShahnameh}
              onClick={nextShahnameh}
              className="px-5 py-2.5 rounded-lg bg-[#141C2E] hover:bg-[#1E2942] border border-[#F4EFE6]/15 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>گزیدهٔ دیگر</span>
            </button>
          </div>
        </div>
      </section>

      {/* Stories & Proverbs Editorial Magazine */}
      <section
        id="night-stories"
        aria-labelledby="stories-title"
        className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-xs text-[#D6AE68] mb-3">قصه‌ای برای امشب</p>
            <h2
              id="stories-title"
              className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-3"
            >
              چراغ قصه را روشن کن
            </h2>
            <p className="text-base text-[#B7B0A3] leading-[1.85]">
              حکایت‌های کوتاه از گلستان سعدی و مثنوی؛ برای خواندن آرام و بلندخوانی کنار هم.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-12">
            {NIGHT_STORIES.map((story) => (
              <article
                key={story.id}
                className="flex flex-col pt-6 border-t border-[#F4EFE6]/15"
              >
                <p className="text-xs text-[#B7B0A3] mb-3 flex items-center gap-2">
                  <span className="text-[#D6AE68] tabular-nums">{story.indexLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{story.source}</span>
                </p>
                <h3 className="font-poetry text-2xl font-bold text-[#F4EFE6] mb-4">
                  {story.title}
                </h3>
                <p className="text-sm sm:text-[15px] text-[#D5CFC3] leading-[1.95] mb-5 flex-1">
                  {story.summary}
                </p>
                {story.verse ? (
                  <blockquote className="font-poetry text-lg text-[#E8DFCE] leading-[1.9] py-4 mt-2 border-t border-b border-[#F4EFE6]/8">
                    {story.verse[0]}
                    <br />
                    {story.verse[1]}
                  </blockquote>
                ) : (
                  <div className="py-4 mt-2 border-t border-b border-[#F4EFE6]/8 text-xs text-[#8E887C] leading-[1.9]">
                    حکایت کوتاه منثور · مناسب برای بلندخوانی در جمع شب یلدا
                  </div>
                )}
              </article>
            ))}
          </div>

          {/* Persian Proverbs Ledger */}
          <div id="yalda-proverbs" className="mt-24 pt-16 border-t border-[#F4EFE6]/10">
            <div className="max-w-2xl mb-10">
              <p className="text-xs text-[#D6AE68] mb-2">حافظهٔ زبان</p>
              <h3 className="font-poetry text-3xl sm:text-4xl font-bold text-[#F4EFE6] mb-3">
                چند مثل برای شب بلند
              </h3>
              <p className="text-sm text-[#B7B0A3] leading-[1.85]">
                چهار مثل فارسی برای مکث، قصه‌گویی و گفت‌وگو در جمع؛ برگرفته از گنجینهٔ زبان فارسی.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 divide-y md:divide-y-0 border-t border-[#F4EFE6]/10">
              {PERSIAN_PROVERBS.map((item, idx) => (
                <div
                  key={idx}
                  className="py-7 border-b border-[#F4EFE6]/10 flex flex-col justify-between gap-2"
                >
                  <p className="text-xs text-[#8E887C]">مثل فارسی · {item.theme}</p>
                  <p className="font-poetry text-2xl sm:text-[26px] text-[#F4EFE6]">
                    «{item.proverb}»
                  </p>
                  <p className="text-sm text-[#B7B0A3] leading-[1.85] max-w-lg">
                    {item.reflection}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
