import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Heart, Send, Share2 } from 'lucide-react';
import { GREETING_THEMES, type CardTheme } from '../data/yaldaData';
import { playYaldaSound, toFa } from '../utils/yaldaHelpers';

interface WishForOthersSectionProps {
  soundEnabled: boolean;
  onAfterShare?: (label: string) => void;
}

const WISH_TEMPLATES = [
  'یلدایت گرم و دلت روشن؛ آرزو می‌کنم هر چه در دلت هست با آرامش و شادی به حقیقت برسد.',
  'بلندترین شب سال هم کنار یاد تو کوتاه می‌شود. همیشه سلامت، امیدوار و خندان بمانی.',
  'از خدا می‌خواهم سال پیش رویت پر از خبرهای خوب، سفرهای روشن و دلخوشی‌های ساده باشد.',
  'امشب برای تو یک سبد آرامش، نورِ تازه و روزهایی پر از مهربانی آرزو می‌کنم.',
];

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 5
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

function fitSingleLine(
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

function drawWishCard(
  canvas: HTMLCanvasElement,
  theme: CardTheme,
  sender: string,
  recipient: string,
  message: string
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const W = canvas.width;
  const H = canvas.height;
  const innerWidth = W - 180;

  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, theme.bgStart);
  grad.addColorStop(0.55, theme.bgMid);
  grad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  const halo = ctx.createRadialGradient(W * 0.5, H * 0.3, 30, W * 0.5, H * 0.3, W * 0.72);
  halo.addColorStop(0, 'rgba(214, 174, 104, 0.2)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 42; i++) {
    const sx = ((i * 211 + 59) % (W - 90)) + 45;
    const sy = ((i * 157 + 29) % (H * 0.55)) + 35;
    ctx.beginPath();
    ctx.fillStyle = `rgba(244, 239, 230, ${0.14 + (i % 5) * 0.08})`;
    ctx.arc(sx, sy, i % 8 === 0 ? 2.4 : 1.15, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(48, 48, W - 96, H - 96);
  ctx.globalAlpha = 0.2;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(66, 66, W - 132, H - 132);
  ctx.globalAlpha = 1;

  // Star emblem
  ctx.save();
  ctx.translate(W / 2, 180);
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(6, -6);
  ctx.lineTo(22, 0);
  ctx.lineTo(6, 6);
  ctx.lineTo(0, 22);
  ctx.lineTo(-6, 6);
  ctx.lineTo(-22, 0);
  ctx.lineTo(-6, -6);
  ctx.closePath();
  ctx.fillStyle = theme.accent;
  ctx.fill();
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.direction = 'rtl';

  ctx.fillStyle = theme.accent;
  ctx.font = '400 26px "Vazirmatn", sans-serif';
  ctx.fillText('آرزوی شب یلدا', W / 2, 290);

  const toText = recipient.trim() ? `برای ${recipient.trim()}` : 'برای تو که عزیزی';
  ctx.fillStyle = theme.text;
  fitSingleLine(ctx, toText, W / 2, 378, innerWidth, 58, '700', '"Amiri", Georgia, serif');

  ctx.beginPath();
  ctx.moveTo(W / 2 - 115, 438);
  ctx.lineTo(W / 2 + 115, 438);
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = theme.text;
  ctx.font = '400 36px "Amiri", Georgia, serif';
  const lines = wrapLines(ctx, message || WISH_TEMPLATES[0], innerWidth - 20, 5);
  const startY = lines.length <= 2 ? 565 : lines.length === 3 ? 540 : 515;
  lines.forEach((ln, i) => {
    ctx.fillText(ln, W / 2, startY + i * 64);
  });

  if (sender.trim()) {
    ctx.fillStyle = theme.accent;
    fitSingleLine(
      ctx,
      `از طرف ${sender.trim()}`,
      W / 2,
      865,
      innerWidth,
      30,
      '500',
      '"Vazirmatn", sans-serif'
    );
  }

  ctx.fillStyle = theme.text;
  ctx.globalAlpha = 0.6;
  ctx.font = '400 21px "Vazirmatn", sans-serif';
  ctx.fillText('بلندترین شب هم می‌گذرد؛ مهربانی و کلمه می‌مانند.', W / 2, H - 140);
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = 0.92;
  ctx.font = '700 28px "Amiri", Georgia, serif';
  ctx.fillText('نقطه‌مکث · شب ۳۰ آذر', W / 2, H - 94);
  ctx.globalAlpha = 1;
}

export function WishForOthersSection({ soundEnabled, onAfterShare }: WishForOthersSectionProps) {
  const [sender, setSender] = useState('');
  const [recipient, setRecipient] = useState('');
  const [message, setMessage] = useState(WISH_TEMPLATES[0]);
  const [themeId, setThemeId] = useState(GREETING_THEMES[1].id);
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState('');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeTheme = GREETING_THEMES.find((t) => t.id === themeId) || GREETING_THEMES[0];

  useEffect(() => {
    const draw = () => {
      if (canvasRef.current) {
        drawWishCard(canvasRef.current, activeTheme, sender, recipient, message);
      }
    };
    draw();
    document.fonts?.ready?.then(draw);
  }, [activeTheme, sender, recipient, message]);

  const shareUrl =
    typeof window !== 'undefined'
      ? window.location.href.split('#')[0]
      : 'https://amiralisatvati.github.io/noqte-maks/yalda.html';

  const formattedShareText = [
    recipient.trim() ? `آرزوی یلدایی برای ${recipient.trim()}` : 'آرزوی شب یلدا',
    '',
    message.trim() || WISH_TEMPLATES[0],
    sender.trim() ? `\nاز طرف ${sender.trim()}` : '',
    '',
    '#شب_یلدا #آرزوی_یلدا #نقطه_مکث',
  ]
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(
    shareUrl
  )}&text=${encodeURIComponent(formattedShareText)}`;

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/png');
    a.download = 'arezooy-yalda-noqte-maks.png';
    a.click();
    playYaldaSound('success', soundEnabled);
    setFeedback('کارت آرزوی تو ذخیره شد؛ آمادهٔ ارسال برای عزیزانت.');
    window.setTimeout(() => setFeedback(''), 2800);
    onAfterShare?.('کارت آرزوی تو با موفقیت ذخیره شد');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${formattedShareText}\n\n${shareUrl}`);
      setCopied(true);
      setFeedback('متن آرزو کپی شد.');
      playYaldaSound('success', soundEnabled);
      window.setTimeout(() => {
        setCopied(false);
        setFeedback('');
      }, 2400);
      onAfterShare?.('متن آرزوی تو برای ارسال کپی شد');
    } catch {
      setFeedback('کپی خودکار ممکن نشد؛ می‌توانید از ارسال به تلگرام یا دانلود تصویر استفاده کنید.');
    }
  };

  const handleNativeShare = async () => {
    if (!canvasRef.current) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvasRef.current?.toBlob(resolve, 'image/png')
      );
      if (blob) {
        const file = new File([blob], 'yalda-wish.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'آرزوی شب یلدا',
            text: formattedShareText,
            files: [file],
          });
          onAfterShare?.('ممنون که آرزویت را به اشتراک گذاشتی');
          return;
        }
      }
      if (navigator.share) {
        await navigator.share({
          title: 'آرزوی شب یلدا',
          text: formattedShareText,
          url: shareUrl,
        });
        onAfterShare?.('ممنون که آرزویت را به اشتراک گذاشتی');
        return;
      }
      handleDownload();
    } catch {
      // user cancelled share sheet
    }
  };

  return (
    <section
      id="wish-for-others"
      aria-labelledby="wish-for-others-title"
      className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8 bg-[#0B101C]/70"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-xs text-[#D6AE68] mb-3 flex items-center gap-2">
                <Heart className="w-3.5 h-3.5" aria-hidden="true" />
                <span>۰۷ · هدیهٔ کلمه برای دیگران</span>
              </p>
              <h2
                id="wish-for-others-title"
                className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-3"
              >
                آرزویی برای کسی که دوستش داری
              </h2>
              <p className="text-base text-[#B7B0A3] leading-[1.85]">
                نام خودت و کسی را که در ذهنت هست بنویس، یک آرزوی دلنشین انتخاب کن یا بنویس و تصویر یا متنش را مستقیم در تلگرام، اینستاگرام یا هر پیام‌رسان دیگر بفرست.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="wfo-recipient" className="block text-xs text-[#B7B0A3] mb-2">
                  برای چه کسی؟
                </label>
                <input
                  id="wfo-recipient"
                  type="text"
                  maxLength={28}
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="مثلاً: مادر، نگار یا علی"
                  className="w-full h-11 px-4 rounded-xl bg-[#0F1523] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-sm text-[#F4EFE6] placeholder:text-[#8E887C]"
                />
              </div>
              <div>
                <label htmlFor="wfo-sender" className="block text-xs text-[#B7B0A3] mb-2">
                  از طرف
                </label>
                <input
                  id="wfo-sender"
                  type="text"
                  maxLength={28}
                  value={sender}
                  onChange={(e) => setSender(e.target.value)}
                  placeholder="نام تو"
                  className="w-full h-11 px-4 rounded-xl bg-[#0F1523] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-sm text-[#F4EFE6] placeholder:text-[#8E887C]"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="wfo-message" className="text-xs text-[#B7B0A3]">
                  متن آرزوی تو
                </label>
                <span className="text-xs text-[#8E887C] tabular-nums">
                  {toFa(message.length)} از ۲۰۰ نویسه
                </span>
              </div>
              <textarea
                id="wfo-message"
                rows={3}
                maxLength={200}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="آرزوی خوبت را برای او بنویس…"
                className="w-full p-4 rounded-xl bg-[#0F1523] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-sm text-[#F4EFE6] placeholder:text-[#8E887C] resize-none leading-relaxed"
              />
              <div className="mt-2.5 flex flex-wrap gap-2">
                {WISH_TEMPLATES.map((tpl, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setMessage(tpl);
                      playYaldaSound('tap', soundEnabled);
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                      message === tpl
                        ? 'border-[#D6AE68] text-[#D6AE68] bg-[#141C2E]'
                        : 'border-[#F4EFE6]/12 text-[#B7B0A3] hover:text-[#F4EFE6] hover:border-[#F4EFE6]/30'
                    }`}
                  >
                    پیشنهاد {toFa(i + 1)}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs text-[#B7B0A3] mb-2">رنگ‌بندی کارت آرزو</p>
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
                      className={`px-3 py-2 rounded-lg border text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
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

            <div className="pt-2 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleDownload}
                  className="px-5 py-2.5 rounded-lg bg-[#B82E46] hover:bg-[#D6415C] text-sm font-medium text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>ذخیرهٔ کارت آرزو</span>
                </button>
                <a
                  href={telegramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onAfterShare?.('ممنون که آرزویت را در تلگرام به اشتراک گذاشتی')}
                  className="px-5 py-2.5 rounded-lg bg-[#1E3348] hover:bg-[#26425E] border border-[#7DA4B8]/35 text-sm font-medium text-[#F4EFE6] inline-flex items-center gap-2 transition-colors"
                >
                  <Send className="w-4 h-4 text-[#9FD0E8]" aria-hidden="true" />
                  <span>ارسال به تلگرام</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-[#D6AE68]" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'کپی شد' : 'کپی متن'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4" aria-hidden="true" />
                  <span>اشتراک سریع</span>
                </button>
              </div>
              {feedback && (
                <p role="status" aria-live="polite" className="text-xs text-[#D6AE68]">
                  {feedback}
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-[390px] rounded-2xl overflow-hidden border border-[#D6AE68]/25 shadow-[0_24px_60px_rgba(0,0,0,0.55)] bg-[#0F1523]">
              <canvas
                ref={canvasRef}
                role="img"
                width={900}
                height={1125}
                aria-label="پیش‌نمایش کارت آرزو برای دیگران"
                className="w-full h-auto block"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
