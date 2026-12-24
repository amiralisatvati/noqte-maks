import { useState } from 'react';
import { Sparkles, Snowflake, X, Send, Heart, Compass, Crown, Check, Download, Loader2, MessageCircleHeart } from 'lucide-react';
import { toPersianDigits, type PersonaId } from '../data/santaContent';
import { audioEngine } from '../lib/audioEngine';
import { generateOracleStoryPng } from '../lib/storyCanvas';

interface IceOracleModalProps {
  isOpen: boolean;
  persona: PersonaId;
  userName: string;
  onClose: () => void;
  onChatWithSanta?: (userText: string, santaReply: string) => void;
  onNotify?: (msg: string) => void;
}

type CrystalPath = 'luck' | 'love' | 'adventure';

interface OracleReading {
  crystalLabel: string;
  powerWord: string;
  omenPoem: string;
  prophecy: string;
  luckyNumber: number;
  auraColor: string;
  seasonScores: { spring: number; summer: number; autumn: number; winter: number };
}

const CRYSTAL_PATHS: Array<{
  id: CrystalPath;
  label: string;
  sub: string;
  icon: typeof Crown;
  gradient: string;
}> = [
  {
    id: 'luck',
    label: 'بلور بخت و برکت',
    sub: 'پول، فرصت و معجزه‌های مالی',
    icon: Crown,
    gradient: 'from-amber-300/30 via-yellow-500/20 to-sky-400/20',
  },
  {
    id: 'love',
    label: 'بلور مهر و دوستی',
    sub: 'آرامش دل، پیوندها و لبخند',
    icon: Heart,
    gradient: 'from-rose-400/30 via-pink-400/20 to-sky-400/20',
  },
  {
    id: 'adventure',
    label: 'بلور سفر و درخشش',
    sub: 'تغییرات جذاب و ماجراجویی تازه',
    icon: Compass,
    gradient: 'from-cyan-300/30 via-emerald-400/20 to-indigo-400/20',
  },
];

const ORACLE_POOL: Record<CrystalPath, OracleReading[]> = {
  luck: [
    {
      crystalLabel: 'بلور بخت و برکت',
      powerWord: 'فراوانی',
      omenPoem: 'شب برفی‌ات چه کوتاه و چه بلند — بختت در آغاز سال نو چو خورشید می‌خندد!',
      prophecy: 'یک پیشنهاد کاری یا منبع درآمد تازه در فصل اول ۲۰۲۷ مثل دانه‌های برف بی‌صدا اما پیوسته به سمتت می‌آید. فرصت کوچک را دست‌کم نگیر؛ کلید یک رشد بزرگ در دل همان است.',
      luckyNumber: 7,
      auraColor: 'طلایی یخی',
      seasonScores: { spring: 84, summer: 92, autumn: 78, winter: 95 },
    },
    {
      crystalLabel: 'بلور بخت و برکت',
      powerWord: 'گشایش',
      omenPoem: 'گره بسته یخ زمستان وا می‌شود — کلید طلایی روبه‌رویت پیدا می‌شود!',
      prophecy: 'مسئله‌ای که ماه‌ها ذهنت را درگیر کرده بود تا پایان فصل بهار به زیبایی حل می‌شود. در ۲۰۲۷ زمانِ درو کردن زحمت‌هایی است که بی‌سر‌وصدا کاشته‌ای.',
      luckyNumber: 12,
      auraColor: 'زمردی قطبی',
      seasonScores: { spring: 96, summer: 80, autumn: 88, winter: 85 },
    },
  ],
  love: [
    {
      crystalLabel: 'بلور مهر و دوستی',
      powerWord: 'همدلی',
      omenPoem: 'در شبی که انار و ستاره هم‌صحبت می‌شوند — دلت از یک پیام گرم روشن می‌شود!',
      prophecy: 'در سال ۲۰۲۷ یک گفتگوی ساده و صمیمی سوءتفاهمی قدیمی را می‌شوید و یک دوستی یا عشق عمیق‌تر از همیشه کنارت جوانه می‌زند. قلبت را به روی زیبایی‌های ساده باز بگذار.',
      luckyNumber: 9,
      auraColor: 'رزکوارتز مهتابی',
      seasonScores: { spring: 88, summer: 94, autumn: 91, winter: 82 },
    },
    {
      crystalLabel: 'بلور مهر و دوستی',
      powerWord: 'آرامش',
      omenPoem: 'دلِ مهربانت مثل شمع شب یلدا — هر جا برود گرم و پرنور می‌کند آنجا را!',
      prophecy: 'آدم‌هایی که انرژی‌ات را می‌گیرند آرام‌آرام کنار می‌روند و جمعی پرمهر و خنده‌رو جای آن‌ها را می‌گیرد. بهترین خاطره‌ات در ۲۰۲۷ در یک دورهمی خودمانی رقم می‌خورد.',
      luckyNumber: 4,
      auraColor: 'فیروزه‌ای لطیف',
      seasonScores: { spring: 79, summer: 89, autumn: 95, winter: 93 },
    },
  ],
  adventure: [
    {
      crystalLabel: 'بلور سفر و درخشش',
      powerWord: 'پرواز',
      omenPoem: 'چمدان رویاهایت را ببند که باد شمالی — برایت خبر از یک جاده سبز می‌آورد!',
      prophecy: 'یک تغییر محیط یا سفر ناگهانی در سال ۲۰۲۷ زاویه دیدت را به کل زندگی عوض می‌کند. آدمی تازه، مهارتی جذاب و یک عکس فراموش‌نشدنی منتظر تو هستند!',
      luckyNumber: 21,
      auraColor: 'آبی شفق قطبی',
      seasonScores: { spring: 86, summer: 98, autumn: 83, winter: 90 },
    },
    {
      crystalLabel: 'بلور سفر و درخشش',
      powerWord: 'جسارت',
      omenPoem: 'از پشت شیشه برفی بیرون را ببین — بهترین فصل قصه‌ات تازه دارد آغاز می‌شود!',
      prophecy: 'ایده‌ای که بارها آن را به تعویق انداختی بالاخره جرقه اصلی را می‌زند. کافیست قدم اول را برداری تا تمام کائنات مسیر دوم را برایت فرش برفی پهن کنند.',
      luckyNumber: 15,
      auraColor: 'یاقوتی سرد',
      seasonScores: { spring: 93, summer: 87, autumn: 90, winter: 88 },
    },
  ],
};

export function IceOracleModal({
  isOpen,
  persona,
  userName,
  onClose,
  onChatWithSanta,
  onNotify,
}: IceOracleModalProps) {
  const [selectedPath, setSelectedPath] = useState<CrystalPath | null>(null);
  const [reading, setReading] = useState<OracleReading | null>(null);
  const [wishText, setWishText] = useState('');
  const [wishSealed, setWishSealed] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  if (!isOpen) return null;

  const handlePickCrystal = (path: CrystalPath) => {
    setSelectedPath(path);
    const list = ORACLE_POOL[path];
    const picked = list[Math.floor(Math.random() * list.length)];
    setReading(picked);
    setWishSealed(false);
    setDownloaded(false);
    audioEngine.playScannerComplete();
  };

  const handleSealWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishText.trim()) return;
    setWishSealed(true);
    audioEngine.playHatClick(3);
  };

  const handleDownloadStory = async () => {
    if (!reading || downloading) return;
    setDownloading(true);
    try {
      const dataUrl = await generateOracleStoryPng({
        crystalLabel: reading.crystalLabel,
        powerWord: reading.powerWord,
        omenPoem: reading.omenPoem,
        prophecy: reading.prophecy,
        luckyNumber: reading.luckyNumber,
        auraColor: reading.auraColor,
        seasonScores: reading.seasonScores,
        wishText: wishSealed ? wishText : wishText.trim(),
        userName,
      });
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `ice-oracle-2027.png`;
      a.click();
      setDownloaded(true);
      onNotify?.('کارت استوری فال کریستالی دانلود شد!');
      window.setTimeout(() => setDownloaded(false), 3000);
    } catch {
      onNotify?.('خطا در ساخت تصویر — دوباره امتحان کن.');
    } finally {
      setDownloading(false);
    }
  };

  const handleOpenChat = () => {
    if (!reading || !onChatWithSanta) return;
    const wishBit = wishText.trim() ? ` و آرزوم برای ۲۰۲۷ اینه: «${wishText.trim()}»` : '';
    const userText = `بابانوئل، فال ${reading.crystalLabel} رو گرفتم! کلمه قدرت ۲۰۲۷ من «${reading.powerWord}» درومد (عدد شانس ${toPersianDigits(reading.luckyNumber)})${wishBit}. نظرت چیه؟`;
    const replyByPersona: Record<PersonaId, string> = {
      kind: `هوهوهو! «${reading.powerWord}» یکی از درخشان‌ترین نشانه‌های گوی برفی من هست! ${wishText.trim() ? `آرزوی «${wishText.trim()}» رو هم با مهر طلایی گذاشتم بالای لیست سال ۲۰۲۷!` : 'هر وقت آرزویی داشتی همینجا بهم بگو!'}`,
      iranian: `ماشالله به این فال یلدایی! کلمه «${reading.powerWord}» با رنگ هاله ${reading.auraColor} دقیقاً به دلت می‌شینه رفیق! ${wishText.trim() ? `اون آرزوی «${wishText.trim()}» هم ایشالله تا بهار جور میشه — شیرینی‌ش یادت نره!` : 'حالا اگه سوال دیگه‌ای هم درباره ۲۰۲۷ داری در خدمتم!'}`,
      grumpy: `«${reading.powerWord}»؟ خوبه، حداقل این فال حال‌وهوای منو از خستگی درآورد! عدد شانست ${toPersianDigits(reading.luckyNumber)} هست؛ ${wishText.trim() ? `آرزوی «${wishText.trim()}» هم ثبت شد که بعداً یادم نره.` : 'اگه آرزویی داری همینجا بنویس.'}`,
    };
    onChatWithSanta(userText, replyByPersona[persona]);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-[#020816]/88"
      role="dialog"
      aria-modal="true"
      aria-label="فال کریستالی یخی و گوی آرزوی ۲۰۲۷"
    >
      <div className="relative w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-3xl p-4 sm:p-6 flex flex-col gap-4 bg-gradient-to-b from-[#071A2F]/98 via-[#071326]/98 to-[#050C18]/98 border border-sky-300/45 shadow-[0_24px_64px_rgba(0,0,0,0.75),0_0_40px_rgba(56,189,248,0.22)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-sky-300 mb-1">
              <Snowflake className="w-3.5 h-3.5" />
              <span>جعبه بلوری یخی · فال زمستانی و گوی آرزو</span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-sky-300" />
              <span>پیش‌بینی کریستالی سال ۲۰۲۷</span>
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

        {/* Step 1: Pick 1 of 3 Glowing Frost Crystals */}
        <div className="flex flex-col gap-2">
          <p className="text-xs text-sky-100/85">
            {reading ? 'می‌تونی بلور دیگه‌ای رو هم لمس کنی:' : 'یکی از سه بلور یخی رو لمس کن تا فال و کلمه قدرت ۲۰۲۷ تو ذوب بشه:'}
          </p>
          <div className="grid grid-cols-3 gap-2">
            {CRYSTAL_PATHS.map((c) => {
              const Icon = c.icon;
              const active = selectedPath === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handlePickCrystal(c.id)}
                  className={`flex flex-col items-center text-center gap-1.5 rounded-2xl p-3 border transition-all bg-gradient-to-b ${c.gradient} ${
                    active
                      ? 'border-sky-200 scale-[1.03] shadow-[0_0_24px_rgba(56,189,248,0.45)]'
                      : 'border-white/15 hover:border-sky-300/60 hover:scale-[1.02]'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-white/12 border border-white/20 flex items-center justify-center">
                    <Icon className="w-4 h-4 text-sky-100" />
                  </div>
                  <span className="text-[11px] font-black text-white leading-tight">{c.label}</span>
                  <span className="hidden sm:block text-[9px] text-sky-100/75 leading-tight">{c.sub}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Step 2: Crystal Oracle Result */}
        {reading && (
          <div className="speech-in flex flex-col gap-3">
            <div className="rounded-2xl bg-gradient-to-br from-sky-500/15 via-indigo-500/12 to-emerald-500/12 border border-sky-300/40 p-4 text-center">
              <div className="text-[10px] font-bold text-sky-200 mb-1">کلمه قدرت سال ۲۰۲۷ تو</div>
              <div className="text-3xl font-black text-white tracking-tight drop-shadow-[0_0_18px_rgba(56,189,248,0.7)]">
                «{reading.powerWord}»
              </div>
              <p className="mt-2.5 text-xs italic text-[#FFE082] leading-relaxed">
                {reading.omenPoem}
              </p>
              <p className="mt-2.5 text-xs text-slate-100 leading-relaxed bg-white/[0.06] rounded-xl p-3 border border-white/10 text-right">
                {reading.prophecy}
              </p>

              <div className="grid grid-cols-2 gap-2 mt-3 text-[11px]">
                <div className="rounded-xl bg-[#071A2F]/80 border border-sky-300/25 py-2 px-2">
                  <span className="text-slate-400">عدد شانس: </span>
                  <strong className="text-[#FFD166] tabular-nums">{toPersianDigits(reading.luckyNumber)}</strong>
                </div>
                <div className="rounded-xl bg-[#071A2F]/80 border border-sky-300/25 py-2 px-2">
                  <span className="text-slate-400">رنگ هاله: </span>
                  <strong className="text-sky-200">{reading.auraColor}</strong>
                </div>
              </div>

              {/* Season Energy Meters */}
              <div className="grid grid-cols-4 gap-2 mt-3 text-[10px] text-center">
                {[
                  { label: 'بهار', val: reading.seasonScores.spring },
                  { label: 'تابستان', val: reading.seasonScores.summer },
                  { label: 'پاییز', val: reading.seasonScores.autumn },
                  { label: 'زمستان', val: reading.seasonScores.winter },
                ].map((s) => (
                  <div key={s.label} className="flex flex-col items-center gap-1">
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-l from-[#FFD166] to-sky-300"
                        style={{ width: `${s.val}%` }}
                      />
                    </div>
                    <span className="text-slate-300">{s.label}</span>
                    <span className="font-bold text-sky-200 tabular-nums">{toPersianDigits(s.val)}٪</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Wish Seal inside Snow Globe */}
            <form
              onSubmit={handleSealWish}
              className="rounded-2xl bg-white/[0.05] border border-sky-200/25 p-3.5 flex flex-col gap-2"
            >
              <div className="text-xs font-bold text-sky-200 flex items-center gap-1.5">
                <Snowflake className="w-3.5 h-3.5" />
                <span>یک آرزوی ۲۰۲۷ را در این گوی یخی مهروموم کن</span>
              </div>
              {wishSealed ? (
                <div className="flex items-center gap-2 rounded-xl bg-emerald-500/18 border border-emerald-400/50 px-3 py-2.5 text-xs font-bold text-emerald-200">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>آرزوی «{wishText}» با نور شفق مهروموم شد!</span>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={90}
                    value={wishText}
                    onChange={(e) => setWishText(e.target.value)}
                    placeholder="مثلاً: سفر رویایی، موفقیت تحصیلی، سلامتی..."
                    className="flex-1 min-w-0 rounded-xl bg-[#071324] border border-sky-300/35 px-3 py-2 text-xs text-white placeholder:text-slate-400/80 focus:border-sky-300 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-b from-sky-300 to-sky-500 text-[#051220] text-xs font-black shrink-0 flex items-center gap-1 hover:brightness-110 transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>مهر</span>
                  </button>
                </div>
              )}
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void handleDownloadStory()}
                disabled={downloading}
                className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-l from-[#38BDF8] to-[#FFB703] text-[#05101F] text-xs font-black flex items-center justify-center gap-1.5 hover:brightness-110 disabled:opacity-60 transition"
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
        )}
      </div>
    </div>
  );
}
