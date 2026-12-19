import { useMemo, useRef, useState } from 'react';
import {
  Download,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  Send,
  Share2,
  Shuffle,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { SOFREH_ITEMS, YALDA_IMAGES, type SofrehItemId } from '../data/yaldaData';
import { SofrehArtwork } from './SofrehArt';
import {
  SofrehPomegranateCanvas,
  type PomegranateCanvasHandle,
} from './SofrehPomegranateCanvas';
import { getSofrehSvgDataUri, SOFREH_SVG_META } from '../utils/sofrehArtSvg';
import { playYaldaSound, toFa } from '../utils/yaldaHelpers';
import { triggerSmartShare } from '../utils/shareHelper';

interface PlacedItem {
  id: SofrehItemId;
  x: number; // percentage 12..88
  y: number; // percentage 15..85
  scale: number; // 0.7..1.45
}

interface SofrehSectionProps {
  soundEnabled: boolean;
  onAfterShare?: (label: string) => void;
}

type ExportFormat = 'landscape' | 'story';

const ITEM_PHILOSOPHY: Record<SofrehItemId, string> = {
  watermelon: 'نشانهٔ گرمای تابستان در دل زمستان؛ سرخیِ آن یادآور سپیده‌دم و تندرستی است.',
  pomegranate: 'دانه‌های یاقوتیِ فشرده در یک پوست، نماد برکت، فراوانی و همدلی جمع است.',
  nuts: 'ترکیبی گرم و دیرپا برای همراهی با قصه‌گویی و گفت‌وگوهای طولانی تا نیمه‌شب.',
  candle: 'نورِ روشن در طولانی‌ترین تاریکی سال؛ نماد امید به بازگشت خورشید و فردای روشن.',
  book: 'ستون ادبی شب‌نشینی؛ فال از دیوان حافظ بهانه‌ای برای مکث و اندیشیدن به حال و راه است.',
  sweets: 'شیرینیِ باهم‌بودن و کامِ خوش در آغاز چلهٔ بزرگ زمستان.',
  persimmon: 'رنگ نارنجیِ آخرین میوه‌های پاییز، پلِ لطیف میان پاییز و زمستان است.',
  apple: 'سرخی و طراوتِ سیب، نشانهٔ تندرستی و آرامش برای سال پیش رو.',
  tea: 'بخارِ گرمِ استکان چای، ریتمِ شب‌نشینی را آرام‌تر و صمیمی‌تر می‌کند.',
  beet: 'طعم و عطرِ گرمِ خوراکی‌های زمستانی در شب‌های سرد آذر و دی.',
  dates: 'گرمی و قناعت و یادآور سنت‌های کهنِ پذیرایی ایرانی در شب‌های بلند.',
  mirror: 'آینه نور شمع را دوچندان می‌کند؛ نماد روشنیِ دل و زلالیِ خاطره‌ها.',
};

const PRESETS: Array<{ id: string; label: string; items: PlacedItem[] }> = [
  {
    id: 'classic',
    label: 'سنتی و گرم',
    items: [
      { id: 'watermelon', x: 50, y: 50, scale: 1.25 },
      { id: 'pomegranate', x: 28, y: 36, scale: 1.05 },
      { id: 'candle', x: 72, y: 32, scale: 1.08 },
      { id: 'book', x: 69, y: 69, scale: 1.12 },
      { id: 'nuts', x: 30, y: 68, scale: 1.05 },
      { id: 'tea', x: 51, y: 24, scale: 0.92 },
    ],
  },
  {
    id: 'poetic',
    label: 'شاعرانه و خلوت',
    items: [
      { id: 'book', x: 50, y: 52, scale: 1.3 },
      { id: 'candle', x: 72, y: 38, scale: 1.12 },
      { id: 'tea', x: 29, y: 60, scale: 1.02 },
      { id: 'pomegranate', x: 32, y: 33, scale: 0.98 },
      { id: 'mirror', x: 73, y: 66, scale: 0.96 },
    ],
  },
  {
    id: 'abundant',
    label: 'سفرهٔ پرمهر',
    items: [
      { id: 'watermelon', x: 50, y: 50, scale: 1.2 },
      { id: 'pomegranate', x: 26, y: 34, scale: 1.0 },
      { id: 'candle', x: 74, y: 31, scale: 1.06 },
      { id: 'book', x: 74, y: 69, scale: 1.08 },
      { id: 'nuts', x: 26, y: 68, scale: 1.04 },
      { id: 'sweets', x: 50, y: 24, scale: 0.95 },
      { id: 'tea', x: 35, y: 50, scale: 0.88 },
      { id: 'persimmon', x: 65, y: 49, scale: 0.92 },
      { id: 'dates', x: 50, y: 76, scale: 0.95 },
    ],
  },
];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const ir = img.width / img.height;
  const dr = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (ir > dr) {
    sw = img.height * dr;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / dr;
    sy = (img.height - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

export function SofrehSection({ soundEnabled, onAfterShare }: SofrehSectionProps) {
  const [placed, setPlaced] = useState<PlacedItem[]>(PRESETS[0].items);
  const [selectedId, setSelectedId] = useState<SofrehItemId | null>('watermelon');
  const [hoveredId, setHoveredId] = useState<SofrehItemId | null>(null);
  const [draggingId, setDraggingId] = useState<SofrehItemId | null>(null);
  const [hostName, setHostName] = useState('');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('landscape');
  const [exporting, setExporting] = useState(false);
  const [statusNote, setStatusNote] = useState('');
  const tableRef = useRef<HTMLDivElement | null>(null);
  const pomegranateCanvasRef = useRef<PomegranateCanvasHandle | null>(null);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  const focusedId = hoveredId || selectedId || placed[0]?.id || null;
  const focusedItem = useMemo(
    () => (focusedId ? SOFREH_ITEMS.find((x) => x.id === focusedId) || null : null),
    [focusedId]
  );

  const flashNote = (msg: string) => {
    setStatusNote(msg);
    window.setTimeout(() => setStatusNote(''), 2800);
  };

  const triggerPomegranateSeeds = (xPct?: number, yPct?: number) => {
    const pom = placed.find((p) => p.id === 'pomegranate');
    const tx = xPct ?? pom?.x ?? 50;
    const ty = yPct ?? pom?.y ?? 48;
    pomegranateCanvasRef.current?.burstAt(tx, ty, 32);
    playYaldaSound('pomegranate', soundEnabled);
    flashNote('دانه‌های یاقوتی انار روی ترمه پراکنده شد!');
  };

  const toggleItem = (id: SofrehItemId) => {
    const def = SOFREH_ITEMS.find((x) => x.id === id);
    const exists = placed.some((p) => p.id === id);
    if (exists) {
      setPlaced((prev) => prev.filter((p) => p.id !== id));
      if (selectedId === id) setSelectedId(null);
      if (def) flashNote(`${def.name} از روی ترمه برداشته شد.`);
      playYaldaSound('tap', soundEnabled);
    } else {
      const slotX = 24 + ((placed.length * 19) % 54);
      const slotY = 26 + ((placed.length * 21) % 48);
      setPlaced((prev) => [...prev, { id, x: slotX, y: slotY, scale: 1 }]);
      setSelectedId(id);
      if (def) flashNote(`${def.name} روی سفره گذاشته شد.`);
      if (id === 'pomegranate') {
        pomegranateCanvasRef.current?.burstAt(slotX, slotY, 28);
        playYaldaSound('pomegranate', soundEnabled);
      } else {
        playYaldaSound('tap', soundEnabled);
      }
    }
  };

  const bringToFront = (id: SofrehItemId) => {
    setPlaced((prev) => {
      const target = prev.find((p) => p.id === id);
      if (!target) return prev;
      return [...prev.filter((p) => p.id !== id), target];
    });
  };

  const adjustScale = (id: SofrehItemId, delta: number) => {
    setPlaced((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, scale: Number(Math.max(0.7, Math.min(1.45, p.scale + delta)).toFixed(2)) }
          : p
      )
    );
    playYaldaSound('tap', soundEnabled);
  };

  const shuffleLayout = () => {
    const slots = [
      [50, 50],
      [27, 33],
      [73, 33],
      [27, 68],
      [73, 68],
      [50, 24],
      [50, 76],
      [20, 51],
      [80, 51],
      [38, 37],
      [62, 37],
      [38, 65],
    ].sort(() => Math.random() - 0.5);

    setPlaced((prev) =>
      prev.map((item, idx) => {
        const [bx, by] = slots[idx % slots.length];
        return {
          ...item,
          x: Math.min(84, Math.max(16, bx + (Math.random() - 0.5) * 5)),
          y: Math.min(81, Math.max(19, by + (Math.random() - 0.5) * 5)),
        };
      })
    );
    flashNote('چیدمان تازه‌ای روی ترمهٔ شب چیده شد.');
    playYaldaSound('shuffle', soundEnabled);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingId || !tableRef.current) return;
    const rect = tableRef.current.getBoundingClientRect();
    const xPct = ((e.clientX - rect.left) / rect.width) * 100;
    const yPct = ((e.clientY - rect.top) / rect.height) * 100;
    setPlaced((prev) =>
      prev.map((item) =>
        item.id === draggingId
          ? {
              ...item,
              x: Math.min(86, Math.max(14, xPct)),
              y: Math.min(84, Math.max(16, yPct)),
            }
          : item
      )
    );
  };

  const handleItemKeyDown = (e: React.KeyboardEvent<HTMLDivElement>, id: SofrehItemId) => {
    const step = e.shiftKey ? 5 : 2;
    if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      toggleItem(id);
      return;
    }
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const delta = moves[e.key];
    if (!delta) return;
    e.preventDefault();
    setPlaced((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              x: Math.min(86, Math.max(14, item.x + delta[0])),
              y: Math.min(84, Math.max(16, item.y + delta[1])),
            }
          : item
      )
    );
  };

  const renderSofrehCanvas = async (): Promise<HTMLCanvasElement> => {
    const isStory = exportFormat === 'story';
    const W = isStory ? 1080 : 1280;
    const H = isStory ? 1920 : 800;

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;

    // Deep obsidian outer backdrop
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#0D101B');
    bg.addColorStop(1, '#070910');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Determine exact Termeh table rectangle
    const padX = isStory ? 44 : 0;
    const tableW = isStory ? W - padX * 2 : W;
    const tableH = isStory ? Math.round(tableW * (10 / 16)) : H;
    const tableX = padX;
    const tableY = isStory ? Math.round((H - tableH) / 2) : 0;

    // Draw real generated Termeh tablecloth texture
    try {
      const bgImg = await loadImage(YALDA_IMAGES.termehTabletop);
      ctx.save();
      if (isStory) {
        ctx.beginPath();
        ctx.roundRect(tableX, tableY, tableW, tableH, 28);
        ctx.clip();
      }
      drawCoverImage(ctx, bgImg, tableX, tableY, tableW, tableH);
      ctx.restore();
    } catch {
      ctx.fillStyle = '#24101A';
      ctx.fillRect(tableX, tableY, tableW, tableH);
    }

    // Subtle soft dark framing at top/bottom for story title & footer
    if (isStory) {
      ctx.strokeStyle = 'rgba(214, 174, 104, 0.45)';
      ctx.lineWidth = 2.4;
      ctx.strokeRect(42, 42, W - 84, H - 84);
      ctx.strokeStyle = 'rgba(214, 174, 104, 0.18)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(58, 58, W - 116, H - 116);
    } else {
      const edge = ctx.createLinearGradient(0, 0, 0, H);
      edge.addColorStop(0, 'rgba(9,13,22,0.52)');
      edge.addColorStop(0.18, 'rgba(9,13,22,0)');
      edge.addColorStop(0.84, 'rgba(9,13,22,0)');
      edge.addColorStop(1, 'rgba(9,13,22,0.68)');
      ctx.fillStyle = edge;
      ctx.fillRect(0, 0, W, H);
    }

    // Warm candlelight halos behind any candle item
    placed
      .filter((p) => p.id === 'candle')
      .forEach((c) => {
        const cx = tableX + (c.x / 100) * tableW;
        const cy = tableY + (c.y / 100) * tableH;
        const halo = ctx.createRadialGradient(cx, cy, 8, cx, cy, tableW * 0.24 * c.scale);
        halo.addColorStop(0, 'rgba(255, 210, 125, 0.34)');
        halo.addColorStop(0.45, 'rgba(245, 160, 58, 0.12)');
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(tableX, tableY, tableW, tableH);
      });

    // Render EVERY placed item using the exact canonical SVG miniature artwork
    const loadedItems = await Promise.all(
      placed.map(async (item) => {
        try {
          const img = await loadImage(getSofrehSvgDataUri(item.id));
          return { item, img };
        } catch {
          return null;
        }
      })
    );

    const baseSize = tableW * 0.132;
    loadedItems.forEach((entry) => {
      if (!entry) return;
      const { item, img } = entry;
      const meta = SOFREH_SVG_META[item.id];
      const cx = tableX + (item.x / 100) * tableW;
      const cy = tableY + (item.y / 100) * tableH;
      const drawW = baseSize * item.scale * (meta.aspect >= 1 ? 1.05 : 0.92);
      const drawH = drawW / meta.aspect;

      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.52)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
      ctx.restore();
    });

    // Typography overlay
    ctx.textAlign = 'center';
    ctx.direction = 'rtl';
    const cleanHost = hostName.trim();
    const heading = cleanHost ? `سفرهٔ یلدای ${cleanHost}` : 'سفرهٔ شب یلدا';

    if (isStory) {
      ctx.fillStyle = '#D6AE68';
      ctx.font = '400 32px "Vazirmatn", sans-serif';
      ctx.fillText('شب ۳۰ آذر · آغاز زمستان', W / 2, 285);
      ctx.fillStyle = '#F4EFE6';
      ctx.font = '700 68px "Amiri", Georgia, serif';
      ctx.fillText(heading, W / 2, 378);

      ctx.fillStyle = 'rgba(244, 239, 230, 0.7)';
      ctx.font = '400 28px "Vazirmatn", sans-serif';
      ctx.fillText('بلندترین شب هم می‌گذرد؛ قصه و کلمه می‌مانند.', W / 2, H - 235);
      ctx.fillStyle = '#D6AE68';
      ctx.font = '700 38px "Amiri", Georgia, serif';
      ctx.fillText('نقطه‌مکث · یلدا مبارک', W / 2, H - 170);
    } else {
      ctx.fillStyle = '#F4EFE6';
      ctx.font = '700 44px "Amiri", Georgia, serif';
      ctx.fillText(heading, W / 2, 68);
      ctx.fillStyle = '#D6AE68';
      ctx.font = '400 22px "Vazirmatn", sans-serif';
      ctx.fillText('نقطه‌مکث · شب ۳۰ آذر · بلندترین شب هم می‌گذرد', W / 2, H - 30);
    }

    return canvas;
  };

  const downloadCanvasPng = (canvas: HTMLCanvasElement) => {
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download =
      exportFormat === 'story'
        ? 'sofreh-yalda-story.png'
        : 'sofreh-yalda-noqte-maks.png';
    a.click();
    playYaldaSound('success', soundEnabled);
    flashNote(
      exportFormat === 'story'
        ? 'استوری سفرهٔ یلدایت با تمام نشانه‌ها ذخیره شد.'
        : 'تصویر واقعی سفرهٔ یلدایت ذخیره شد.'
    );
    onAfterShare?.('تصویر سفرهٔ یلدای تو ذخیره شد');
  };

  const handleExportPng = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const canvas = await renderSofrehCanvas();
      downloadCanvasPng(canvas);
    } finally {
      setExporting(false);
    }
  };

  const handleNativeShare = () => {
    const caption = hostName.trim()
      ? `سفرهٔ یلدای ${hostName.trim()} · چیده‌شده در نقطه‌مکث`
      : 'سفرهٔ شب یلدای من · چیده‌شده در نقطه‌مکث';
    void triggerSmartShare({
      title: caption,
      text: `${telegramText}\n#شب_یلدا #نقطه_مکث`,
      url: shareUrl,
      onDownloadImage: handleExportPng,
      onAfterShare,
    });
  };

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.href.split('#')[0]}#sofreh`
      : 'https://amiralisatvati.github.io/noqte-maks/yalda.html#sofreh';

  const telegramText = hostName.trim()
    ? `من «سفرهٔ یلدای ${hostName.trim()}» را روی ترمهٔ شب چیدم! تو هم سفرهٔ یلدایت را بچین:`
    : 'بیا روی ترمهٔ شب، سفرهٔ یلدای خودت را با انار و شمع و دیوان حافظ بچین:';
  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(
    shareUrl
  )}&text=${encodeURIComponent(telegramText)}`;

  return (
    <section
      id="sofreh"
      aria-labelledby="sofreh-title"
      className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Heading & Preset Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-8 sm:mb-10">
          <div className="max-w-2xl">
            <p className="text-xs text-[#D6AE68] mb-3">۰۳ · چیدمان و فلسفهٔ نشانه‌ها</p>
            <h2
              id="sofreh-title"
              className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-3"
            >
              سفرهٔ یلدای خودت را بچین
            </h2>
            <p className="text-sm sm:text-base text-[#B7B0A3] leading-[1.85]">
              نشانه‌ها را روی ترمهٔ شب بکش، اندازهٔ هرکدام را تنظیم کن و تصویر واقعی سفره‌ات را برای استوری اینستاگرام یا تلگرام ذخیره کن.
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-1 px-1">
            {PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setPlaced(preset.items.map((x) => ({ ...x })));
                  setSelectedId(preset.items[0]?.id || null);
                  flashNote(`چیدمان «${preset.label}» روی ترمه قرار گرفت.`);
                  playYaldaSound('shuffle', soundEnabled);
                }}
                className="px-3.5 py-2.5 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6AE68]/70 bg-[#0F1523] text-xs text-[#F4EFE6] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Main Real-Texture Termeh Interactive Tabletop */}
          <div className="lg:col-span-8 space-y-5">
            <div
              ref={tableRef}
              onPointerMove={handlePointerMove}
              onPointerUp={() => setDraggingId(null)}
              onPointerLeave={() => setDraggingId(null)}
              onClick={(e) => {
                if (e.target === e.currentTarget) setSelectedId(null);
              }}
              className="relative aspect-[16/10] w-full rounded-2xl border border-[#D6AE68]/30 bg-[#140A10] overflow-hidden select-none touch-none shadow-[0_28px_70px_rgba(0,0,0,0.65)]"
            >
              {/* Overhead Persian Termeh Photograph */}
              <img
                src={YALDA_IMAGES.termehTabletop}
                alt="ترمهٔ بافت‌دار شب یلدا روی میز چوبی"
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />

              {/* Subtle warm vignette */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,205,130,0.06)_0%,rgba(9,13,22,0.18)_62%,rgba(9,13,22,0.48)_100%)] pointer-events-none"
              />

              {/* Dynamic warm flickering glow around every candle */}
              {placed
                .filter((p) => p.id === 'candle')
                .map((c, i) => (
                  <div
                    key={`glow-${i}`}
                    aria-hidden="true"
                    style={{
                      left: `${c.x}%`,
                      top: `${c.y}%`,
                      width: `${28 * c.scale}%`,
                      height: `${44 * c.scale}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="absolute rounded-full pointer-events-none bg-[radial-gradient(circle,rgba(255,208,118,0.34)_0%,rgba(245,152,48,0.12)_45%,transparent_72%)] animate-pulse"
                  />
                ))}

              {placed.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center p-6 text-center pointer-events-none">
                  <p className="text-sm text-[#D5CFC3]/80 bg-[#090D16]/65 px-5 py-3 rounded-xl border border-[#F4EFE6]/10">
                    ترمه آماده است. از فهرست کنار، نخستین نشانهٔ یلدایت را روی سفره بگذار.
                  </p>
                </div>
              ) : (
                placed.map((item) => {
                  const def = SOFREH_ITEMS.find((x) => x.id === item.id);
                  if (!def) return null;
                  const isDragging = draggingId === item.id;
                  const isSelected = selectedId === item.id;
                  const meta = SOFREH_SVG_META[item.id];
                  const widthPct = 13.2 * item.scale * (meta.aspect >= 1 ? 1.05 : 0.92);

                  return (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`جابه‌جایی ${def.name} (از کلیدهای جهت‌نما برای جابه‌جایی استفاده کنید)`}
                      onMouseEnter={() => setHoveredId(item.id)}
                      onMouseLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                      onFocus={() => setSelectedId(item.id)}
                      onKeyDown={(e) => handleItemKeyDown(e, item.id)}
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        e.currentTarget.setPointerCapture(e.pointerId);
                        pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
                        bringToFront(item.id);
                        setSelectedId(item.id);
                        setDraggingId(item.id);
                      }}
                      onPointerUp={(e) => {
                        if (item.id === 'pomegranate' && pointerDownPosRef.current) {
                          const dist = Math.hypot(
                            e.clientX - pointerDownPosRef.current.x,
                            e.clientY - pointerDownPosRef.current.y
                          );
                          if (dist < 7) {
                            triggerPomegranateSeeds(item.x, item.y);
                          }
                        }
                        pointerDownPosRef.current = null;
                      }}
                      style={{
                        left: `${item.x}%`,
                        top: `${item.y}%`,
                        width: `${widthPct}%`,
                        transform: `translate(-50%, -50%) scale(${isDragging ? 1.06 : 1})`,
                      }}
                      className={`absolute cursor-grab active:cursor-grabbing focus-visible:outline-none ${
                        isDragging ? 'z-30' : isSelected ? 'z-20' : 'z-10'
                      }`}
                    >
                      {/* Desktop-only floating pill (mobile uses thumb-friendly bar beneath the table) */}
                      {isSelected && !isDragging && (
                        <div
                          onPointerDown={(e) => e.stopPropagation()}
                          onClick={(e) => e.stopPropagation()}
                          className="hidden sm:flex absolute -top-12 left-1/2 -translate-x-1/2 items-center gap-0.5 px-1.5 py-1 rounded-xl bg-[#090D16]/92 backdrop-blur-md border border-[#D6AE68]/45 shadow-xl whitespace-nowrap"
                        >
                          {item.id === 'pomegranate' && (
                            <>
                              <button
                                type="button"
                                onClick={() => triggerPomegranateSeeds(item.x, item.y)}
                                aria-label="دانه‌پاشی انار"
                                title="پخش دانه‌های انار"
                                className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#FF8CA0] hover:text-[#FFD0D8] hover:bg-[#2A1118] transition-colors cursor-pointer"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                              </button>
                              <span className="h-4 w-px bg-[#F4EFE6]/15" aria-hidden="true" />
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => adjustScale(item.id, -0.1)}
                            aria-label="کوچک‌تر کردن"
                            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#B7B0A3] hover:text-[#F4EFE6] hover:bg-[#F4EFE6]/10 transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => adjustScale(item.id, 0.1)}
                            aria-label="بزرگ‌تر کردن"
                            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#B7B0A3] hover:text-[#F4EFE6] hover:bg-[#F4EFE6]/10 transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <span className="h-4 w-px bg-[#F4EFE6]/15" aria-hidden="true" />
                          <button
                            type="button"
                            onClick={() => toggleItem(item.id)}
                            aria-label={`حذف ${def.name}`}
                            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#E68A96] hover:text-[#FF9AA6] hover:bg-[#2A1118] transition-colors cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      <div
                        className={`rounded-full transition-all duration-150 ${
                          isSelected
                            ? 'drop-shadow-[0_0_16px_rgba(214,174,104,0.45)]'
                            : 'drop-shadow-[0_10px_16px_rgba(0,0,0,0.58)]'
                        }`}
                      >
                        <SofrehArtwork
                          id={item.id}
                          className="w-full h-auto block"
                        />
                      </div>
                    </div>
                  );
                })
              )}

              {/* Smooth 60fps interactive pomegranate ruby arils canvas */}
              <SofrehPomegranateCanvas
                ref={pomegranateCanvasRef}
                soundEnabled={soundEnabled}
              />
            </div>

            {/* Mobile-friendly selected item control bar (never clips off the edge) */}
            {selectedId && placed.some((p) => p.id === selectedId) && (
              <div className="sm:hidden flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#0F1523] border border-[#D6AE68]/35">
                <span className="text-xs font-medium text-[#D6AE68] truncate">
                  {SOFREH_ITEMS.find((x) => x.id === selectedId)?.name}
                </span>
                <div className="flex items-center gap-1.5 shrink-0">
                  {selectedId === 'pomegranate' && (
                    <button
                      type="button"
                      onClick={() => triggerPomegranateSeeds()}
                      aria-label="دانه‌پاشی انار"
                      className="h-11 px-3 rounded-lg border border-[#B82E46]/55 bg-[#2A1118] text-[#FF9AA6] text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>دانه‌پاشی</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => adjustScale(selectedId, -0.1)}
                    aria-label="کوچک‌تر کردن"
                    className="w-11 h-11 rounded-lg border border-[#F4EFE6]/15 bg-[#090D16] text-[#F4EFE6] inline-flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustScale(selectedId, 0.1)}
                    aria-label="بزرگ‌تر کردن"
                    className="w-11 h-11 rounded-lg border border-[#F4EFE6]/15 bg-[#090D16] text-[#F4EFE6] inline-flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleItem(selectedId)}
                    aria-label="حذف نشانه"
                    className="w-11 h-11 rounded-lg border border-[#B82E46]/45 bg-[#2A1118] text-[#FF9AA6] inline-flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Quiet Table Controls & Status */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => triggerPomegranateSeeds()}
                  className="px-3.5 py-2 rounded-lg border border-[#B82E46]/55 bg-[#240E15] hover:bg-[#36141F] hover:border-[#D6415C] text-xs sm:text-sm text-[#FAD4DB] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#FF8CA0]" aria-hidden="true" />
                  <span>دانه‌پاشی انار</span>
                </button>
                <button
                  type="button"
                  onClick={shuffleLayout}
                  className="px-3.5 py-2 rounded-lg border border-[#F4EFE6]/18 hover:border-[#D6AE68]/70 text-xs sm:text-sm text-[#F4EFE6] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>چیدمان تصادفی</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlaced(PRESETS[0].items.map((x) => ({ ...x })));
                    setSelectedId('watermelon');
                    flashNote('چیدمان پیش‌فرض بازگردانده شد.');
                    playYaldaSound('tap', soundEnabled);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6AE68]/60 text-xs sm:text-sm text-[#B7B0A3] hover:text-[#F4EFE6] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>بازنشانی</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlaced([]);
                    setSelectedId(null);
                    flashNote('سفره پاک شد.');
                    playYaldaSound('tap', soundEnabled);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-[#F4EFE6]/15 hover:border-[#B82E46]/70 text-xs sm:text-sm text-[#B7B0A3] hover:text-[#F4EFE6] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>پاک کردن</span>
                </button>
              </div>
              <p className="text-xs text-[#8E887C] tabular-nums">
                {toFa(placed.length)} نشانه روی ترمه
              </p>
            </div>

            {statusNote && (
              <p role="status" aria-live="polite" className="text-xs text-[#D6AE68]">
                {statusNote}
              </p>
            )}

            {/* 12 Illustrated Toggle Controls */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 pt-1">
              {SOFREH_ITEMS.map((item) => {
                const active = placed.some((p) => p.id === item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    onMouseEnter={() => setHoveredId(item.id)}
                    onMouseLeave={() => setHoveredId((prev) => (prev === item.id ? null : prev))}
                    aria-pressed={active}
                    className={`flex items-center gap-2.5 p-2 rounded-xl border text-right transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#182236] border-[#D6AE68]/55 text-[#F4EFE6]'
                        : 'bg-[#0F1523]/75 border-[#F4EFE6]/10 text-[#B7B0A3] hover:border-[#F4EFE6]/25 hover:text-[#F4EFE6]'
                    }`}
                  >
                    <SofrehArtwork id={item.id} className="w-10 h-9 shrink-0" />
                    <span className="text-xs truncate">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Rail: Symbol Philosophy + Export & Share Studio */}
          <div className="lg:col-span-4 space-y-6">
            {/* Active Symbol Meaning Card */}
            <div className="rounded-2xl border border-[#F4EFE6]/10 bg-[#0F1523] p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl bg-[#090D16] border border-[#D6AE68]/25 flex items-center justify-center p-2 shrink-0">
                  {focusedItem ? (
                    <SofrehArtwork id={focusedItem.id} className="w-full h-full" />
                  ) : (
                    <SofrehArtwork id="pomegranate" className="w-full h-full opacity-50" />
                  )}
                </div>
                <div>
                  <p className="text-xs text-[#D6AE68] mb-0.5">فلسفهٔ نشانه</p>
                  <h3 className="font-poetry text-2xl font-bold text-[#F4EFE6]">
                    {focusedItem ? focusedItem.name : 'سفرهٔ یلدا'}
                  </h3>
                </div>
              </div>
              <p className="text-sm text-[#D5CFC3] leading-[1.9]">
                {focusedItem
                  ? ITEM_PHILOSOPHY[focusedItem.id]
                  : 'روی هر نشانه بزنید تا معنی و جایگاهش در شب یلدا را ببینید.'}
              </p>
            </div>

            {/* Export & Share Panel */}
            <div className="rounded-2xl border border-[#D6AE68]/22 bg-[#0F1523] p-6 space-y-4">
              <div>
                <p className="text-xs text-[#D6AE68] mb-1">خروجی و اشتراک‌گذاری</p>
                <p className="text-xs text-[#B7B0A3] leading-relaxed">
                  تصویر نهایی با بافت واقعی ترمه، نور شمع و تمام نشانه‌هایی که چیده‌ای ذخیره می‌شود.
                </p>
              </div>

              <div>
                <label htmlFor="sofreh-host-name" className="block text-xs text-[#B7B0A3] mb-1.5">
                  نام سفره (اختیاری)
                </label>
                <input
                  id="sofreh-host-name"
                  type="text"
                  maxLength={24}
                  value={hostName}
                  onChange={(e) => setHostName(e.target.value)}
                  placeholder="مثلاً: خانوادهٔ ما یا سارا"
                  className="w-full h-10 px-3.5 rounded-lg bg-[#090D16] border border-[#F4EFE6]/15 focus:border-[#D6AE68] focus:outline-none text-xs sm:text-sm text-[#F4EFE6] placeholder:text-[#8E887C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#090D16] border border-[#F4EFE6]/10">
                <button
                  type="button"
                  onClick={() => setExportFormat('landscape')}
                  className={`py-2 px-2 rounded-lg text-xs sm:text-xs transition-colors cursor-pointer whitespace-nowrap ${
                    exportFormat === 'landscape'
                      ? 'bg-[#1D2840] text-[#D6AE68] font-medium'
                      : 'text-[#B7B0A3] hover:text-[#F4EFE6]'
                  }`}
                >
                  افقی (۱۶:۱۰)
                </button>
                <button
                  type="button"
                  onClick={() => setExportFormat('story')}
                  className={`py-2 px-2 rounded-lg text-xs sm:text-xs transition-colors cursor-pointer whitespace-nowrap ${
                    exportFormat === 'story'
                      ? 'bg-[#1D2840] text-[#D6AE68] font-medium'
                      : 'text-[#B7B0A3] hover:text-[#F4EFE6]'
                  }`}
                >
                  استوری (۹:۱۶)
                </button>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleExportPng}
                  className="w-full h-11 rounded-xl bg-[#B82E46] hover:bg-[#D6415C] disabled:opacity-60 text-sm font-medium text-[#F4EFE6] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {exporting ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="w-4 h-4" aria-hidden="true" />
                  )}
                  <span>
                    {exportFormat === 'story' ? 'دانلود استوری سفره' : 'دانلود تصویر واقعی سفره'}
                  </span>
                </button>

                <a
                  href={telegramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => onAfterShare?.('ممنون که سفرهٔ یلدا را در تلگرام فرستادی')}
                  className="w-full h-10 rounded-xl bg-[#1E3348] hover:bg-[#26425E] border border-[#7DA4B8]/35 text-xs sm:text-sm text-[#F4EFE6] inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Send className="w-3.5 h-3.5 text-[#9FD0E8]" aria-hidden="true" />
                  <span>دعوت در تلگرام</span>
                </a>

                <button
                  type="button"
                  disabled={exporting}
                  onClick={handleNativeShare}
                  className="w-full h-10 rounded-xl border border-[#F4EFE6]/18 hover:border-[#D6AE68]/70 text-xs sm:text-sm text-[#F4EFE6] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>اشتراک سریع تصویر</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
