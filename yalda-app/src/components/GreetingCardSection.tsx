import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, RefreshCw, Share2 } from 'lucide-react';
import { GREETING_THEMES, GREETING_VERSES, type CardTheme } from '../data/yaldaData';
import { copyTextSafely, getSharePageUrl, triggerSmartShare } from '../utils/shareHelper';
import { playYaldaSound } from '../utils/yaldaHelpers';

interface GreetingCardSectionProps {
  soundEnabled: boolean;
  externalCard?: { recipient: string; line1: string; line2: string; poet: string } | null;
  onAfterShare?: (label: string) => void;
}

type CardContent =
  | { kind: 'verse'; line1: string; line2: string; poet: string }
  | { kind: 'greeting'; label: string; text: string; signature: string };

type TextTab = 'verses' | 'greetings';

const READY_GREETINGS: Array<{ id: string; tone: string; text: string; signature: string }> = [
  {
    id: 'literary-warm',
    tone: 'ادبی',
    text: 'در بلندترین شب سال، گرمای نگاهت و روشنی کلامت کوتاه‌ترین راه به صبح است. یلدایت پر از نور و آرامش باد.',
    signature: 'با مهر · شب یلدا',
  },
  {
    id: 'family',
    tone: 'خانوادگی',
    text: 'یلدا یعنی یک دقیقه بیشتر کنار عزیزترین آدم‌های زندگی‌مان بمانیم و شکرگزار بودنشان باشیم. یلدایتان مبارک و دلتان خوش.',
    signature: 'دوستدار همیشگی',
  },
  {
    id: 'friendly',
    tone: 'صمیمی',
    text: 'انارت یاقوتی، فالت پر از خبرهای خوب و شبت پر از خنده‌های بی‌دغدغه. بلندترین شب سال در کنار تو خاطره می‌شود.',
    signature: 'رفیقِ روزهای روشن',
  },
  {
    id: 'formal',
    tone: 'رسمی',
    text: 'فرا رسیدن شب یلدا، آیین کهن همدلی و آغاز زمستان را صمیمانه تبریک می‌گویم. تندرستی، آرامش و روزهایی روشن برایتان آرزومندم.',
    signature: 'با احترام و آرزوی نیک',
  },
  {
    id: 'hopeful',
    tone: 'امیدوارانه',
    text: 'هر چقدر هم شب بلند باشد، سپیده‌دم در راه است. آرزو می‌کنم از این یلدا به بعد، روزهای روشن‌تر و خبرهای زیباتر سهم تو باشد.',
    signature: 'به امید صبح‌های روشن',
  },
  {
    id: 'short',
    tone: 'کوتاه',
    text: 'بلندترین شب سال هم با یک لبخند گرم و یک فنجان چای کنار تو کوتاه می‌شود. یلدایت مبارک!',
    signature: 'نقطه‌مکث · شب ۳۰ آذر',
  },
];

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseSize: number,
  weight: string,
  family: string
) {
  let size = baseSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (size > 22 && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  ctx.fillText(text, x, y, maxWidth);
}

function wrapGreetingLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawGreetingCard(
  canvas: HTMLCanvasElement,
  recipient: string,
  content: CardContent,
  theme: CardTheme
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const innerWidth = W - 190;

  // Deep gradient background
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, theme.bgStart);
  grad.addColorStop(0.5, theme.bgMid);
  grad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Soft candle halo
  const halo = ctx.createRadialGradient(W * 0.5, H * 0.36, 30, W * 0.5, H * 0.36, W * 0.72);
  halo.addColorStop(0, 'rgba(214, 174, 104, 0.16)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative starfield
  for (let i = 0; i < 48; i++) {
    const sx = ((i * 197 + 43) % (W - 80)) + 40;
    const sy = ((i * 131 + 29) % (H * 0.55)) + 30;
    const sr = i % 7 === 0 ? 2.4 : 1.1;
    ctx.beginPath();
    ctx.fillStyle = `rgba(244, 239, 230, ${0.15 + (i % 5) * 0.08})`;
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // Museum double border frame
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.globalAlpha = 0.2;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(66, 66, W - 132, H - 132);
  ctx.globalAlpha = 1;

  // Center crescent + ruby pomegranate emblem
  ctx.save();
  ctx.translate(W / 2, 225);
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, Math.PI * 2);
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Stylized pomegranate jewel
  ctx.beginPath();
  ctx.arc(0, 4, 20, 0, Math.PI * 2);
  ctx.fillStyle = '#B82E46';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-7, -14);
  ctx.lineTo(-10, -25);
  ctx.lineTo(-2, -18);
  ctx.lineTo(0, -28);
  ctx.lineTo(2, -18);
  ctx.lineTo(10, -25);
  ctx.lineTo(7, -14);
  ctx.closePath();
  ctx.fillStyle = theme.accent;
  ctx.fill();
  ctx.restore();

  // Typography (auto-fitted so long verses & greeting paragraphs never clip)
  ctx.textAlign = 'center';
  ctx.direction = 'rtl';

  ctx.fillStyle = theme.accent;
  ctx.font = '400 28px "Vazirmatn", sans-serif';
  ctx.fillText('شبِ یلدا مبارک', W / 2, 352);

  const displayName = recipient.trim() ? `برای ${recipient.trim()}` : 'برای همراه عزیز';
  ctx.fillStyle = theme.text;
  drawFittedText(ctx, displayName, W / 2, 452, innerWidth, 62, '700', '"Amiri", Georgia, serif');

  // Thin divider
  ctx.beginPath();
  ctx.moveTo(W / 2 - 120, 524);
  ctx.lineTo(W / 2 + 120, 524);
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.globalAlpha = 1;

  if (content.kind === 'verse') {
    ctx.fillStyle = theme.text;
    drawFittedText(ctx, content.line1, W / 2, 646, innerWidth, 44, '400', '"Amiri", Georgia, serif');
    drawFittedText(ctx, content.line2, W / 2, 732, innerWidth, 44, '400', '"Amiri", Georgia, serif');

    ctx.fillStyle = theme.accent;
    drawFittedText(ctx, `— ${content.poet}`, W / 2, 822, innerWidth, 25, '400', '"Vazirmatn", sans-serif');
  } else {
    ctx.fillStyle = theme.text;
    ctx.font = '400 36px "Amiri", Georgia, serif';
    const lines = wrapGreetingLines(ctx, content.text, innerWidth - 20, 4);
    const startY = lines.length <= 2 ? 645 : lines.length === 3 ? 616 : 592;
    lines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, startY + idx * 62);
    });
    ctx.fillStyle = theme.accent;
    drawFittedText(
      ctx,
      `— ${content.signature}`,
      W / 2,
      Math.max(848, startY + lines.length * 62 + 34),
      innerWidth,
      24,
      '400',
      '"Vazirmatn", sans-serif'
    );
  }

  // Quiet signature footer
  ctx.fillStyle = theme.text;
  ctx.globalAlpha = 0.65;
  ctx.font = '400 22px "Vazirmatn", sans-serif';
  ctx.fillText('بلندترین شب هم می‌گذرد؛ قصه و کلمه می‌مانند.', W / 2, H - 148);
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = 0.9;
  ctx.font = '700 28px "Amiri", Georgia, serif';
  ctx.fillText('نقطه‌مکث · شب ۳۰ آذر', W / 2, H - 100);
  ctx.globalAlpha = 1;
}

export function GreetingCardSection({
  soundEnabled,
  externalCard,
  onAfterShare,
}: GreetingCardSectionProps) {
  const [recipient, setRecipient] = useState('');
  const [themeId, setThemeId] = useState(GREETING_THEMES[0].id);
  const [textTab, setTextTab] = useState<TextTab>('verses');
  const [verseIdx, setVerseIdx] = useState(0);
  const [greetingId, setGreetingId] = useState(READY_GREETINGS[0].id);
  const [customVerse, setCustomVerse] = useState<{ line1: string; line2: string; poet: string } | null>(null);
  const [shareNote, setShareNote] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeTheme = GREETING_THEMES.find((t) => t.id === themeId) || GREETING_THEMES[0];
  const activeGreeting = READY_GREETINGS.find((g) => g.id === greetingId) || READY_GREETINGS[0];

  const activeContent: CardContent = customVerse
    ? { kind: 'verse', ...customVerse }
    : textTab === 'greetings'
    ? {
        kind: 'greeting',
        label: activeGreeting.tone,
        text: activeGreeting.text,
        signature: activeGreeting.signature,
      }
    : { kind: 'verse', ...GREETING_VERSES[verseIdx] };

  const activePlainText =
    activeContent.kind === 'verse'
      ? `${activeContent.line1}\n${activeContent.line2}\n— ${activeContent.poet}`
      : `${activeContent.text}\n— ${activeContent.signature}`;

  const flashNote = (msg: string) => {
    setShareNote(msg);
    window.setTimeout(() => setShareNote(''), 2600);
  };

  useEffect(() => {
    if (!externalCard) return;
    if (externalCard.recipient) setRecipient(externalCard.recipient);
    setTextTab('verses');
    setCustomVerse({
      line1: externalCard.line1,
      line2: externalCard.line2,
      poet: externalCard.poet,
    });
    flashNote('بیت فال شما روی کارت تبریک قرار گرفت.');
  }, [externalCard]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawGreetingCard(canvas, recipient, activeContent, activeTheme);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (canvasRef.current) {
          drawGreetingCard(canvasRef.current, recipient, activeContent, activeTheme);
        }
      });
    }
  }, [recipient, activeTheme, activeContent]);

  const randomizeCard = () => {
    setCustomVerse(null);
    const nextTheme = GREETING_THEMES[Math.floor(Math.random() * GREETING_THEMES.length)];
    setThemeId(nextTheme.id);
    if (textTab === 'greetings') {
      const idx = READY_GREETINGS.findIndex((g) => g.id === greetingId);
      setGreetingId(READY_GREETINGS[(idx + 1) % READY_GREETINGS.length].id);
    } else {
      setVerseIdx((prev) => (prev + 1) % GREETING_VERSES.length);
    }
    playYaldaSound('shuffle', soundEnabled);
  };

  const downloadCard = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'yalda-card-noqte-maks.png';
    a.click();
    playYaldaSound('success', soundEnabled);
    flashNote('تصویر کارت با کیفیت بالا ذخیره شد.');
    onAfterShare?.('کارت تبریک یلدا با موفقیت ذخیره شد');
  };

  const handleQuickCopy = async (id: string, text: string, notifyLabel?: string) => {
    const fullText = recipient.trim() ? `برای ${recipient.trim()}:\n${text}` : text;
    const ok = await copyTextSafely(fullText);
    if (ok) {
      setCopiedId(id);
      playYaldaSound('success', soundEnabled);
      flashNote(notifyLabel || 'متن تبریک کپی شد و آمادهٔ ارسال است.');
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2200);
      onAfterShare?.('متن تبریک یلدا کپی شد');
    } else {
      flashNote('کپی خودکار ممکن نشد؛ متن را انتخاب و کپی کنید.');
    }
  };

  const shareCard = () => {
    const greetingHeader = recipient.trim() ? `تبریک شب یلدا برای ${recipient.trim()}` : 'تبریک شب یلدا';
    void triggerSmartShare({
      title: greetingHeader,
      text: `${greetingHeader}\n\n${activePlainText}\n\n#شب_یلدا #نقطه_مکث`,
      url: getSharePageUrl('yalda-card'),
      onDownloadImage: downloadCard,
      onAfterShare,
    });
  };

  return (
    <section
      id="yalda-card"
      aria-labelledby="greeting-title"
      className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8 bg-[#0B101C]/70"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Controls */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs text-[#D6AE68] mb-3">۰۸ · یادگاری برای فرستادن</p>
              <h2
                id="greeting-title"
                className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-3"
              >
                کارت تبریک یلدایی بساز
              </h2>
              <p className="text-base text-[#B7B0A3] leading-[1.85]">
                نام دوستت را بنویس، از میان اشعار و پیام‌های آماده انتخاب کن یا با یک لمس سریع کپی کن و روی کارت یلدایی بفرست.
              </p>
            </div>

            <div className="space-y-5">
              <div>
                <label
                  htmlFor="recipient-name"
                  className="block text-xs text-[#B7B0A3] mb-2"
                >
                  نام گیرنده
                </label>
                <input
                  id="recipient-name"
                  type="text"
                  maxLength={28}
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="مثلاً: سارا، مادربزرگ یا خانوادهٔ ما"
                  className="w-full h-11 px-4 rounded-xl bg-[#0F1523] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-sm text-[#F4EFE6] placeholder:text-[#8E887C]"
                />
              </div>

              <div>
                <p className="text-xs text-[#B7B0A3] mb-2.5">قالب رنگ کارت</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {GREETING_THEMES.map((t) => {
                    const active = t.id === themeId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setThemeId(t.id);
                          playYaldaSound('tap', soundEnabled);
                        }}
                        className={`min-h-[44px] px-3 py-2.5 rounded-lg border text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-[#182236] border-[#D6AE68] text-[#F4EFE6]'
                            : 'bg-[#0F1523] border-[#F4EFE6]/12 text-[#B7B0A3] hover:text-[#F4EFE6]'
                        }`}
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0 border border-[#F4EFE6]/25"
                          style={{ background: t.bgMid }}
                          aria-hidden="true"
                        />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selectable literary texts & ready-made greetings with quick copy */}
              <div className="rounded-2xl border border-[#F4EFE6]/12 bg-[#0F1523]/80 p-3.5 sm:p-4 space-y-3">
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#090D16] border border-[#F4EFE6]/10">
                  <button
                    type="button"
                    aria-pressed={textTab === 'verses'}
                    onClick={() => {
                      setTextTab('verses');
                      setCustomVerse(null);
                      playYaldaSound('tap', soundEnabled);
                    }}
                    className={`min-h-[44px] py-2 px-3 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap ${
                      textTab === 'verses'
                        ? 'bg-[#1D2840] text-[#D6AE68] font-medium'
                        : 'text-[#B7B0A3] hover:text-[#F4EFE6]'
                    }`}
                  >
                    اشعار برگزیده
                  </button>
                  <button
                    type="button"
                    aria-pressed={textTab === 'greetings'}
                    onClick={() => {
                      setTextTab('greetings');
                      setCustomVerse(null);
                      playYaldaSound('tap', soundEnabled);
                    }}
                    className={`min-h-[44px] py-2 px-3 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap ${
                      textTab === 'greetings'
                        ? 'bg-[#1D2840] text-[#D6AE68] font-medium'
                        : 'text-[#B7B0A3] hover:text-[#F4EFE6]'
                    }`}
                  >
                    پیام‌های تبریک آماده
                  </button>
                </div>

                {textTab === 'verses' ? (
                  <div className="space-y-2 max-h-60 overflow-y-auto pl-1">
                    {GREETING_VERSES.map((v, idx) => {
                      const isSelected = !customVerse && idx === verseIdx;
                      const itemId = `verse-${idx}`;
                      const copyVal = `${v.line1}\n${v.line2}\n— ${v.poet}`;
                      return (
                        <div
                          key={itemId}
                          className={`rounded-xl border p-3 transition-colors flex items-start justify-between gap-3 ${
                            isSelected
                              ? 'bg-[#182236] border-[#D6AE68]/70'
                              : 'bg-[#090D16]/70 border-[#F4EFE6]/10 hover:border-[#F4EFE6]/25'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setCustomVerse(null);
                              setVerseIdx(idx);
                              playYaldaSound('tap', soundEnabled);
                            }}
                            className="text-right flex-1 min-w-0 cursor-pointer space-y-1"
                          >
                            <p className="font-poetry text-sm sm:text-base text-[#F4EFE6] leading-relaxed">
                              {v.line1}
                            </p>
                            <p className="font-poetry text-sm sm:text-base text-[#D5CFC3] leading-relaxed">
                              {v.line2}
                            </p>
                            <p className="text-xs text-[#D6AE68]/85">— {v.poet}</p>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleQuickCopy(itemId, copyVal, 'بیت شعر با موفقیت کپی شد.')}
                            aria-label={`کپی سریع بیت ${v.poet}`}
                            className="shrink-0 h-8 px-2.5 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6AE68]/70 bg-[#0F1523] text-xs text-[#F4EFE6] inline-flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            {copiedId === itemId ? (
                              <Check className="w-3.5 h-3.5 text-[#D6AE68]" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span className="hidden sm:inline">
                              {copiedId === itemId ? 'کپی شد' : 'کپی سریع'}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2 max-h-60 overflow-y-auto pl-1">
                    {READY_GREETINGS.map((g) => {
                      const isSelected = !customVerse && g.id === greetingId;
                      const copyVal = `${g.text}\n— ${g.signature}`;
                      return (
                        <div
                          key={g.id}
                          className={`rounded-xl border p-3 transition-colors flex items-start justify-between gap-3 ${
                            isSelected
                              ? 'bg-[#182236] border-[#D6AE68]/70'
                              : 'bg-[#090D16]/70 border-[#F4EFE6]/10 hover:border-[#F4EFE6]/25'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setCustomVerse(null);
                              setGreetingId(g.id);
                              playYaldaSound('tap', soundEnabled);
                            }}
                            className="text-right flex-1 min-w-0 cursor-pointer space-y-1"
                          >
                            <p className="text-xs text-[#D6AE68] font-medium">{g.tone}</p>
                            <p className="text-xs sm:text-sm text-[#F4EFE6] leading-[1.85]">
                              {g.text}
                            </p>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleQuickCopy(g.id, copyVal, `پیام تبریک «${g.tone}» کپی شد.`)}
                            aria-label={`کپی سریع پیام ${g.tone}`}
                            className="shrink-0 h-8 px-2.5 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6AE68]/70 bg-[#0F1523] text-xs text-[#F4EFE6] inline-flex items-center gap-1 cursor-pointer transition-colors"
                          >
                            {copiedId === g.id ? (
                              <Check className="w-3.5 h-3.5 text-[#D6AE68]" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            )}
                            <span className="hidden sm:inline">
                              {copiedId === g.id ? 'کپی شد' : 'کپی سریع'}
                            </span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={randomizeCard}
                  className="px-4 py-2.5 rounded-lg bg-[#B82E46] hover:bg-[#D6415C] text-sm font-medium text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>طرح تصادفی</span>
                </button>
                <button
                  type="button"
                  onClick={downloadCard}
                  className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>ذخیرهٔ تصویر</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleQuickCopy('main-card', activePlainText, 'متن کارت تبریک کپی شد.')}
                  className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {copiedId === 'main-card' ? (
                    <Check className="w-4 h-4 text-[#D6AE68]" aria-hidden="true" />
                  ) : (
                    <Copy className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>{copiedId === 'main-card' ? 'کپی شد' : 'کپی متن کارت'}</span>
                </button>
                <button
                  type="button"
                  onClick={shareCard}
                  className="px-4 py-2.5 rounded-lg border border-[#D6AE68]/45 hover:border-[#D6AE68] bg-[#141C2E] text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4 text-[#D6AE68]" aria-hidden="true" />
                  <span>اشتراک‌گذاری</span>
                </button>
              </div>
              {shareNote && (
                <p aria-live="polite" className="text-xs text-[#D6AE68]">
                  {shareNote}
                </p>
              )}
            </div>
          </div>

          {/* Live High-DPI Card Preview */}
          <div className="lg:col-span-6 flex justify-center lg:sticky lg:top-24">
            <div className="w-full max-w-[320px] sm:max-w-[400px] rounded-2xl overflow-hidden border border-[#D6AE68]/25 shadow-[0_24px_60px_rgba(0,0,0,0.55)] bg-[#0F1523]">
              <canvas
                ref={canvasRef}
                role="img"
                width={900}
                height={1125}
                aria-label="پیش‌نمایش کارت تبریک یلدا"
                className="w-full h-auto block"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
