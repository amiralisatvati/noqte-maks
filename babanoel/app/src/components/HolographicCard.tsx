import { useRef, useState } from 'react';
import { Crown, Download, Gift, RotateCcw, Sparkles, Check, MessageCircleHeart } from 'lucide-react';
import {
  ASSETS,
  RARITY_STYLES,
  toPersianDigits,
  type GiftCardData,
  type NaughtyNiceResult,
} from '../data/santaContent';
import { generateStoryPng } from '../lib/storyCanvas';
import { GiftEmblemSvg } from './GiftEmblemSvg';
import { SnowButton } from './SnowButton';

interface HolographicCardProps {
  card: GiftCardData;
  naughtyNice: NaughtyNiceResult;
  initialUserName: string;
  vipUnlocked: boolean;
  onOpenShareModal: () => void;
  onOpenChat: () => void;
  onReset: () => void;
  onNotify: (msg: string) => void;
}

export function HolographicCard({
  card,
  naughtyNice,
  initialUserName,
  vipUnlocked,
  onOpenShareModal,
  onOpenChat,
  onReset,
  onNotify,
}: HolographicCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [userName, setUserName] = useState(initialUserName);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const rStyle = RARITY_STYLES[card.rarity];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const ry = (px - 0.5) * 20;
    const rx = (0.5 - py) * 20;
    setTilt({ rx, ry, gx: px * 100, gy: py * 100, active: true });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });
  };

  const handleDownloadStory = async () => {
    setDownloading(true);
    try {
      const dataUrl = await generateStoryPng({
        card,
        naughtyNice,
        userName,
        vipUnlocked,
      });
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `santa-magic-box-2027.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloaded(true);
      onNotify('کارت استوری ۱۰۸۰×۱۹۲۰ با کیفیت عالی دانلود شد!');
      window.setTimeout(() => setDownloaded(false), 2600);
    } catch {
      onNotify('خطا در ساخت تصویر استوری، دوباره امتحان کن.');
    } finally {
      setDownloading(false);
    }
  };

  const displayName = userName.trim() || 'نام تو این‌جا حکاکی میشه';

  return (
    <div className="relative z-20 w-full max-w-5xl mx-auto px-4 flex flex-col lg:flex-row items-center lg:items-start justify-center gap-8 lg:gap-12 pt-2 pb-10">
      {/* 3D Tilt Holographic Collectible Tarot Card */}
      <div className="card-enter w-full max-w-[366px] shrink-0" style={{ perspective: '1300px' }}>
        <div
          ref={cardRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="relative rounded-[28px] p-[2.5px] select-none will-change-transform"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${tilt.active ? 1.03 : 1})`,
            transition: tilt.active
              ? 'transform 0.08s linear'
              : 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)',
            background: `linear-gradient(135deg, ${rStyle.accentHex}, rgba(255,255,255,0.75), ${rStyle.secondaryHex}, ${rStyle.accentHex})`,
            boxShadow: `0 30px 72px rgba(0,0,0,0.68), 0 0 54px ${rStyle.glow}`,
          }}
        >
          {/* Inner Art Surface with Bespoke Celestial Card Background */}
          <div className="relative rounded-[26px] p-6 overflow-hidden flex flex-col items-center text-center min-h-[516px] bg-[#060B19]">
            <img
              src={ASSETS.storyCardBg}
              alt=""
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-85 pointer-events-none"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(180deg, rgba(6,11,25,0.22) 0%, rgba(6,11,25,0.52) 45%, rgba(6,11,25,0.84) 100%)',
              }}
            />

            {/* Dynamic Iridescent Rainbow Holographic Foil Overlay */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 mix-blend-color-dodge transition-opacity duration-300"
              style={{
                opacity: tilt.active ? 0.58 : 0.28,
                background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,255,255,0.85) 0%, rgba(255,183,3,0.45) 18%, rgba(56,189,248,0.45) 38%, rgba(167,139,250,0.42) 58%, rgba(16,185,129,0.32) 76%, transparent 92%)`,
              }}
            />

            {/* Sweeping Light Gleam */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div
                className="foil-sweep w-1/3 h-full"
                style={{
                  background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent)',
                }}
              />
            </div>

            {/* Rarity Header */}
            <div
              className="relative z-10 flex items-center justify-center gap-2 text-xs font-extrabold mb-3 drop-shadow"
              style={{ color: rStyle.badgeColor }}
            >
              {vipUnlocked ? <Crown className="w-3.5 h-3.5 text-[#FFB703]" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{vipUnlocked ? `نسخه VIP · ${card.rarityLabel}` : `کارت ${card.rarityLabel}`}</span>
              <span aria-hidden="true" className="text-white/35">·</span>
              <span className="tabular-nums text-slate-200">{card.serialCode}</span>
            </div>

            {/* Central Emblem */}
            <div className="relative z-10 my-1">
              <GiftEmblemSvg emblem={card.emblem} accent={rStyle.accentHex} size={96} />
            </div>

            {/* Engraved Name in Gold */}
            <div className="relative z-10 mt-2 mb-3 w-full">
              <p className="text-[11px] text-amber-100/80 mb-0.5">حکاکی‌شده برای</p>
              <p
                className={`text-2xl font-black truncate px-2 ${
                  userName.trim() ? 'gold-emboss' : 'text-amber-200/45 font-medium text-base'
                }`}
              >
                {displayName}
              </p>
            </div>

            {/* Title */}
            <h3 className="relative z-10 text-lg font-extrabold text-white leading-snug mb-3 drop-shadow">
              {card.title}
            </h3>

            {/* Divider */}
            <div
              className="relative z-10 w-24 h-px mb-3"
              style={{ background: `linear-gradient(90deg, transparent, ${rStyle.accentHex}, transparent)` }}
            />

            {/* 2027 Fortune Prediction */}
            <p className="relative z-10 text-[13.5px] leading-relaxed text-slate-100 mb-5 flex-1 drop-shadow">
              {card.fortune}
            </p>

            {/* Footer stats */}
            <div className="relative z-10 w-full pt-3 border-t border-white/15 flex flex-col gap-1.5 text-[11px]">
              <div className="flex items-center justify-center gap-2 text-emerald-300 font-bold tabular-nums">
                <span>{toPersianDigits(naughtyNice.nicePercent)}٪ بچه خوب</span>
                <span aria-hidden="true" className="text-white/30">·</span>
                <span className="text-rose-300">{toPersianDigits(naughtyNice.naughtyPercent)}٪ شیطنت</span>
              </div>
              <div className="flex items-center justify-center gap-2 text-amber-100/85">
                <span>ماه شانس: {card.luckyMonth}</span>
                <span aria-hidden="true" className="text-white/25">·</span>
                <span>نشانه: {card.luckyItem}</span>
              </div>
            </div>
          </div>
        </div>
        <p className="mt-2.5 text-center text-[11px] text-slate-300">
          کارت رو حرکت بده تا افکت هولوگرافیک و ورق طلایش بدرخشه!
        </p>
      </div>

      {/* Personalization & Viral Actions Panel */}
      <div className="w-full max-w-md glass-panel-gold rounded-3xl p-6 md:p-7 flex flex-col gap-4">
        <div>
          <p className="text-xs font-semibold text-[#FFD166] mb-1">
            خلق‌شده اختصاصی با هوش مصنوعی بابانوئل
          </p>
          <h2 className="text-xl md:text-2xl font-black text-white mb-1.5">
            اسمت را با طلا حک کن و استوری بساز
          </h2>
          <p className="text-xs md:text-sm text-slate-300 leading-relaxed">
            تصویر استوری اختصاصی <span className="tabular-nums font-bold text-white">۱۰۸۰×۱۹۲۰</span> با پس‌زمینه طلایی آسمان شب آماده دانلود است.
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="engraved-name" className="text-xs font-semibold text-slate-200">
            نام حک‌شده روی کارت
          </label>
          <input
            id="engraved-name"
            type="text"
            maxLength={28}
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="مثلاً: سارا، امیر، ..."
            className="w-full rounded-xl bg-[#07101C]/88 border border-[#FFB703]/40 px-4 py-3 text-sm text-white placeholder:text-slate-400/70 focus:border-[#FFB703] focus:outline-none transition-colors"
          />
        </div>

        <div className="flex flex-col gap-3">
          <SnowButton
            variant="gold"
            onClick={handleDownloadStory}
            disabled={downloading}
            className="w-full py-3.5"
          >
            {downloaded ? (
              <>
                <Check className="w-4 h-4 shrink-0" />
                <span>استوری دانلود شد!</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4 shrink-0" />
                <span>{downloading ? 'در حال ساخت استوری...' : 'دانلود کارت استوری'}</span>
              </>
            )}
          </SnowButton>

          <SnowButton
            variant="crimson"
            onClick={onOpenShareModal}
            className="w-full py-3.5"
          >
            <Gift className="w-4 h-4 shrink-0" />
            <span>ارسال جعبه مهروموم‌شده برای دوست</span>
          </SnowButton>

          <button
            type="button"
            onClick={onOpenChat}
            className="w-full glass-panel rounded-xl py-3 text-xs md:text-sm font-semibold text-emerald-300 hover:text-emerald-200 hover:bg-white/10 inline-flex items-center justify-center gap-2 transition"
          >
            <MessageCircleHeart className="w-4 h-4" />
            <span>گفتگوی زنده با بابانوئل درباره فالت</span>
          </button>
        </div>

        <div className="rounded-2xl bg-white/[0.05] border border-white/12 p-3.5 text-xs leading-relaxed text-slate-200">
          <span className="font-bold text-[#FFD166]">پرونده شیطنت: </span>
          {naughtyNice.reason}
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-2 text-xs text-slate-300 hover:text-white transition-colors py-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>بازگشت به گوی برفی</span>
        </button>
      </div>
    </div>
  );
}
