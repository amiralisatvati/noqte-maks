import { useState } from 'react';
import { Moon, Sparkles, Star, X, Loader2, Telescope, Download, MessageCircleHeart, Check } from 'lucide-react';
import {
  GREGORIAN_MONTHS,
  PERSIAN_MONTHS,
  calculateMoonPhase,
  fetchNasaBirthdaySky,
  getZodiacForGregorian,
  jalaliToGregorian,
  type MoonPhaseInfo,
  type NasaBirthdaySkyBundle,
  type ZodiacInfo,
} from '../lib/nasaBirthdayApi';
import { generateCosmosStoryPng } from '../lib/storyCanvas';
import { toPersianDigits, type PersonaId } from '../data/santaContent';

interface BirthdayCosmosModalProps {
  isOpen: boolean;
  persona: PersonaId;
  userName: string;
  onClose: () => void;
  onChatWithSanta?: (userText: string, santaReply: string) => void;
  onNotify?: (msg: string) => void;
}

function RealisticMoonSvg({ phase }: { phase: number }) {
  const r = 46;
  const cx = 56;
  const cy = 56;
  const isWaxing = phase <= 0.5;
  const k = Math.cos(phase * Math.PI * 2);
  const rx = Math.abs(k) * r;
  const litHalf = isWaxing
    ? `M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r}`
    : `M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r}`;
  const terminatorSweep = isWaxing ? (k > 0 ? 0 : 1) : k > 0 ? 1 : 0;
  const pathD = `${litHalf} A ${Math.max(0.5, rx)} ${r} 0 0 ${terminatorSweep} ${cx} ${cy - r} Z`;

  return (
    <svg width="108" height="108" viewBox="0 0 112 112" className="drop-shadow-[0_0_26px_rgba(255,232,163,0.72)] shrink-0">
      <defs>
        <radialGradient id="moonLitGrad" cx="42%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#FFFDF4" />
          <stop offset="55%" stopColor="#FFE9B3" />
          <stop offset="100%" stopColor="#C9B38C" />
        </radialGradient>
        <radialGradient id="moonDarkGrad" cx="50%" cy="50%" r="55%">
          <stop offset="0%" stopColor="#1E293B" />
          <stop offset="100%" stopColor="#08111F" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r + 5} fill="none" stroke="rgba(255,232,163,0.22)" strokeWidth="2" />
      <circle cx={cx} cy={cy} r={r} fill="url(#moonDarkGrad)" />
      <path d={pathD} fill="url(#moonLitGrad)" />
      <circle cx="48" cy="40" r="5" fill="rgba(148,130,98,0.16)" />
      <circle cx="64" cy="62" r="7" fill="rgba(148,130,98,0.14)" />
      <circle cx="44" cy="68" r="4" fill="rgba(148,130,98,0.12)" />
    </svg>
  );
}

interface CosmosResult {
  moon: MoonPhaseInfo;
  zodiac: ZodiacInfo;
  bundle: NasaBirthdaySkyBundle;
  displayDateFa: string;
}

export function BirthdayCosmosModal({
  isOpen,
  persona,
  userName,
  onClose,
  onChatWithSanta,
  onNotify,
}: BirthdayCosmosModalProps) {
  const [calendar, setCalendar] = useState<'jalali' | 'gregorian'>('jalali');
  const [jy, setJy] = useState(1382);
  const [jm, setJm] = useState(10);
  const [jd, setJd] = useState(4);

  const [gy, setGy] = useState(2003);
  const [gm, setGm] = useState(12);
  const [gd, setGd] = useState(25);

  const [photoTab, setPhotoTab] = useState<'sky' | 'moon'>('sky');
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [result, setResult] = useState<CosmosResult | null>(null);

  if (!isOpen) return null;

  const handleDownloadStory = async () => {
    if (!result || downloading) return;
    setDownloading(true);
    try {
      const dataUrl = await generateCosmosStoryPng({
        displayDateFa: result.displayDateFa,
        moonNameFa: result.moon.nameFa,
        illumination: result.moon.illumination,
        ageDays: result.moon.ageDays,
        phase: result.moon.phase,
        moonPersonalityFa: result.moon.personalityFa,
        zodiacNameFa: result.zodiac.nameFa,
        elementFa: result.zodiac.elementFa,
        planetFa: result.zodiac.planetFa,
        colorFa: result.zodiac.colorFa,
        traitFa: result.zodiac.traitFa,
        forecast2027Fa: result.zodiac.forecast2027Fa,
        nasaTitle: result.bundle.skyPhoto.title,
        nasaImageUrl: result.bundle.skyPhoto.imageUrl,
        userName,
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `birthday-moon-${result.zodiac.latinName.toLowerCase()}.png`;
      a.click();
      setDownloaded(true);
      onNotify?.('کارت استوری ماه شب تولدت دانلود شد!');
      window.setTimeout(() => setDownloaded(false), 3000);
    } catch {
      onNotify?.('خطا در ساخت تصویر — دوباره امتحان کن.');
    } finally {
      setDownloading(false);
    }
  };

  const handleOpenChat = () => {
    if (!result || !onChatWithSanta) return;
    const userText = `بابانوئل، ماه شب تولد من (${result.displayDateFa}) «${result.moon.nameFa}» با روشنایی ${toPersianDigits(result.moon.illumination)}٪ بوده و طالعم ${result.zodiac.nameFa} هست. نظرت چیه؟`;
    const replyByPersona: Record<PersonaId, string> = {
      kind: `هوهوهو! چه شب جادویی‌ای به دنیا اومدی! «${result.moon.nameFa}» کنار طالع ${result.zodiac.nameFa} یعنی سال ۲۰۲۷ پر از درخشش و رنگ شانس ${result.zodiac.colorFa} منتظرته. سیاره حاکمت ${result.zodiac.planetFa} هم توی لیست طلایی من تایید شده!`,
      iranian: `ای جانم! عجب ماه خوشگلی افتاده شب تولدت: «${result.moon.nameFa}» (${toPersianDigits(result.moon.illumination)}٪ روشن)! متولدین ${result.zodiac.nameFa} تو جمع‌های یلدایی از همه خنده‌روترن. رنگ شانست ${result.zodiac.colorFa} هست — اینو بزن تو استوری که فامیل کف کنن!`,
      grumpy: `آه... حتی از پرونده ناسا هم کار من بیشتر شد! ولی قبول دارم، «${result.moon.nameFa}» و طالع ${result.zodiac.nameFa} ترکیب کم‌نظیریه. با رنگ ${result.zodiac.colorFa} برات یک سال ۲۰۲۷ خوب نوشتم، حالا هر سوالی داری سریع بپرس برم استراحت!`,
    };
    onChatWithSanta(userText, replyByPersona[persona]);
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    let targetG = { gy, gm, gd };
    let displayDateFa = `${toPersianDigits(gd)} ${GREGORIAN_MONTHS[gm - 1]} ${toPersianDigits(gy)}`;
    if (calendar === 'jalali') {
      targetG = jalaliToGregorian(jy, jm, jd);
      displayDateFa = `${toPersianDigits(jd)} ${PERSIAN_MONTHS[jm - 1]} ${toPersianDigits(jy)}`;
    }
    const gDate = new Date(Date.UTC(targetG.gy, targetG.gm - 1, targetG.gd, 21, 0, 0));
    const moon = calculateMoonPhase(gDate);
    const zodiac = getZodiacForGregorian(targetG.gm, targetG.gd);
    const bundle = await fetchNasaBirthdaySky(targetG.gy, targetG.gm, targetG.gd, moon, zodiac);

    setResult({ moon, zodiac, bundle, displayDateFa });
    setPhotoTab('sky');
    setLoading(false);
  };

  const activePhoto =
    result && photoTab === 'moon' && result.bundle.moonPhoto
      ? result.bundle.moonPhoto
      : result?.bundle.skyPhoto;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-[#020612]/88"
      role="dialog"
      aria-modal="true"
      aria-label="جعبه نقره‌ای: ماه و ستاره شب تولد با تصاویر واقعی ناسا"
    >
      <div className="glass-panel-gold relative w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-3xl p-4 sm:p-6 flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-300 mb-1">
              <Telescope className="w-3.5 h-3.5" />
              <span>جعبه نقره‌ای · رصدخانه واقعی ناسا</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <Moon className="w-5 h-5 text-[#FFD166]" />
              <span>ماه، ستاره و طالع شب تولد</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center shrink-0 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Date Picker Form */}
        <form onSubmit={(e) => void handleAnalyze(e)} className="flex flex-col gap-3">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
            <button
              type="button"
              onClick={() => setCalendar('jalali')}
              className={`py-1.5 rounded-lg text-xs font-bold transition ${
                calendar === 'jalali'
                  ? 'bg-gradient-to-b from-[#FFD166] to-[#FFB703] text-[#1A1203]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              تاریخ شمسی
            </button>
            <button
              type="button"
              onClick={() => setCalendar('gregorian')}
              className={`py-1.5 rounded-lg text-xs font-bold transition ${
                calendar === 'gregorian'
                  ? 'bg-gradient-to-b from-[#FFD166] to-[#FFB703] text-[#1A1203]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              تاریخ میلادی
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {calendar === 'jalali' ? (
              <>
                <label className="flex flex-col gap-1 text-[10px] text-amber-100/80">
                  <span>روز</span>
                  <select
                    value={jd}
                    onChange={(e) => setJd(Number(e.target.value))}
                    className="rounded-xl bg-[#0A1728] border border-[#FFB703]/30 px-2 py-2 text-xs font-bold text-white"
                  >
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>{toPersianDigits(d)}</option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[10px] text-amber-100/80">
                  <span>ماه</span>
                  <select
                    value={jm}
                    onChange={(e) => setJm(Number(e.target.value))}
                    className="rounded-xl bg-[#0A1728] border border-[#FFB703]/30 px-2 py-2 text-xs font-bold text-white"
                  >
                    {PERSIAN_MONTHS.map((m, idx) => (
                      <option key={m} value={idx + 1}>{m}</option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[10px] text-amber-100/80">
                  <span>سال</span>
                  <select
                    value={jy}
                    onChange={(e) => setJy(Number(e.target.value))}
                    className="rounded-xl bg-[#0A1728] border border-[#FFB703]/30 px-2 py-2 text-xs font-bold text-white"
                  >
                    {Array.from({ length: 65 }, (_, i) => 1405 - i).map((y) => (
                      <option key={y} value={y}>{toPersianDigits(y)}</option>
                    ))}
                  </select>
                </label>
              </>
            ) : (
              <>
                <label className="flex flex-col gap-1 text-[10px] text-amber-100/80">
                  <span>Day</span>
                  <select
                    value={gd}
                    onChange={(e) => setGd(Number(e.target.value))}
                    className="rounded-xl bg-[#0A1728] border border-[#FFB703]/30 px-2 py-2 text-xs font-bold text-white"
                  >
                    {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => (
                      <option key={d} value={d}>{toPersianDigits(d)}</option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[10px] text-amber-100/80">
                  <span>Month</span>
                  <select
                    value={gm}
                    onChange={(e) => setGm(Number(e.target.value))}
                    className="rounded-xl bg-[#0A1728] border border-[#FFB703]/30 px-2 py-2 text-xs font-bold text-white"
                  >
                    {GREGORIAN_MONTHS.map((m, idx) => (
                      <option key={m} value={idx + 1}>{m}</option>
                    ))}
                  </select>
                </label>
                <label className="flex flex-col gap-1 text-[10px] text-amber-100/80">
                  <span>Year</span>
                  <select
                    value={gy}
                    onChange={(e) => setGy(Number(e.target.value))}
                    className="rounded-xl bg-[#0A1728] border border-[#FFB703]/30 px-2 py-2 text-xs font-bold text-white"
                  >
                    {Array.from({ length: 65 }, (_, i) => 2026 - i).map((y) => (
                      <option key={y} value={y}>{toPersianDigits(y)}</option>
                    ))}
                  </select>
                </label>
              </>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-xl bg-gradient-to-l from-[#6366F1] via-[#38BDF8] to-[#FFB703] text-[#050C18] text-xs sm:text-sm font-black flex items-center justify-center gap-2 shadow-[0_8px_28px_rgba(99,102,241,0.35)] hover:brightness-110 transition disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>در حال دریافت تصاویر واقعی از ناسا...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>کشف آسمان، ماه و طالع شب تولدم</span>
              </>
            )}
          </button>
        </form>

        {/* Results */}
        {result && activePhoto && (
          <div className="speech-in flex flex-col gap-3">
            {/* Switch between REAL NASA Deep-Space Sky photo & REAL NASA Moon Phase photo */}
            {result.bundle.moonPhoto && (
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/5 border border-white/10">
                <button
                  type="button"
                  onClick={() => setPhotoTab('sky')}
                  className={`py-1.5 rounded-lg text-[11px] font-bold transition ${
                    photoTab === 'sky' ? 'bg-sky-400/25 text-sky-100 border border-sky-300/50' : 'text-slate-300'
                  }`}
                >
                  سحابی و ستاره طالع
                </button>
                <button
                  type="button"
                  onClick={() => setPhotoTab('moon')}
                  className={`py-1.5 rounded-lg text-[11px] font-bold transition ${
                    photoTab === 'moon' ? 'bg-amber-400/25 text-amber-100 border border-amber-300/50' : 'text-slate-300'
                  }`}
                >
                  تصویر واقعی ماه (ناسا)
                </button>
              </div>
            )}

            <div className="relative rounded-2xl overflow-hidden border border-sky-300/35 bg-[#060E1B]">
              <img
                key={activePhoto.imageUrl}
                src={activePhoto.imageUrl}
                alt={activePhoto.title}
                referrerPolicy="no-referrer"
                className="w-full h-48 sm:h-56 object-cover"
              />
              <div
                className="absolute inset-x-0 bottom-0 p-3 pt-12 text-right"
                style={{
                  background: 'linear-gradient(to top, rgba(4,9,20,0.96) 0%, rgba(4,9,20,0.72) 58%, transparent 100%)',
                }}
              >
                <div className="text-[10px] font-bold text-sky-300 mb-0.5 flex items-center gap-1">
                  <Star className="w-3 h-3 fill-current" />
                  <span>{activePhoto.badgeFa} · {activePhoto.date}</span>
                </div>
                <div className="text-xs sm:text-sm font-black text-white leading-snug" dir="auto">
                  {activePhoto.title}
                </div>
                <div className="text-[10px] text-slate-200/85 mt-0.5">
                  {activePhoto.captionFa}
                </div>
              </div>
            </div>

            {/* Real Astronomical Moon Phase */}
            <div className="rounded-2xl bg-[#09182B]/90 border border-[#FFB703]/30 p-3.5 flex flex-col sm:flex-row items-center gap-3.5 text-center sm:text-right">
              <RealisticMoonSvg phase={result.moon.phase} />
              <div className="flex-1 min-w-0">
                <div className="text-[10px] font-bold text-[#FFD166]">
                  ماه شب تولد ({result.displayDateFa})
                </div>
                <div className="text-base sm:text-lg font-black text-white mt-0.5">
                  {result.moon.nameFa} · {toPersianDigits(result.moon.illumination)}٪ روشن
                </div>
                <div className="text-[10px] text-sky-200/80 mb-1.5 tabular-nums">
                  سن ماه در آن شب: {toPersianDigits(result.moon.ageDays)} روز از چرخه قمری
                </div>
                <p className="text-xs leading-relaxed text-slate-100/95">
                  {result.moon.personalityFa}
                </p>
              </div>
            </div>

            {/* Full Persian Astrology Reading */}
            <div className="rounded-2xl bg-gradient-to-br from-[#1C1430]/90 via-[#0E1B31]/92 to-[#0B2228]/90 border border-purple-400/35 p-3.5 space-y-2.5 text-right">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs sm:text-sm font-black text-[#FFE082]">
                  طالع‌بینی فلکی: {result.zodiac.nameFa}
                </div>
                <span className="text-[10px] font-bold text-purple-200 bg-purple-500/20 border border-purple-400/35 px-2 py-0.5 rounded-full">
                  {result.zodiac.latinName}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
                <div className="rounded-xl bg-white/5 border border-white/10 p-1.5">
                  <div className="text-slate-400">عنصر</div>
                  <div className="font-bold text-white mt-0.5">{result.zodiac.elementFa}</div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-1.5">
                  <div className="text-slate-400">سیاره حاکم</div>
                  <div className="font-bold text-[#FFD166] mt-0.5">{result.zodiac.planetFa}</div>
                </div>
                <div className="rounded-xl bg-white/5 border border-white/10 p-1.5">
                  <div className="text-slate-400">رنگ شانس</div>
                  <div className="font-bold text-emerald-300 mt-0.5">{result.zodiac.colorFa}</div>
                </div>
              </div>

              <p className="text-xs text-slate-200 leading-relaxed">
                <strong className="text-sky-200">ویژگی کیهانی:</strong> {result.zodiac.traitFa}
              </p>
              <p className="text-xs text-amber-50 leading-relaxed bg-[#FFB703]/10 border border-[#FFB703]/25 rounded-xl p-2.5">
                <strong className="text-[#FFD166]">پیش‌بینی سال ۲۰۲۷:</strong> {result.zodiac.forecast2027Fa}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleDownloadStory()}
                  disabled={downloading}
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-b from-[#FFD166] to-[#D98A00] text-[#1A1203] text-xs font-black flex items-center justify-center gap-1.5 shadow-[0_6px_18px_rgba(255,183,3,0.3)] hover:brightness-105 disabled:opacity-60 transition"
                >
                  {downloading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : downloaded ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Download className="w-4 h-4" />
                  )}
                  <span>{downloaded ? 'دانلود شد!' : 'دانلود کارت استوری'}</span>
                </button>

                {onChatWithSanta && (
                  <button
                    type="button"
                    onClick={handleOpenChat}
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                  >
                    <MessageCircleHeart className="w-4 h-4" />
                    <span>گفتگو با بابانوئل</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
