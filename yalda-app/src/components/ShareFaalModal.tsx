import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, Send, Share2, X } from 'lucide-react';
import { GREETING_THEMES, type CardTheme } from '../data/yaldaData';
import type { LiveFaalPoem } from '../utils/ganjoorClient';
import { playYaldaSound } from '../utils/yaldaHelpers';
import { useBodyScrollLock } from '../utils/useBodyScrollLock';

interface ShareFaalModalProps {
  open: boolean;
  onClose: () => void;
  poem: LiveFaalPoem;
  defaultName?: string;
  soundEnabled: boolean;
  onAfterShare?: (label: string) => void;
}

type ShareFormat = 'story' | 'square';

function wrapPersianLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 4
): string[] {
  const words = text.trim().split(/\s+/);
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

function fitText(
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
  while (size > 24 && ctx.measureText(text).width > maxWidth) {
    size -= 2;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  ctx.fillText(text, x, y, maxWidth);
}

function renderShareArtwork(
  canvas: HTMLCanvasElement,
  format: ShareFormat,
  theme: CardTheme,
  senderName: string,
  poem: LiveFaalPoem,
  includeMeaning: boolean
) {
  const W = 1080;
  const H = format === 'story' ? 1920 : 1080;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isStory = format === 'story';
  const pad = isStory ? 66 : 50;
  const maxTextWidth = W - pad * 2 - 110;

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, theme.bgStart);
  grad.addColorStop(0.5, theme.bgMid);
  grad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Candle halo
  const halo = ctx.createRadialGradient(
    W * 0.5,
    isStory ? H * 0.3 : H * 0.32,
    40,
    W * 0.5,
    isStory ? H * 0.3 : H * 0.32,
    W * 0.78
  );
  halo.addColorStop(0, 'rgba(214, 174, 104, 0.2)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, W, H);

  // Delicate starfield
  const starCount = isStory ? 72 : 42;
  for (let i = 0; i < starCount; i++) {
    const sx = ((i * 227 + 61) % (W - 90)) + 45;
    const sy = ((i * 179 + 37) % (H * 0.55)) + 36;
    const r = i % 9 === 0 ? 2.8 : 1.3;
    ctx.beginPath();
    ctx.fillStyle = `rgba(244, 239, 230, ${0.14 + (i % 5) * 0.08})`;
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Double gold hairline border
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 2.6;
  ctx.strokeRect(pad, pad, W - pad * 2, H - pad * 2);
  ctx.globalAlpha = 0.2;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(pad + 18, pad + 18, W - (pad + 18) * 2, H - (pad + 18) * 2);
  ctx.globalAlpha = 1;

  // Center jewel pomegranate emblem
  const emblemY = isStory ? 260 : 155;
  ctx.save();
  ctx.translate(W / 2, emblemY);
  ctx.beginPath();
  ctx.arc(0, 0, isStory ? 56 : 40, 0, Math.PI * 2);
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.globalAlpha = 1;

  const scale = isStory ? 1.1 : 0.8;
  ctx.scale(scale, scale);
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

  ctx.textAlign = 'center';
  ctx.direction = 'rtl';

  // Header kicker & sender name
  ctx.fillStyle = theme.accent;
  ctx.font = `400 ${isStory ? 34 : 26}px "Vazirmatn", sans-serif`;
  ctx.fillText('فال حافظ شب یلدا', W / 2, isStory ? 395 : 248);

  const cleanName = senderName.trim();
  const nameTitle = cleanName ? `به نیت ${cleanName}` : 'به نیت همراه عزیز';
  ctx.fillStyle = theme.text;
  fitText(
    ctx,
    nameTitle,
    W / 2,
    isStory ? 495 : 318,
    maxTextWidth,
    isStory ? 72 : 52,
    '700',
    '"Amiri", Georgia, serif'
  );

  // Poem badge text (unboxed)
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = 0.88;
  ctx.font = `400 ${isStory ? 28 : 22}px "Vazirmatn", sans-serif`;
  ctx.fillText(`حافظ · ${poem.title}`, W / 2, isStory ? 565 : 368);
  ctx.globalAlpha = 1;

  // Hairline divider
  const divY = isStory ? 620 : 405;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 140, divY);
  ctx.lineTo(W / 2 + 140, divY);
  ctx.strokeStyle = theme.accent;
  ctx.globalAlpha = 0.4;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Couplets (3 couplets for 9:16 story, 2 for 1:1 square)
  const shownCouplets = poem.couplets.slice(0, isStory ? 3 : 2);
  let yCursor = isStory ? 750 : 492;
  const lineGap = isStory ? 84 : 60;
  const coupletGap = isStory ? 54 : 34;

  ctx.fillStyle = theme.text;
  shownCouplets.forEach((c) => {
    fitText(ctx, c.first, W / 2, yCursor, maxTextWidth, isStory ? 50 : 40, '400', '"Amiri", Georgia, serif');
    yCursor += lineGap;
    fitText(ctx, c.second, W / 2, yCursor, maxTextWidth, isStory ? 50 : 40, '400', '"Amiri", Georgia, serif');
    yCursor += coupletGap + lineGap * 0.45;
  });

  // Optional literary interpretation
  if (includeMeaning && poem.interpretation) {
    const interpY = isStory ? Math.max(yCursor + 60, 1290) : Math.max(yCursor + 12, 745);
    ctx.beginPath();
    ctx.moveTo(W / 2 - 90, interpY - 36);
    ctx.lineTo(W / 2 + 90, interpY - 36);
    ctx.strokeStyle = theme.accent;
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.globalAlpha = 1;

    ctx.fillStyle = theme.accent;
    ctx.font = `500 ${isStory ? 26 : 20}px "Vazirmatn", sans-serif`;
    ctx.fillText('برداشت ادبی', W / 2, interpY);

    ctx.fillStyle = theme.text;
    ctx.globalAlpha = 0.86;
    const summaryFont = isStory ? 30 : 22;
    ctx.font = `400 ${summaryFont}px "Vazirmatn", sans-serif`;
    const wrapped = wrapPersianLines(ctx, poem.interpretation, maxTextWidth - 20, isStory ? 4 : 3);
    wrapped.forEach((ln, i) => {
      ctx.fillText(ln, W / 2, interpY + (isStory ? 58 : 40) + i * (isStory ? 52 : 34));
    });
    ctx.globalAlpha = 1;
  }

  // Footer signature
  ctx.fillStyle = theme.text;
  ctx.globalAlpha = 0.58;
  ctx.font = `400 ${isStory ? 26 : 20}px "Vazirmatn", sans-serif`;
  ctx.fillText('بلندترین شب هم می‌گذرد؛ قصه و کلمه می‌مانند.', W / 2, H - (isStory ? 185 : 132));
  ctx.fillStyle = theme.accent;
  ctx.globalAlpha = 0.95;
  ctx.font = `700 ${isStory ? 38 : 28}px "Amiri", Georgia, serif`;
  ctx.fillText('نقطه‌مکث · شب ۳۰ آذر', W / 2, H - (isStory ? 122 : 86));
  ctx.globalAlpha = 1;
}

export function ShareFaalModal({
  open,
  onClose,
  poem,
  defaultName = '',
  soundEnabled,
  onAfterShare,
}: ShareFaalModalProps) {
  useBodyScrollLock(open);
  const [name, setName] = useState(defaultName);
  const [format, setFormat] = useState<ShareFormat>('story');
  const [themeId, setThemeId] = useState(GREETING_THEMES[0].id);
  const [includeMeaning, setIncludeMeaning] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [copied, setCopied] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const activeTheme = GREETING_THEMES.find((t) => t.id === themeId) || GREETING_THEMES[0];

  useEffect(() => {
    if (defaultName && !defaultName.startsWith('مهمان ')) {
      setName(defaultName);
    }
  }, [defaultName, open]);

  useEffect(() => {
    if (!open) return;
    const draw = () => {
      if (canvasRef.current) {
        renderShareArtwork(canvasRef.current, format, activeTheme, name, poem, includeMeaning);
      }
    };
    draw();
    document.fonts?.ready?.then(draw);
  }, [open, format, activeTheme, name, poem, includeMeaning]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const cleanName = name.trim();
  const excerpt = poem.couplets
    .slice(0, 2)
    .map((c) => `${c.first}\n${c.second}`)
    .join('\n\n');

  const captionText = [
    cleanName ? `فال حافظ شب یلدای ${cleanName}` : 'فال حافظ شب یلدا',
    `(${poem.title})`,
    '',
    excerpt,
    '',
    includeMeaning ? `برداشت ادبی: ${poem.interpretation}` : '',
    '',
    '#شب_یلدا #فال_حافظ #نقطه_مکث',
  ]
    .filter((l) => l !== undefined)
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  const shareUrl =
    typeof window !== 'undefined' ? window.location.href.split('#')[0] : 'https://amiralisatvati.github.io/noqte-maks/yalda.html';
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(captionText)}`;

  const handleDownload = () => {
    if (!canvasRef.current) return;
    const a = document.createElement('a');
    a.href = canvasRef.current.toDataURL('image/png');
    a.download = format === 'story' ? 'faal-yalda-instagram-story.png' : 'faal-yalda-telegram-post.png';
    a.click();
    playYaldaSound('success', soundEnabled);
    setFeedback(
      format === 'story'
        ? 'تصویر استوری (۹:۱۶) ذخیره شد؛ آمادهٔ انتشار در اینستاگرام!'
        : 'تصویر مربعی (۱:۱) ذخیره شد؛ آمادهٔ ارسال در تلگرام!'
    );
    window.setTimeout(() => setFeedback(''), 3200);
    onAfterShare?.(
      format === 'story'
        ? 'تصویر استوری اینستاگرام ذخیره شد'
        : 'تصویر پست تلگرام ذخیره شد'
    );
  };

  const handleCopyCaption = async () => {
    try {
      await navigator.clipboard.writeText(`${captionText}\n\n${shareUrl}`);
      setCopied(true);
      setFeedback('متن کپشن و هشتگ‌ها کپی شد.');
      playYaldaSound('success', soundEnabled);
      window.setTimeout(() => {
        setCopied(false);
        setFeedback('');
      }, 2600);
      onAfterShare?.('کپشن فال برای اشتراک‌گذاری کپی شد');
    } catch {
      setFeedback('کپی خودکار ممکن نشد؛ از دانلود تصویر یا تلگرام استفاده کنید.');
    }
  };

  const handleNativeShare = async () => {
    if (!canvasRef.current) return;
    try {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvasRef.current?.toBlob(resolve, 'image/png')
      );
      if (blob) {
        const file = new File([blob], 'yalda-faal.png', { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: cleanName ? `فال یلدای ${cleanName}` : 'فال حافظ شب یلدا',
            text: captionText,
            files: [file],
          });
          onAfterShare?.('ممنون که فالت را به اشتراک گذاشتی');
          return;
        }
      }
      if (navigator.share) {
        await navigator.share({ title: 'فال حافظ شب یلدا', text: captionText, url: shareUrl });
        onAfterShare?.('ممنون که فالت را به اشتراک گذاشتی');
        return;
      }
      handleDownload();
    } catch {
      // user cancelled
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="اشتراک‌گذاری فال در اینستاگرام و تلگرام"
      className="fixed inset-0 z-50 bg-[#090D16]/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="animate-modal-rise w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-[#0F1523] border border-[#F4EFE6]/15 p-5 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 mb-6 border-b border-[#F4EFE6]/10">
          <div>
            <p className="text-xs text-[#D6AE68] mb-1">اشتراک‌گذاری اختصاصی فال</p>
            <h3 className="font-poetry text-2xl sm:text-3xl font-bold text-[#F4EFE6]">
              ارسال فال به اینستاگرام و تلگرام با نام تو
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره اشتراک‌گذاری"
            className="p-2 rounded-lg border border-[#F4EFE6]/15 text-[#B7B0A3] hover:text-[#F4EFE6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Controls */}
          <div className="md:col-span-6 space-y-5">
            <div>
              <label htmlFor="share-faal-name" className="block text-xs text-[#B7B0A3] mb-2">
                نام تو (روی تصویر نوشته می‌شود)
              </label>
              <input
                id="share-faal-name"
                type="text"
                maxLength={28}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="مثلاً: امیرعلی یا سارا"
                className="w-full h-11 px-4 rounded-xl bg-[#090D16] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-sm text-[#F4EFE6] placeholder:text-[#8E887C]"
              />
            </div>

            <div>
              <p className="text-xs text-[#B7B0A3] mb-2">قالب خروجی</p>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#090D16] border border-[#F4EFE6]/10">
                <button
                  type="button"
                  onClick={() => setFormat('story')}
                  className={`py-2 px-3 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap ${
                    format === 'story'
                      ? 'bg-[#1D2840] text-[#D6AE68] font-medium'
                      : 'text-[#B7B0A3] hover:text-[#F4EFE6]'
                  }`}
                >
                  استوری اینستا (۹:۱۶)
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('square')}
                  className={`py-2 px-3 rounded-lg text-xs transition-colors cursor-pointer whitespace-nowrap ${
                    format === 'square'
                      ? 'bg-[#1D2840] text-[#D6AE68] font-medium'
                      : 'text-[#B7B0A3] hover:text-[#F4EFE6]'
                  }`}
                >
                  پست تلگرام (۱:۱)
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs text-[#B7B0A3] mb-2">رنگ‌بندی</p>
              <div className="grid grid-cols-2 gap-2">
                {GREETING_THEMES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setThemeId(t.id)}
                    className={`px-3 py-2 rounded-lg border text-xs flex items-center gap-2 transition-colors cursor-pointer ${
                      t.id === themeId
                        ? 'bg-[#1A243A] border-[#D6AE68] text-[#F4EFE6]'
                        : 'bg-[#090D16] border-[#F4EFE6]/12 text-[#B7B0A3] hover:text-[#F4EFE6]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full shrink-0 border border-[#F4EFE6]/30"
                      style={{ background: t.bgMid }}
                      aria-hidden="true"
                    />
                    <span>{t.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs text-[#B7B0A3] cursor-pointer">
              <input
                type="checkbox"
                checked={includeMeaning}
                onChange={(e) => setIncludeMeaning(e.target.checked)}
                className="accent-[#D6AE68] w-4 h-4"
              />
              <span>چکیدهٔ برداشت ادبی هم روی تصویر بیاید</span>
            </label>

            <div className="pt-3 space-y-2.5">
              <button
                type="button"
                onClick={handleDownload}
                className="w-full h-11 rounded-xl bg-[#B82E46] hover:bg-[#D6415C] text-sm font-medium text-[#F4EFE6] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>
                  {format === 'story' ? 'دانلود تصویر استوری اینستاگرام' : 'دانلود تصویر پست تلگرام'}
                </span>
              </button>

              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => onAfterShare?.('ممنون که فالت را در تلگرام فرستادی')}
                className="w-full h-11 rounded-xl bg-[#1E3348] hover:bg-[#26425E] border border-[#7DA4B8]/35 text-sm font-medium text-[#F4EFE6] inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Send className="w-4 h-4 text-[#9FD0E8]" aria-hidden="true" />
                <span>ارسال مستقیم متن فال به تلگرام</span>
              </a>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyCaption}
                  className="h-10 rounded-xl border border-[#F4EFE6]/18 hover:border-[#D6AE68]/70 text-xs text-[#F4EFE6] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#D6AE68]" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'کپی شد' : 'کپی کپشن'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="h-10 rounded-xl border border-[#F4EFE6]/18 hover:border-[#D6AE68]/70 text-xs text-[#F4EFE6] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>اشتراک سریع</span>
                </button>
              </div>
            </div>

            {feedback && (
              <p role="status" aria-live="polite" className="text-xs text-[#D6AE68] leading-relaxed">
                {feedback}
              </p>
            )}
          </div>

          {/* Live Preview */}
          <div className="md:col-span-6 flex justify-center">
            <div
              className={`rounded-2xl overflow-hidden border border-[#D6AE68]/30 shadow-2xl bg-[#090D16] ${
                format === 'story' ? 'w-full max-w-[270px]' : 'w-full max-w-[340px]'
              }`}
            >
              <canvas
                ref={canvasRef}
                role="img"
                aria-label="پیش‌نمایش تصویر اشتراک‌گذاری فال"
                className="w-full h-auto block"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
