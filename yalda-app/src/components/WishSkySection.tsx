import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, Copy, RefreshCw, Send, Share2, Star } from 'lucide-react';
import { YALDA_IMAGES } from '../data/yaldaData';
import { loadStorage, playYaldaSound, saveStorage, toFa } from '../utils/yaldaHelpers';

interface WishSkySectionProps {
  soundEnabled: boolean;
  onAfterShare?: (label: string) => void;
}

interface WishEntry {
  id: string;
  name: string;
  createdAt: string;
  isLocal?: boolean;
}

interface SkyStar {
  x: number;
  y: number;
  r: number;
  phase: number;
  custom: boolean;
  warm: boolean;
  label?: string;
}

const DEFAULT_SUPABASE_URL = 'https://yjgqjelwdzvehfhyvmbz.supabase.co';
const DEFAULT_SUPABASE_KEY = 'sb_publishable_xYHVci9MEuPjkUCpJEpUzg_FwJLMG1z';

const SUPABASE_URL = String(
  import.meta.env.VITE_SUPABASE_URL || DEFAULT_SUPABASE_URL
).replace(/\/$/, '');
const SUPABASE_KEY = String(
  import.meta.env.VITE_SUPABASE_ANON_KEY || DEFAULT_SUPABASE_KEY
);
const WISHES_API = `${SUPABASE_URL}/rest/v1/yalda_wishes`;
const LOCAL_WISHES_KEY = 'noqte-maks:yalda-wishes-v2';

export function WishSkySection({ soundEnabled, onAfterShare }: WishSkySectionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const starsRef = useRef<SkyStar[]>([]);
  const [litCount, setLitCount] = useState(0);
  const [sharedWishes, setSharedWishes] = useState<WishEntry[]>([]);
  const [sharedTotal, setSharedTotal] = useState<number | null>(null);
  const [localWishes, setLocalWishes] = useState<WishEntry[]>(() =>
    loadStorage<WishEntry[]>(LOCAL_WISHES_KEY, [])
  );
  const [loadingWall, setLoadingWall] = useState(false);
  const [wallNotice, setWallNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [wishText, setWishText] = useState('');
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [lastSubmittedName, setLastSubmittedName] = useState('');
  const [linkCopied, setLinkCopied] = useState(false);

  // Merge shared database stars with local stars (deduping recent submissions)
  const displayedWishes: WishEntry[] = [
    ...sharedWishes,
    ...localWishes.filter(
      (lw) => !sharedWishes.some((sw) => sw.name === lw.name)
    ),
  ].slice(0, 60);

  const loadSharedWall = useCallback(async () => {
    if (!SUPABASE_URL.startsWith('https://') || !SUPABASE_KEY) return;
    setLoadingWall(true);
    try {
      const res = await fetch(
        `${WISHES_API}?select=id,display_name,created_at&order=created_at.desc&limit=120`,
        {
          headers: {
            apikey: SUPABASE_KEY,
            Prefer: 'count=exact',
          },
          cache: 'no-store',
        }
      );
      if (!res.ok) {
        if (res.status === 401 || res.status === 403 || res.status === 400) {
          setWallNotice(
            'ثبت آرزو فعال است؛ برای نمایش عمومی نام همهٔ ستاره‌ها در Supabase، فایل supabase/yalda-wishes-public-names.sql را در SQL Editor اجرا کنید.'
          );
        } else {
          setWallNotice('دریافت فهرست مشترک ستاره‌ها موقتاً انجام نشد؛ ستاره‌های محلی شما نمایش داده می‌شوند.');
        }
        return;
      }

      const data = await res.json();
      const rows = Array.isArray(data) ? data : [];
      const range = res.headers.get('content-range') || '';
      const rawTotal = range.includes('/') ? range.split('/').pop() || '' : '';
      const parsedTotal = /^\d+$/.test(rawTotal) ? Number(rawTotal) : rows.length;

      const mapped: WishEntry[] = rows.map((row: { id?: string | number; display_name?: string; created_at?: string }) => ({
        id: String(row.id ?? `${Date.now()}-${Math.random()}`),
        name: String(row.display_name || 'همراه شب').trim() || 'همراه شب',
        createdAt: String(row.created_at || ''),
      }));

      setSharedWishes(mapped);
      setSharedTotal(parsedTotal);
      setWallNotice(null);

      // Reflect public wishes as warm stars in the night sky canvas
      const existingLabels = new Set(
        starsRef.current.filter((s) => s.custom && s.label).map((s) => s.label)
      );
      mapped.slice(0, 28).forEach((entry, i) => {
        if (existingLabels.has(entry.name)) return;
        starsRef.current.push({
          x: 0.08 + (((i * 37 + entry.name.length * 13) % 84) / 100),
          y: 0.1 + (((i * 29 + entry.name.charCodeAt(0)) % 56) / 100),
          r: 2.9,
          phase: i * 0.7,
          custom: true,
          warm: true,
          label: entry.name,
        });
      });
    } catch {
      setWallNotice('ارتباط با آسمان مشترک برقرار نشد؛ ستاره‌های ثبت‌شده در مرورگر شما همچنان نمایش داده می‌شوند.');
    } finally {
      setLoadingWall(false);
    }
  }, []);

  useEffect(() => {
    loadSharedWall();
    const timer = window.setInterval(loadSharedWall, 30000);
    return () => window.clearInterval(timer);
  }, [loadSharedWall]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (starsRef.current.length === 0) {
      starsRef.current = Array.from({ length: 78 }, () => ({
        x: Math.random(),
        y: Math.random() * 0.72,
        r: Math.random() < 0.16 ? 2.1 : 0.85 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        custom: false,
        warm: Math.random() < 0.35,
      }));
    }

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 800;
    const height = 340;
    let t = 0;
    let raf = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(280, rect.width || 800);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      const stars = starsRef.current;
      const groups = [
        [2, 9, 17, 25],
        [14, 28, 39],
        [45, 53, 62],
      ];
      ctx.strokeStyle = 'rgba(214, 174, 104, 0.2)';
      ctx.lineWidth = 0.85;
      groups.forEach((group) => {
        ctx.beginPath();
        group.forEach((idx, i) => {
          const s = stars[idx];
          if (!s) return;
          if (i === 0) ctx.moveTo(s.x * width, s.y * height);
          else ctx.lineTo(s.x * width, s.y * height);
        });
        ctx.stroke();
      });

      for (const s of stars) {
        const px = s.x * width;
        const py = s.y * height;
        const pulse = reduceMotion ? 1 : 0.72 + 0.28 * Math.sin(t * 0.03 + s.phase);

        if (s.custom) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(214, 174, 104, ${0.38 * pulse})`;
          ctx.lineWidth = 1.1;
          ctx.arc(px, py, s.r + 6 + (reduceMotion ? 0 : Math.sin(t * 0.04 + s.phase) * 2), 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.fillStyle = s.custom
          ? '#F6D897'
          : s.warm
          ? `rgba(214, 174, 104, ${0.78 * pulse})`
          : `rgba(244, 239, 230, ${0.8 * pulse})`;
        ctx.shadowColor = s.custom ? '#F6D897' : 'transparent';
        ctx.shadowBlur = s.custom ? 12 : 0;
        ctx.arc(px, py, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        if (s.custom || s.r > 1.8) {
          ctx.strokeStyle = s.custom ? 'rgba(246, 216, 151, 0.7)' : 'rgba(244, 239, 230, 0.35)';
          ctx.lineWidth = 0.9;
          const arm = s.custom ? s.r * 2.8 : s.r * 2.1;
          ctx.beginPath();
          ctx.moveTo(px - arm, py);
          ctx.lineTo(px + arm, py);
          ctx.moveTo(px, py - arm);
          ctx.lineTo(px, py + arm);
          ctx.stroke();
        }
      }

      if (!reduceMotion) {
        t += 1;
        raf = window.requestAnimationFrame(draw);
      }
    };

    resize();
    draw();
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      window.removeEventListener('resize', resize);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, []);

  const addStarAt = (xNorm: number, yNorm: number, label?: string) => {
    starsRef.current.push({
      x: Math.max(0.04, Math.min(0.96, xNorm)),
      y: Math.max(0.08, Math.min(0.84, yNorm)),
      r: 3.6,
      phase: Math.random() * Math.PI * 2,
      custom: true,
      warm: true,
      label,
    });
    setLitCount((c) => c + 1);
    playYaldaSound('star', soundEnabled);
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    addStarAt((e.clientX - rect.left) / rect.width, (e.clientY - rect.top) / rect.height);
  };

  const handleWishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return;

    const cleanName = nameInput.trim();
    const cleanWish = wishText.trim();
    if (!cleanName || cleanName.length > 28 || !cleanWish || cleanWish.length > 180 || !consent) {
      return;
    }
    if (/https?:\/\/|www\./i.test(cleanWish)) {
      setStatusMsg('لطفاً در متن آرزو لینک وارد نکنید.');
      return;
    }

    setSubmitting(true);
    setStatusMsg('در حال سپردن آرزو به آسمان مشترک…');

    // Save locally immediately so the user always sees their star
    const localEntry: WishEntry = {
      id: `local-${Date.now()}`,
      name: cleanName,
      createdAt: new Date().toISOString(),
      isLocal: true,
    };

    try {
      const res = await fetch(WISHES_API, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_KEY,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ display_name: cleanName, wish: cleanWish }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      setLocalWishes((prev) => {
        const next = [localEntry, ...prev].slice(0, 30);
        saveStorage(LOCAL_WISHES_KEY, next);
        return next;
      });
      addStarAt(0.18 + Math.random() * 0.64, 0.14 + Math.random() * 0.45, cleanName);
      setLastSubmittedName(cleanName);
      setNameInput('');
      setWishText('');
      setConsent(false);
      setStatusMsg('آرزویت با موفقیت در آسمان مشترک ثبت شد؛ نامت روشن ماند و متن آرزویت خصوصی می‌ماند.');
      playYaldaSound('success', soundEnabled);
      await loadSharedWall();
    } catch {
      setLocalWishes((prev) => {
        const next = [localEntry, ...prev].slice(0, 30);
        saveStorage(LOCAL_WISHES_KEY, next);
        return next;
      });
      addStarAt(0.18 + Math.random() * 0.64, 0.14 + Math.random() * 0.45, cleanName);
      setLastSubmittedName(cleanName);
      setNameInput('');
      setWishText('');
      setConsent(false);
      setStatusMsg('اتصال ثبت عمومی موقتاً برقرار نشد؛ ستارهٔ تو فعلاً در این مرورگر روشن و ذخیره شد.');
    } finally {
      setSubmitting(false);
    }
  };

  const countLabel =
    sharedTotal !== null
      ? `${toFa(Math.max(sharedTotal, displayedWishes.length))} ستاره ثبت شده`
      : `${toFa(displayedWishes.length)} ستاره`;

  const skyShareUrl =
    typeof window !== 'undefined'
      ? `${window.location.href.split('#')[0]}#wish-sky`
      : 'https://amiralisatvati.github.io/noqte-maks/yalda.html#wish-sky';

  const skyShareText = lastSubmittedName
    ? `من ستارهٔ «${lastSubmittedName}» را در آسمان آرزوهای یلدای نقطه‌مکث روشن کردم! تو هم ستاره‌ات را روشن کن:`
    : 'در آسمان آرزوهای شب یلدای نقطه‌مکث، یک ستاره با نام خودت روشن کن تا برای همه بدرخشد:';

  const skyTelegramHref = `https://t.me/share/url?url=${encodeURIComponent(
    skyShareUrl
  )}&text=${encodeURIComponent(skyShareText)}`;

  const handleCopySkyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${skyShareText}\n${skyShareUrl}`);
      setLinkCopied(true);
      playYaldaSound('success', soundEnabled);
      window.setTimeout(() => setLinkCopied(false), 2400);
      onAfterShare?.('دعوت‌نامهٔ آسمان آرزوها کپی شد');
    } catch {
      setStatusMsg('کپی خودکار انجام نشد؛ می‌توانید از لینک تلگرام استفاده کنید.');
    }
  };

  const handleNativeShareSky = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'آسمان آرزوهای شب یلدا',
          text: skyShareText,
          url: skyShareUrl,
        });
        onAfterShare?.('ممنون که آسمان آرزوها را به اشتراک گذاشتی');
        return;
      }
      await handleCopySkyLink();
    } catch {
      // user cancelled share
    }
  };

  return (
    <section
      id="wish-sky"
      aria-labelledby="wish-sky-title"
      className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs text-[#D6AE68] mb-3">۰۶ · ستاره‌های مشترک شب بلند</p>
          <h2
            id="wish-sky-title"
            className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-3"
          >
            آسمان آرزوها
          </h2>
          <p className="text-base text-[#B7B0A3] leading-[1.85]">
            نام یا لقبت را ثبت کن تا ستاره‌ات برای همهٔ بازدیدکنندگان این آسمان روشن بماند؛ متن آرزوی تو همواره خصوصی می‌ماند.
          </p>
        </div>

        {/* Interactive Night Sky Canvas */}
        <div className="relative rounded-2xl overflow-hidden border border-[#F4EFE6]/12 bg-[#090D16] mb-10">
          <img
            src={YALDA_IMAGES.nightSkyArchive}
            alt="آسمان پرستارهٔ شب یلدا بر فراز پشت‌بام‌های کهن"
            referrerPolicy="no-referrer"
            className="w-full h-[340px] object-cover object-center opacity-70"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-b from-[#090D16]/45 via-transparent to-[#090D16]/85"
          />
          <canvas
            ref={canvasRef}
            onClick={handleCanvasClick}
            role="button"
            tabIndex={0}
            aria-label="برای روشن کردن ستاره روی آسمان کلیک کن"
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                addStarAt(0.2 + Math.random() * 0.6, 0.18 + Math.random() * 0.45);
              }
            }}
            className="absolute inset-0 w-full h-[340px] cursor-crosshair focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE68]"
          />
          <div className="absolute bottom-4 inset-x-6 flex flex-wrap items-center justify-between gap-2 pointer-events-none text-xs">
            <span className="text-[#F4EFE6]/85">
              برای روشن کردن ستاره، هر جای آسمان را لمس کن
            </span>
            <span className="text-[#D6AE68] tabular-nums">
              {litCount > 0 ? `${toFa(litCount)} ستاره در این بازدید روشن کردی` : countLabel}
            </span>
          </div>
        </div>

        {/* Wish Form & Public Registered Star Names */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          <form onSubmit={handleWishSubmit} className="lg:col-span-6 space-y-5">
            <div>
              <label htmlFor="wish-name" className="block text-xs text-[#B7B0A3] mb-2">
                نام یا لقب تو (نمایش عمومی)
              </label>
              <input
                id="wish-name"
                type="text"
                maxLength={28}
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="مثلاً: سارا یا ماه‌تاب"
                className="w-full h-11 px-4 rounded-xl bg-[#0F1523] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-sm text-[#F4EFE6] placeholder:text-[#8E887C]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="wish-text" className="text-xs text-[#B7B0A3]">
                  آرزوی یلدایی تو (کاملاً خصوصی)
                </label>
                <span className="text-[11px] text-[#8E887C] tabular-nums">
                  {toFa(wishText.length)} از ۱۸۰ نویسه
                </span>
              </div>
              <textarea
                id="wish-text"
                rows={3}
                maxLength={180}
                required
                value={wishText}
                onChange={(e) => setWishText(e.target.value)}
                placeholder="آرزویت را در چند جمله بنویس…"
                className="w-full p-4 rounded-xl bg-[#0F1523] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-sm text-[#F4EFE6] placeholder:text-[#8E887C] resize-none leading-relaxed"
              />
            </div>

            {/* Spam honeypot */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
            />

            <label className="flex items-start gap-2.5 text-xs text-[#B7B0A3] leading-relaxed cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                required
                className="mt-1 accent-[#B82E46] w-4 h-4 shrink-0"
              />
              <span>
                می‌پذیرم نام یا لقبم در فهرست عمومی ستاره‌ها نمایش داده شود؛ متن آرزویم منتشر نمی‌شود.
              </span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2.5 rounded-lg bg-[#B82E46] hover:bg-[#D6415C] disabled:opacity-60 text-sm font-medium text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{submitting ? 'در حال ثبت…' : 'سپردن آرزو به آسمان'}</span>
            </button>

            {statusMsg && (
              <p role="status" aria-live="polite" className="text-xs text-[#D6AE68] leading-relaxed">
                {statusMsg}
              </p>
            )}

            {/* Dedicated invite/share area for Wish Sky */}
            <div className="pt-5 mt-2 border-t border-[#F4EFE6]/10 space-y-3">
              <p className="text-xs text-[#B7B0A3]">
                {lastSubmittedName
                  ? `ستارهٔ «${lastSubmittedName}» روشن شد — دوستانت را هم به این آسمان دعوت کن:`
                  : 'این آسمان را با دیگران به اشتراک بگذار تا آن‌ها هم ستارهٔ خود را روشن کنند:'}
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={skyTelegramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onAfterShare?.('دعوت‌نامهٔ آسمان آرزوها در تلگرام باز شد')}
                  className="px-4 py-2 rounded-lg bg-[#1E3348] hover:bg-[#26425E] border border-[#7DA4B8]/35 text-xs sm:text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors"
                >
                  <Send className="w-3.5 h-3.5 text-[#9FD0E8]" aria-hidden="true" />
                  <span>دعوت در تلگرام</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopySkyLink}
                  className="px-4 py-2 rounded-lg border border-[#F4EFE6]/18 hover:border-[#D6AE68]/70 text-xs sm:text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {linkCopied ? <Check className="w-3.5 h-3.5 text-[#D6AE68]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{linkCopied ? 'لینک کپی شد' : 'کپی لینک دعوت'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNativeShareSky}
                  className="px-4 py-2 rounded-lg border border-[#F4EFE6]/18 hover:border-[#D6AE68]/70 text-xs sm:text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>اشتراک سریع</span>
                </button>
              </div>
            </div>
          </form>

          <div className="lg:col-span-6 pt-2 lg:pt-6 border-t lg:border-t-0 lg:border-r border-[#F4EFE6]/10 lg:pr-12">
            <div className="flex items-center justify-between gap-4 pb-4 mb-5 border-b border-[#F4EFE6]/10">
              <h3 className="font-poetry text-2xl font-bold text-[#F4EFE6]">
                ستاره‌های ثبت‌شده
              </h3>
              <div className="flex items-center gap-3 text-xs text-[#B7B0A3]">
                <span className="tabular-nums">{countLabel}</span>
                <button
                  type="button"
                  onClick={loadSharedWall}
                  aria-label="به‌روزرسانی فهرست ستاره‌ها"
                  className="p-1.5 rounded-md border border-[#F4EFE6]/12 hover:border-[#D6AE68]/60 text-[#B7B0A3] hover:text-[#D6AE68] transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingWall ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>

            {wallNotice && (
              <p className="text-[11px] text-[#D6AE68]/90 leading-relaxed mb-4 pb-3 border-b border-[#F4EFE6]/8">
                {wallNotice}
              </p>
            )}

            {displayedWishes.length === 0 ? (
              <p className="text-sm text-[#8E887C] leading-relaxed py-6">
                هنوز نامی نمایش داده نشده است. نخستین ستارهٔ این آسمان را با نام خودت روشن کن.
              </p>
            ) : (
              <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-3">
                {displayedWishes.map((w) => (
                  <li
                    key={w.id}
                    className="py-2 border-b border-[#F4EFE6]/8 text-sm text-[#E8DFCE] flex items-center gap-2"
                  >
                    <Star className="w-3.5 h-3.5 text-[#D6AE68] shrink-0" aria-hidden="true" />
                    <span className="truncate">{w.name}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
