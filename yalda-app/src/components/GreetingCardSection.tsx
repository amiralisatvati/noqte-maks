import { useEffect, useRef, useState } from 'react';
import { Download, RefreshCw, Share2 } from 'lucide-react';
import { GREETING_THEMES, GREETING_VERSES, type CardTheme } from '../data/yaldaData';
import { playYaldaSound } from '../utils/yaldaHelpers';

interface GreetingCardSectionProps {
  soundEnabled: boolean;
  externalCard?: { recipient: string; line1: string; line2: string; poet: string } | null;
  onAfterShare?: (label: string) => void;
}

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

function drawGreetingCard(
  canvas: HTMLCanvasElement,
  recipient: string,
  verse: { line1: string; line2: string; poet: string },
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
  ctx.translate(W / 2, 235);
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

  // Typography (auto-fitted so long verses never clip)
  ctx.textAlign = 'center';
  ctx.direction = 'rtl';

  ctx.fillStyle = theme.accent;
  ctx.font = '400 28px "Vazirmatn", sans-serif';
  ctx.fillText('شبِ یلدا مبارک', W / 2, 365);

  const displayName = recipient.trim() ? `برای ${recipient.trim()}` : 'برای همراه عزیز';
  ctx.fillStyle = theme.text;
  drawFittedText(ctx, displayName, W / 2, 465, innerWidth, 64, '700', '"Amiri", Georgia, serif');

  // Thin divider
  ctx.beginPath();
  ctx.moveTo(W / 2 - 120, 540);
  ctx.lineTo(W / 2 + 120, 540);
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Verse lines fitted cleanly inside the card frame
  ctx.fillStyle = theme.text;
  drawFittedText(ctx, verse.line1, W / 2, 655, innerWidth, 44, '400', '"Amiri", Georgia, serif');
  drawFittedText(ctx, verse.line2, W / 2, 740, innerWidth, 44, '400', '"Amiri", Georgia, serif');

  ctx.fillStyle = theme.accent;
  drawFittedText(ctx, `— ${verse.poet}`, W / 2, 825, innerWidth, 25, '400', '"Vazirmatn", sans-serif');

  // Quiet signature footer
  ctx.fillStyle = theme.text;
  ctx.globalAlpha = 0.65;
  ctx.font = '400 22px "Vazirmatn", sans-serif';
  ctx.fillText('بلندترین شب هم می‌گذرد؛ قصه و کلمه می‌مانند.', W / 2, H - 150);
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = 0.9;
  ctx.font = '700 28px "Amiri", Georgia, serif';
  ctx.fillText('نقطه‌مکث · شب ۳۰ آذر', W / 2, H - 102);
  ctx.globalAlpha = 1;
}

export function GreetingCardSection({
  soundEnabled,
  externalCard,
  onAfterShare,
}: GreetingCardSectionProps) {
  const [recipient, setRecipient] = useState('');
  const [themeId, setThemeId] = useState(GREETING_THEMES[0].id);
  const [verseIdx, setVerseIdx] = useState(0);
  const [customVerse, setCustomVerse] = useState<{ line1: string; line2: string; poet: string } | null>(null);
  const [shareNote, setShareNote] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeTheme = GREETING_THEMES.find((t) => t.id === themeId) || GREETING_THEMES[0];
  const activeVerse = customVerse || GREETING_VERSES[verseIdx];

  useEffect(() => {
    if (!externalCard) return;
    if (externalCard.recipient) setRecipient(externalCard.recipient);
    setCustomVerse({
      line1: externalCard.line1,
      line2: externalCard.line2,
      poet: externalCard.poet,
    });
    setShareNote('بیت فال شما روی کارت تبریک قرار گرفت.');
    window.setTimeout(() => setShareNote(''), 3000);
  }, [externalCard]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    drawGreetingCard(canvas, recipient, activeVerse, activeTheme);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (canvasRef.current) {
          drawGreetingCard(canvasRef.current, recipient, activeVerse, activeTheme);
        }
      });
    }
  }, [recipient, activeTheme, activeVerse]);

  const randomizeCard = () => {
    setCustomVerse(null);
    const nextVerse = (verseIdx + 1) % GREETING_VERSES.length;
    const nextTheme = GREETING_THEMES[Math.floor(Math.random() * GREETING_THEMES.length)];
    setVerseIdx(nextVerse);
    setThemeId(nextTheme.id);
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
    setShareNote('تصویر کارت با کیفیت بالا ذخیره شد.');
    window.setTimeout(() => setShareNote(''), 2500);
    onAfterShare?.('کارت تبریک یلدا با موفقیت ذخیره شد');
  };

  const shareCard = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (blob && navigator.canShare && navigator.canShare({ files: [new File([blob], 'yalda.png', { type: 'image/png' })] })) {
        await navigator.share({
          title: 'کارت تبریک شب یلدا',
          text: `${activeVerse.line1}\n${activeVerse.line2}`,
          files: [new File([blob], 'yalda-card.png', { type: 'image/png' })],
        });
        onAfterShare?.('ممنون که کارت تبریک را به اشتراک گذاشتی');
        return;
      }
      await navigator.clipboard.writeText(`${activeVerse.line1}\n${activeVerse.line2}\n— ${activeVerse.poet}`);
      setShareNote('متن شعر کارت برای اشتراک‌گذاری کپی شد.');
      onAfterShare?.('متن شعر کارت برای ارسال کپی شد');
    } catch {
      downloadCard();
    }
    window.setTimeout(() => setShareNote(''), 2500);
  };

  return (
    <section
      id="yalda-card"
      aria-labelledby="greeting-title"
      className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8 bg-[#0B101C]/70"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Controls */}
          <div className="lg:col-span-6 space-y-7">
            <div>
              <p className="text-xs text-[#D6AE68] mb-3">۰۸ · یادگاری برای فرستادن</p>
              <h2
                id="greeting-title"
                className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-3"
              >
                کارت تبریک یلدایی بساز
              </h2>
              <p className="text-base text-[#B7B0A3] leading-[1.85]">
                نام دوستت را بنویس، رنگ‌بندی و شعر را عوض کن و تصویر کارت را با کیفیت بالا ذخیره کن یا بفرست.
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
                        onClick={() => {
                          setThemeId(t.id);
                          playYaldaSound('tap', soundEnabled);
                        }}
                        className={`px-3 py-2.5 rounded-lg border text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap ${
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

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={randomizeCard}
                  className="px-5 py-2.5 rounded-lg bg-[#B82E46] hover:bg-[#D6415C] text-sm font-medium text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-4 h-4" aria-hidden="true" />
                  <span>طرح و شعر تصادفی</span>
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
                  onClick={shareCard}
                  className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4" aria-hidden="true" />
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
          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-[400px] rounded-2xl overflow-hidden border border-[#D6AE68]/25 shadow-[0_24px_60px_rgba(0,0,0,0.55)] bg-[#0F1523]">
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
