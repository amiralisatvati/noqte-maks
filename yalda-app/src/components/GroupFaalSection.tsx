import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  History,
  ImagePlus,
  Loader2,
  Maximize2,
  MessageSquareText,
  Mic,
  Pause,
  Play,
  Plus,
  Share2,
  Shuffle,
  Square,
  Trash2,
  UserRound,
  X,
} from 'lucide-react';
import { HAFEZ_GHAZALS, SAADI_COMPLETE_GHAZAL, YALDA_IMAGES } from '../data/yaldaData';
import { ShareFaalModal } from './ShareFaalModal';
import { copyTextSafely } from '../utils/shareHelper';
import {
  fetchGanjoorFaal,
  fetchRecitationSyncMap,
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
import { useBodyScrollLock } from '../utils/useBodyScrollLock';
import {
  addFaalHistoryEntry,
  clearFaalHistory,
  subscribeFaalHistory,
  type FaalHistoryEntry,
} from '../utils/faalHistoryStore';
import {
  downloadTextFile,
  playYaldaSound,
  stopPersianSpeech,
  toFa,
} from '../utils/yaldaHelpers';

export interface FaalToCardPayload {
  recipient: string;
  line1: string;
  line2: string;
  poet: string;
}

interface GroupFaalSectionProps {
  soundEnabled: boolean;
  onSendToCard: (payload: FaalToCardPayload) => void;
  onAfterShare?: (label: string) => void;
}

const DEFAULT_GUESTS = ['مهمان اول', 'مهمان دوم', 'مهمان سوم'];

function formatClock(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '۰۰:۰۰';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${toFa(String(m).padStart(2, '0'))}:${toFa(String(s).padStart(2, '0'))}`;
}

export function GroupFaalSection({
  soundEnabled,
  onSendToCard,
  onAfterShare,
}: GroupFaalSectionProps) {
  const [guests, setGuests] = useState<string[]>(DEFAULT_GUESTS);
  const [guestInput, setGuestInput] = useState('');
  const [intention, setIntention] = useState('');
  const [turnIndex, setTurnIndex] = useState(0);

  const [currentPoem, setCurrentPoem] = useState<LiveFaalPoem>(() =>
    fromFallbackPoem(HAFEZ_GHAZALS[0])
  );
  const [loadingFaal, setLoadingFaal] = useState(false);
  const [showMeanings, setShowMeanings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<FaalHistoryEntry[]>([]);

  useEffect(() => {
    return subscribeFaalHistory(setHistory);
  }, []);

  // Audio recitation state (Ganjoor MP3 + XML sync)
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [selectedRecIdx, setSelectedRecIdx] = useState(0);
  const [syncMap, setSyncMap] = useState<Array<{ coupletIndex: number; timeSec: number }>>([]);
  const [audioStatus, setAudioStatus] = useState<'idle' | 'loading' | 'playing' | 'paused' | 'error'>('idle');
  const [audioTime, setAudioTime] = useState(0);
  const [audioDuration, setAudioDuration] = useState(0);
  const [activeCouplet, setActiveCouplet] = useState<number | null>(null);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  // Modals & UI
  const [readingMode, setReadingMode] = useState(false);
  const [saadiModalOpen, setSaadiModalOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [fontSize, setFontSize] = useState(26);
  const [copied, setCopied] = useState(false);

  const activeRecitation: GanjoorRecitation | null =
    currentPoem.recitations[selectedRecIdx] || null;
  const currentGuest = guests[turnIndex % Math.max(1, guests.length)] || 'مهمان شب';

  useBodyScrollLock(readingMode || showHistory || saadiModalOpen);

  const stopAudio = useCallback(() => {
    stopPersianSpeech();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setAudioStatus('idle');
    setAudioTime(0);
    setActiveCouplet(null);
    setSpeechNotice(null);
    persianAmbientAudio.setDucked(false);
  }, []);

  useEffect(() => registerRecitationStopper('group-faal', stopAudio), [stopAudio]);

  // Load initial live Ganjoor Faal on mount so user gets a real Ganjoor ghazal + audio right away
  useEffect(() => {
    let active = true;
    const ctrl = new AbortController();
    setLoadingFaal(true);
    fetchGanjoorFaal(ctrl.signal)
      .then((poem) => {
        if (!active) return;
        setCurrentPoem(poem);
        setSelectedRecIdx(0);
      })
      .catch(() => {
        // Keep clean initial fallback
      })
      .finally(() => {
        if (active) setLoadingFaal(false);
      });

    return () => {
      active = false;
      ctrl.abort();
      stopAudio();
    };
  }, [stopAudio]);

  // Fetch XML millisecond karaoke sync map whenever selected Ganjoor narrator changes
  useEffect(() => {
    let active = true;
    setSyncMap([]);
    if (!activeRecitation) return;

    fetchRecitationSyncMap(activeRecitation, currentPoem.couplets.length).then((map) => {
      if (active) setSyncMap(map);
    });

    return () => {
      active = false;
    };
  }, [activeRecitation, currentPoem.couplets.length]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setReadingMode(false);
        setSaadiModalOpen(false);
        setShowHistory(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const recordHistory = (guestName: string, poem: LiveFaalPoem, intentText: string) => {
    addFaalHistoryEntry({
      guest: guestName,
      poem,
      intention: intentText,
      source: 'group',
    });
  };

  const drawGanjoorFaal = async (advanceTurn: boolean) => {
    stopAudio();
    setLoadingFaal(true);
    setSpeechNotice(null);

    const nextGuestIndex =
      advanceTurn && guests.length > 0 ? (turnIndex + 1) % guests.length : turnIndex;
    const guestForThisDraw = guests[nextGuestIndex % Math.max(1, guests.length)] || 'مهمان شب';
    if (advanceTurn && guests.length > 0) {
      setTurnIndex(nextGuestIndex);
    }

    try {
      const livePoem = await fetchGanjoorFaal();
      setCurrentPoem(livePoem);
      setSelectedRecIdx(0);
      recordHistory(guestForThisDraw, livePoem, intention);
      if (advanceTurn) setIntention('');
      playYaldaSound('shuffle', soundEnabled);
    } catch {
      const fallback = pickRandomFallbackFaal(currentPoem.id);
      setCurrentPoem(fallback);
      setSelectedRecIdx(0);
      recordHistory(guestForThisDraw, fallback, intention);
      setSpeechNotice('اتصال زنده موقتاً برقرار نشد؛ یک غزل از گنجینهٔ آفلاین نمایش داده شد.');
      playYaldaSound('shuffle', soundEnabled);
    } finally {
      setLoadingFaal(false);
    }
  };

  const handleAudioToggle = async () => {
    if (!activeRecitation) {
      // Fall back to browser speech synthesis if poem has no audio recording
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        setSpeechNotice('برای این غزل فایل صوتی ثبت نشده است.');
        return;
      }
      if (window.speechSynthesis.speaking) {
        stopAudio();
        return;
      }
      const voices = window.speechSynthesis.getVoices();
      const faVoice =
        voices.find((v) => /^fa(-|$)/i.test(v.lang)) ||
        voices.find((v) => /persian|farsi/i.test(v.name));
      if (!faVoice) {
        setSpeechNotice('فایل صوتی برای این غزل موجود نیست و صدای فارسی نیز روی مرورگر نصب نشده است.');
        return;
      }
      stopOtherRecitations('group-faal');
      const text = currentPoem.couplets.map((c) => `${c.first}. ${c.second}`).join('. ');
      const utter = new SpeechSynthesisUtterance(text);
      utter.voice = faVoice;
      utter.lang = faVoice.lang || 'fa-IR';
      utter.rate = 0.85;
      utter.onend = () => stopAudio();
      utter.onerror = () => stopAudio();
      persianAmbientAudio.setDucked(true);
      setAudioStatus('playing');
      window.speechSynthesis.speak(utter);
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
      stopOtherRecitations('group-faal');
      setSpeechNotice(null);
      setAudioStatus('loading');
      persianAmbientAudio.setDucked(true);
      await el.play();
      setAudioStatus('playing');
    } catch {
      setAudioStatus('error');
      persianAmbientAudio.setDucked(false);
      setSpeechNotice('پخش صوتی این راوی ممکن نشد؛ می‌توانید راوی دیگری را انتخاب کنید.');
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
        stopOtherRecitations('group-faal');
        persianAmbientAudio.setDucked(true);
        await audioRef.current.play();
        setAudioStatus('playing');
      } catch {
        // user interaction or network block
      }
    }
  };

  const handleAddGuest = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = guestInput.trim();
    if (!trimmed) return;
    setGuests((prev) => [...prev, trimmed.slice(0, 24)]);
    setGuestInput('');
    playYaldaSound('tap', soundEnabled);
  };

  const handleRemoveGuest = (idx: number) => {
    setGuests((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      return next.length ? next : ['مهمان شب'];
    });
    setTurnIndex(0);
  };

  const formatFaalText = () => {
    const verses = currentPoem.couplets.map((c) => `${c.first}\n${c.second}`).join('\n\n');
    return [
      `فال حافظ برای ${currentGuest} · نقطه‌مکث`,
      currentPoem.title,
      verses,
      `برداشت ادبی:\n${currentPoem.interpretation}`,
    ].join('\n\n');
  };

  const handleCopy = async () => {
    const ok = await copyTextSafely(formatFaalText());
    if (ok) {
      setCopied(true);
      playYaldaSound('success', soundEnabled);
      window.setTimeout(() => setCopied(false), 2000);
      onAfterShare?.('متن فال حافظ برای ارسال کپی شد');
    } else {
      downloadTextFile('group-faal-hafez.txt', formatFaalText());
      onAfterShare?.('فایل متن فال حافظ ذخیره شد');
    }
  };

  const handleCreateCardFromFaal = () => {
    const firstCouplet = currentPoem.couplets[0];
    if (!firstCouplet) return;
    onSendToCard({
      recipient: currentGuest.startsWith('مهمان ') ? '' : currentGuest,
      line1: firstCouplet.first,
      line2: firstCouplet.second,
      poet: `حافظ · ${currentPoem.title}`,
    });
    playYaldaSound('success', soundEnabled);
  };

  const hasCoupletMeanings = currentPoem.couplets.some((c) => Boolean(c.summary));
  const progressPct = audioDuration > 0 ? Math.min(100, (audioTime / audioDuration) * 100) : 0;

  return (
    <section
      id="group-faal"
      aria-labelledby="group-faal-title"
      className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8 bg-[#0B101C]/70"
    >
      {/* Hidden audio element for real Ganjoor human narrator MP3 */}
      {activeRecitation && (
        <audio
          ref={audioRef}
          key={activeRecitation.mp3Url}
          src={activeRecitation.mp3Url}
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
            setSpeechNotice('بارگذاری فایل صوتی این راوی انجام نشد؛ راوی دیگری را امتحان کنید.');
          }}
        />
      )}

      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs text-[#D6AE68] mb-3">
              ۰۲ · دیوان حافظ
            </p>
            <h2
              id="group-faal-title"
              className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-3"
            >
              فال گروهی حافظ
            </h2>
            <p className="text-base text-[#B7B0A3] leading-[1.85]">
              نیت کنید، غزل را با صدای راویان فارسی بشنوید و هر فال را در دفترچهٔ شب یا به‌شکل کارت تبریک نگه دارید.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setShowHistory(true)}
              className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <History className="w-4 h-4 text-[#D6AE68]" aria-hidden="true" />
              <span>دفترچهٔ فال‌ها ({toFa(history.length)})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSaadiModalOpen(true);
                playYaldaSound('tap', soundEnabled);
              }}
              className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] hover:text-[#D6AE68] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-4 h-4" aria-hidden="true" />
              <span>غزل کامل سعدی</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Right Rail (RTL): Divan Photo, Intention & Guest Rotation */}
          <div className="lg:col-span-4 space-y-6">
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#F4EFE6]/10 bg-[#0F1523]">
              <img
                src={YALDA_IMAGES.divanCandle}
                alt="دیوان حافظ گشوده کنار شمع و استکان چای"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#090D16]/88 via-transparent to-transparent"
              />
              <div className="absolute bottom-0 inset-x-0 p-5">
                <p className="text-xs text-[#D6AE68] mb-1">نوبت فعلی</p>
                <p className="font-poetry text-2xl text-[#F4EFE6] flex items-center gap-2">
                  <UserRound className="w-5 h-5 text-[#D6AE68]" aria-hidden="true" />
                  <span>{currentGuest}</span>
                </p>
              </div>
            </div>

            {/* Quiet Intention Prompt */}
            <div className="space-y-2 border-t border-[#F4EFE6]/10 pt-5">
              <label htmlFor="faal-intention" className="block text-xs text-[#B7B0A3]">
                نیت در دل (اختیاری)
              </label>
              <input
                id="faal-intention"
                type="text"
                maxLength={60}
                value={intention}
                onChange={(e) => setIntention(e.target.value)}
                placeholder="مثلاً: دربارهٔ مسیر تازهٔ امسال…"
                className="w-full h-10 px-3.5 rounded-lg bg-[#0F1523] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-xs sm:text-sm text-[#F4EFE6] placeholder:text-[#8E887C]"
              />
            </div>

            <div className="border-t border-[#F4EFE6]/10 pt-5">
              <form onSubmit={handleAddGuest} className="flex items-center gap-2 mb-4">
                <input
                  type="text"
                  value={guestInput}
                  onChange={(e) => setGuestInput(e.target.value)}
                  maxLength={24}
                  placeholder="نام همراه تازه…"
                  aria-label="نام همراه تازه"
                  className="flex-1 min-w-0 h-10 px-3 rounded-lg bg-[#0F1523] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-sm text-[#F4EFE6] placeholder:text-[#8E887C]"
                />
                <button
                  type="submit"
                  className="h-10 px-4 rounded-lg bg-[#141C2E] hover:bg-[#1E2942] border border-[#F4EFE6]/15 text-sm text-[#F4EFE6] inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>افزودن</span>
                </button>
              </form>

              <div className="divide-y divide-[#F4EFE6]/8">
                {guests.map((guest, idx) => {
                  const active = idx === turnIndex % guests.length;
                  return (
                    <div
                      key={`${guest}-${idx}`}
                      className="flex items-center justify-between gap-2"
                    >
                      <button
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setTurnIndex(idx);
                          playYaldaSound('tap', soundEnabled);
                        }}
                        className={`flex-1 min-h-[44px] py-2 text-sm flex items-center gap-2.5 text-right transition-colors cursor-pointer ${
                          active ? 'text-[#D6AE68] font-medium' : 'text-[#B7B0A3] hover:text-[#F4EFE6]'
                        }`}
                      >
                        <span className="tabular-nums text-xs text-[#8E887C]">
                          {toFa(String(idx + 1).padStart(2, '0'))}.
                        </span>
                        <span className="truncate">{guest}</span>
                        {active && <span className="text-xs text-[#D6AE68]/80 shrink-0">· نوبت</span>}
                      </button>
                      {guests.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveGuest(idx)}
                          aria-label={`حذف ${guest}`}
                          className="w-11 h-11 rounded-lg text-[#8E887C] hover:text-[#F4EFE6] hover:bg-[#141C2E] inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Left Main Stage: Active Ganjoor Ghazal + Live Human Recitation */}
          <div className="lg:col-span-8 bg-[#0F1523] border border-[#F4EFE6]/10 rounded-2xl p-4 sm:p-10">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-6 mb-6 border-b border-[#F4EFE6]/10">
              <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-[#B7B0A3]">
                <span className="text-[#D6AE68] font-medium">حافظ · {currentPoem.title}</span>
                <span aria-hidden="true">·</span>
                <span>برای {currentGuest}</span>
              </div>
              {activeRecitation && (
                <span className="text-xs text-[#8E887C]">
                  با صدای {activeRecitation.audioArtist}
                </span>
              )}
            </div>

            {/* Integrated Ganjoor Human Audio Recitation Deck */}
            <div className="mb-8 p-4 rounded-xl bg-[#090D16]/75 border border-[#F4EFE6]/10 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleAudioToggle}
                    disabled={loadingFaal}
                    className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-50 ${
                      audioStatus === 'playing'
                        ? 'bg-[#D6AE68] text-[#090D16] hover:bg-[#E2BF7D]'
                        : 'bg-[#B82E46] text-[#F4EFE6] hover:bg-[#D6415C]'
                    }`}
                  >
                    {audioStatus === 'loading' ? (
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    ) : audioStatus === 'playing' ? (
                      <Pause className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Play className="w-4 h-4" aria-hidden="true" />
                    )}
                    <span>
                      {audioStatus === 'playing'
                        ? 'توقف دکلمه'
                        : audioStatus === 'paused'
                        ? 'ادامهٔ دکلمه'
                        : 'شنیدن دکلمهٔ غزل'}
                    </span>
                  </button>

                  {audioStatus !== 'idle' && (
                    <button
                      type="button"
                      onClick={stopAudio}
                      aria-label="توقف کامل پخش"
                      className="w-11 h-11 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6415C] text-[#B7B0A3] hover:text-[#F4EFE6] inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <Square className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Narrator Selector from Ganjoor */}
                {currentPoem.recitations.length > 0 && (
                  <div className="flex items-center gap-2 text-xs">
                    <Mic className="w-3.5 h-3.5 text-[#D6AE68] shrink-0" aria-hidden="true" />
                    <label htmlFor="narrator-select" className="sr-only">
                      انتخاب راوی
                    </label>
                    <select
                      id="narrator-select"
                      value={selectedRecIdx}
                      onChange={(e) => {
                        stopAudio();
                        setSelectedRecIdx(Number(e.target.value));
                        setAudioDuration(0);
                      }}
                      className="h-11 px-3 rounded-lg bg-[#0F1523] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-xs text-[#F4EFE6] max-w-[190px]"
                    >
                      {currentPoem.recitations.map((r, i) => (
                        <option key={r.id} value={i}>
                          {r.audioArtist}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {/* Audio Seek Bar */}
              {activeRecitation && (
                <div className="flex items-center gap-3 pt-1">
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

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F4EFE6]/8 text-xs text-[#8E887C]">
                <span>
                  {activeRecitation
                    ? syncMap.length > 0
                      ? 'همگام‌سازی بیت‌به‌بیت فعال است · برای پرش، روی هر بیت بزنید'
                      : `خوانش صوتی با صدای ${activeRecitation.audioArtist}`
                    : 'دکلمهٔ صوتی برای این غزل در دسترس نیست'}
                </span>
                {hasCoupletMeanings && (
                  <button
                    type="button"
                    aria-pressed={showMeanings}
                    onClick={() => setShowMeanings((prev) => !prev)}
                    className={`min-h-[44px] px-3 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                      showMeanings ? 'text-[#D6AE68] bg-[#141C2E]' : 'hover:text-[#F4EFE6]'
                    }`}
                  >
                    <MessageSquareText className="w-4 h-4" aria-hidden="true" />
                    <span>{showMeanings ? 'پنهان کردن معنی ابیات' : 'نمایش معنی ابیات'}</span>
                  </button>
                )}
              </div>

              {speechNotice && (
                <p role="status" className="text-xs text-[#D6AE68] leading-relaxed">
                  {speechNotice}
                </p>
              )}
            </div>

            {/* Verse Lines + Literary Interpretation (both hidden while fetching next ghazal so nothing stale shows) */}
            {loadingFaal ? (
              <div className="py-20 min-h-[300px] flex flex-col items-center justify-center gap-3 text-[#B7B0A3]">
                <Loader2 className="w-6 h-6 animate-spin text-[#D6AE68]" aria-hidden="true" />
                <p className="text-sm">در حال گشودن دیوان حافظ…</p>
              </div>
            ) : (
              <>
                <div
                  aria-live="polite"
                  className="font-poetry text-[18px] sm:text-xl lg:text-[22px] leading-[2.25] text-[#F4EFE6] space-y-2 mb-9"
                >
                  {currentPoem.couplets.map((couplet, idx) => {
                    const isActive = activeCouplet === idx;
                    const canSeek = syncMap.some((s) => s.coupletIndex === idx);
                    return (
                      <div
                        key={idx}
                        onClick={() => canSeek && handleCoupletClick(idx)}
                        className={`px-3 py-2.5 rounded-lg border transition-colors ${
                          canSeek ? 'cursor-pointer' : ''
                        } ${
                          isActive
                            ? 'bg-[#1A243A] border-[#D6AE68]/45 text-[#F8E7C0]'
                            : canSeek
                            ? 'border-transparent hover:bg-[#141C2E]/70 text-[#F4EFE6]'
                            : 'border-transparent text-[#F4EFE6]'
                        }`}
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 lg:gap-x-8 gap-y-0.5">
                          <p className="text-pretty">{couplet.first}</p>
                          <p className={`sm:text-left text-pretty ${isActive ? 'text-[#F8E7C0]' : 'text-[#E8DFCE]'}`}>
                            {couplet.second}
                          </p>
                        </div>
                        {showMeanings && couplet.summary && (
                          <p className="mt-2 pt-2 border-t border-[#F4EFE6]/8 font-sans text-xs sm:text-[13px] leading-[1.8] text-[#B7B0A3]">
                            {couplet.summary}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="p-5 rounded-xl border border-[#F4EFE6]/10 mb-8">
                  <p className="text-xs text-[#D6AE68] mb-2">برداشت ادبی و چکیدهٔ غزل</p>
                  <p className="text-sm sm:text-[15px] leading-[1.95] text-[#D5CFC3] max-w-3xl">
                    {currentPoem.interpretation}
                  </p>
                </div>
              </>
            )}

            {/* Action Toolbar */}
            <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-[#F4EFE6]/10">
              <button
                type="button"
                disabled={loadingFaal}
                onClick={() => drawGanjoorFaal(true)}
                className="px-5 py-2.5 rounded-lg bg-[#B82E46] hover:bg-[#D6415C] disabled:opacity-60 text-[#F4EFE6] text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Shuffle className="w-4 h-4" aria-hidden="true" />
                <span>فال برای نفر بعدی</span>
              </button>

              <button
                type="button"
                disabled={loadingFaal}
                onClick={() => drawGanjoorFaal(false)}
                className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
              >
                تغییر غزل
              </button>

              <button
                type="button"
                onClick={() => {
                  setShareModalOpen(true);
                  playYaldaSound('tap', soundEnabled);
                }}
                className="px-4 py-2.5 rounded-lg bg-[#1E3348] hover:bg-[#26425E] border border-[#7DA4B8]/40 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Share2 className="w-4 h-4 text-[#9FD0E8]" aria-hidden="true" />
                <span>اینستا و تلگرام</span>
              </button>

              <button
                type="button"
                onClick={handleCreateCardFromFaal}
                className="px-4 py-2.5 rounded-lg border border-[#D6AE68]/45 hover:bg-[#D6AE68]/15 text-sm text-[#D6AE68] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <ImagePlus className="w-4 h-4" aria-hidden="true" />
                <span>کارت این فال</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setReadingMode(true);
                  playYaldaSound('tap', soundEnabled);
                }}
                className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Maximize2 className="w-4 h-4" aria-hidden="true" />
                <span>بلندخوانی</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                className="px-3.5 py-2.5 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6AE68]/70 text-sm text-[#B7B0A3] hover:text-[#F4EFE6] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {copied ? <Check className="w-4 h-4 text-[#D6AE68]" /> : <Copy className="w-4 h-4" />}
                <span>{copied ? 'کپی شد' : 'کپی'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  downloadTextFile('faal-hafez-yalda.txt', formatFaalText());
                  onAfterShare?.('فایل متن فال حافظ ذخیره شد');
                }}
                className="px-3.5 py-2.5 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6AE68]/70 text-sm text-[#B7B0A3] hover:text-[#F4EFE6] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>دانلود متن (.txt)</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Recitation / Reading Mode */}
      {readingMode && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="حالت بلندخوانی فال حافظ"
          className="fixed inset-0 z-50 bg-[#090D16]/98 backdrop-blur-lg flex flex-col overflow-y-auto"
        >
          <div className="sticky top-0 bg-[#090D16]/95 border-b border-[#F4EFE6]/10 px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm text-[#D6AE68]">
              بلندخوانی · برای {currentGuest} · {currentPoem.title}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {activeRecitation && (
                <button
                  type="button"
                  onClick={handleAudioToggle}
                  className={`px-3.5 py-1.5 rounded-md text-xs inline-flex items-center gap-1.5 cursor-pointer ${
                    audioStatus === 'playing'
                      ? 'bg-[#D6AE68] text-[#090D16]'
                      : 'bg-[#B82E46] text-[#F4EFE6]'
                  }`}
                >
                  {audioStatus === 'playing' ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  <span>{audioStatus === 'playing' ? 'مکث' : 'پخش دکلمه'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.max(18, s - 2))}
                className="px-3 py-1.5 rounded-md border border-[#F4EFE6]/20 text-xs text-[#F4EFE6] hover:border-[#D6AE68] cursor-pointer"
                aria-label="کوچک‌تر کردن قلم"
              >
                − متن
              </button>
              <button
                type="button"
                onClick={() => setFontSize((s) => Math.min(40, s + 2))}
                className="px-3 py-1.5 rounded-md border border-[#F4EFE6]/20 text-xs text-[#F4EFE6] hover:border-[#D6AE68] cursor-pointer"
                aria-label="بزرگ‌تر کردن قلم"
              >
                + متن
              </button>
              <button
                type="button"
                onClick={() => drawGanjoorFaal(true)}
                className="px-3.5 py-1.5 rounded-md bg-[#141C2E] border border-[#F4EFE6]/20 hover:border-[#D6AE68] text-xs text-[#F4EFE6] cursor-pointer"
              >
                نفر بعدی
              </button>
              <button
                type="button"
                onClick={() => setReadingMode(false)}
                className="px-3.5 py-1.5 rounded-md border border-[#F4EFE6]/20 text-xs text-[#F4EFE6] hover:border-[#D6AE68] inline-flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>بستن</span>
              </button>
            </div>
          </div>

          <div className="max-w-4xl mx-auto px-6 py-14 flex-1 flex flex-col justify-center">
            <div
              className="font-poetry text-[#F4EFE6] leading-[2.2] space-y-5 text-center"
              style={{ fontSize: `${fontSize}px` }}
            >
              {currentPoem.couplets.map((couplet, idx) => {
                const isActive = activeCouplet === idx;
                return (
                  <div
                    key={idx}
                    onClick={() => handleCoupletClick(idx)}
                    className={`py-2 px-4 rounded-xl transition-all cursor-pointer ${
                      isActive
                        ? 'text-[#F8E7C0] bg-[#1A243A]/75'
                        : activeCouplet !== null
                        ? 'text-[#F4EFE6]/45 hover:text-[#F4EFE6]'
                        : 'text-[#F4EFE6] hover:text-[#D6AE68]'
                    }`}
                  >
                    <p>{couplet.first}</p>
                    <p>{couplet.second}</p>
                  </div>
                );
              })}
            </div>
            <p className="mt-12 pt-8 border-t border-[#F4EFE6]/10 text-sm sm:text-base leading-[2] text-center max-w-2xl mx-auto text-[#B7B0A3]">
              {currentPoem.interpretation}
            </p>
          </div>
        </div>
      )}

      {/* Tonight's Faal Journal Drawer */}
      {showHistory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="دفترچهٔ فال‌های امشب"
          className="fixed inset-0 z-50 bg-[#090D16]/85 backdrop-blur-md flex justify-start"
          onClick={() => setShowHistory(false)}
        >
          <div
            className="w-full max-w-md h-[100dvh] bg-[#0F1523] border-l border-[#F4EFE6]/12 p-5 sm:p-8 flex flex-col overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-5 mb-5 border-b border-[#F4EFE6]/10">
              <div>
                <h3 className="font-poetry text-2xl font-bold text-[#F4EFE6]">
                  دفترچهٔ فال‌های امشب
                </h3>
                <p className="text-xs text-[#8E887C] mt-0.5">
                  ذخیره‌شده در همین مرورگر
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowHistory(false)}
                aria-label="بستن دفترچه"
                className="p-2 rounded-lg border border-[#F4EFE6]/15 text-[#B7B0A3] hover:text-[#F4EFE6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {history.length === 0 ? (
              <p className="text-sm text-[#8E887C] leading-relaxed py-8">
                هنوز فالی در این شب‌نشینی ثبت نشده است. با زدن «فال برای نفر بعدی» خاطرهٔ جمعی این شب را بسازید.
              </p>
            ) : (
              <>
                <div className="divide-y divide-[#F4EFE6]/8 flex-1">
                  {history.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        stopAudio();
                        setCurrentPoem(item.poem);
                        setSelectedRecIdx(0);
                        setShowHistory(false);
                      }}
                      className="w-full py-4 text-right hover:bg-[#141C2E]/60 px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[#D6AE68] mb-1">
                        <span>{item.guest} · {item.poem.title}</span>
                        <span className="text-[#8E887C] tabular-nums">{item.time}</span>
                      </div>
                      <p className="font-poetry text-lg text-[#F4EFE6] truncate">
                        {item.poem.couplets[0]?.first}
                      </p>
                      {item.intention && (
                        <p className="text-xs text-[#8E887C] mt-1 truncate">
                          نیت: {item.intention}
                        </p>
                      )}
                    </button>
                  ))}
                </div>
                <div className="mt-6 space-y-2.5">
                  <a
                    href="#faal-history"
                    onClick={() => setShowHistory(false)}
                    className="w-full py-2.5 rounded-lg bg-[#192338] border border-[#D6AE68]/40 hover:border-[#D6AE68] text-xs text-[#D6AE68] inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>مشاهده و مدیریت در دفترچهٔ کامل</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => clearFaalHistory()}
                    className="w-full py-2.5 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6415C]/70 text-xs text-[#B7B0A3] hover:text-[#F4EFE6] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>پاک کردن تاریخچهٔ امشب</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Saadi Complete Ghazal Modal */}
      {saadiModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="غزل کامل سعدی"
          className="fixed inset-0 z-50 bg-[#090D16]/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
          onClick={() => setSaadiModalOpen(false)}
        >
          <div
            className="w-full max-w-2xl max-h-[86vh] overflow-y-auto bg-[#0F1523] border border-[#F4EFE6]/15 rounded-2xl p-6 sm:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-5 mb-6 border-b border-[#F4EFE6]/10">
              <div>
                <h3 className="font-poetry text-3xl text-[#F4EFE6] mb-1">
                  {SAADI_COMPLETE_GHAZAL.title}
                </h3>
                <p className="text-xs text-[#D6AE68]">{SAADI_COMPLETE_GHAZAL.byline}</p>
              </div>
              <button
                type="button"
                onClick={() => setSaadiModalOpen(false)}
                aria-label="بستن"
                className="p-2 rounded-lg border border-[#F4EFE6]/15 text-[#B7B0A3] hover:text-[#F4EFE6] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="font-poetry text-xl sm:text-2xl leading-[2.2] text-[#F4EFE6] space-y-4">
              {SAADI_COMPLETE_GHAZAL.couplets.map(([a, b], i) => (
                <div key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-0.5">
                  <p>{a}</p>
                  <p className="sm:text-left text-[#E8DFCE]">{b}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 pt-5 border-t border-[#F4EFE6]/10 flex items-center justify-end gap-4">
              <button
                type="button"
                onClick={() => setSaadiModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-[#B82E46] hover:bg-[#D6415C] text-xs text-[#F4EFE6] cursor-pointer"
              >
                بستن شعر
              </button>
            </div>
          </div>
        </div>
      )}

      <ShareFaalModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        poem={currentPoem}
        defaultName={currentGuest}
        soundEnabled={soundEnabled}
        onAfterShare={onAfterShare}
      />
    </section>
  );
}
