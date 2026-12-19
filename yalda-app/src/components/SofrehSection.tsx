import { useRef, useState } from 'react';
import { Download, RotateCcw, Shuffle, Trash2 } from 'lucide-react';
import { SOFREH_ITEMS, YALDA_IMAGES, type SofrehItemId } from '../data/yaldaData';
import { SofrehArtwork } from './SofrehArt';
import { playYaldaSound, toFa } from '../utils/yaldaHelpers';

interface PlacedItem {
  id: SofrehItemId;
  x: number; // percentage 12..88
  y: number; // percentage 16..84
  scale: number;
}

interface SofrehSectionProps {
  soundEnabled: boolean;
}

const INITIAL_PLACED: PlacedItem[] = [
  { id: 'watermelon', x: 50, y: 52, scale: 1.15 },
  { id: 'pomegranate', x: 28, y: 38, scale: 1.05 },
  { id: 'candle', x: 73, y: 34, scale: 1.05 },
  { id: 'book', x: 68, y: 68, scale: 1.05 },
  { id: 'nuts', x: 32, y: 68, scale: 1.0 },
];

export function SofrehSection({ soundEnabled }: SofrehSectionProps) {
  const [placed, setPlaced] = useState<PlacedItem[]>(INITIAL_PLACED);
  const [draggingId, setDraggingId] = useState<SofrehItemId | null>(null);
  const [activeHint, setActiveHint] = useState<string>('نشانه‌ها را روی سفره بکش و جای هرکدام را به سلیقهٔ خودت تنظیم کن.');
  const tableRef = useRef<HTMLDivElement | null>(null);

  const toggleItem = (id: SofrehItemId) => {
    const def = SOFREH_ITEMS.find((x) => x.id === id);
    const exists = placed.some((p) => p.id === id);
    if (exists) {
      setPlaced((prev) => prev.filter((p) => p.id !== id));
      if (def) setActiveHint(`${def.name} از روی سفره برداشته شد.`);
    } else {
      const slotX = 22 + ((placed.length * 19) % 58);
      const slotY = 26 + ((placed.length * 23) % 48);
      setPlaced((prev) => [...prev, { id, x: slotX, y: slotY, scale: 1 }]);
      if (def) setActiveHint(def.desc);
    }
    playYaldaSound('tap', soundEnabled);
  };

  const shuffleLayout = () => {
    const positions = [
      [50, 50],
      [25, 32],
      [75, 32],
      [26, 70],
      [74, 70],
      [50, 24],
      [50, 76],
      [18, 52],
      [82, 52],
      [38, 36],
      [62, 36],
      [38, 66],
    ];
    const shuffledPos = [...positions].sort(() => Math.random() - 0.5);
    setPlaced((prev) =>
      prev.map((item, idx) => {
        const [bx, by] = shuffledPos[idx % shuffledPos.length];
        return {
          ...item,
          x: Math.min(86, Math.max(14, bx + (Math.random() - 0.5) * 6)),
          y: Math.min(82, Math.max(18, by + (Math.random() - 0.5) * 6)),
        };
      })
    );
    setActiveHint('چیدمان تازه‌ای برای سفرهٔ یلدایت چیده شد.');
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
              x: Math.min(88, Math.max(12, xPct)),
              y: Math.min(84, Math.max(16, yPct)),
            }
          : item
      )
    );
  };

  const exportSofrehPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 750;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createRadialGradient(600, 375, 40, 600, 375, 680);
    grad.addColorStop(0, '#1D2940');
    grad.addColorStop(0.55, '#101829');
    grad.addColorStop(1, '#090D16');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1200, 750);

    // Ornate double hairline frame
    ctx.strokeStyle = 'rgba(214, 174, 104, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, 1128, 678);
    ctx.strokeStyle = 'rgba(214, 174, 104, 0.14)';
    ctx.lineWidth = 1;
    ctx.strokeRect(50, 50, 1100, 650);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#D6AE68';
    ctx.font = 'bold 34px "Amiri", Georgia, serif';
    ctx.fillText('سفرهٔ یلدای نقطه‌مکث', 600, 108);

    // Draw circular tablecloth
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(600, 395, 420, 235, 0, 0, Math.PI * 2);
    const cloth = ctx.createRadialGradient(600, 395, 20, 600, 395, 420);
    cloth.addColorStop(0, '#2B131D');
    cloth.addColorStop(1, '#140B13');
    ctx.fillStyle = cloth;
    ctx.fill();
    ctx.strokeStyle = 'rgba(214, 174, 104, 0.28)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    placed.forEach((p) => {
      const def = SOFREH_ITEMS.find((x) => x.id === p.id);
      if (!def) return;
      const cx = (p.x / 100) * 1000 + 100;
      const cy = (p.y / 100) * 520 + 135;
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(15, 21, 35, 0.85)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(214, 174, 104, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#F4EFE6';
      ctx.font = '600 18px "Vazirmatn", sans-serif';
      ctx.fillText(def.name, cx, cy + 6);
    });

    ctx.fillStyle = '#8E887C';
    ctx.font = '400 18px "Vazirmatn", sans-serif';
    ctx.fillText('شب ۳۰ آذر · بلندترین شب هم می‌گذرد؛ قصه و کلمه می‌مانند.', 600, 682);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = 'sofreh-yalda-noqte-maks.png';
    a.click();
    playYaldaSound('success', soundEnabled);
    setActiveHint('تصویر سفرهٔ یلدایت ذخیره شد.');
  };

  return (
    <section
      id="sofreh"
      aria-labelledby="sofreh-title"
      className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Header & Inspirational Photo */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <p className="text-xs text-[#D6AE68] mb-3">۰۳ · چیدمان تعاملی</p>
              <h2
                id="sofreh-title"
                className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-4"
              >
                سفرهٔ یلدای خودت را بچین
              </h2>
              <p className="text-sm sm:text-base text-[#B7B0A3] leading-[1.9]">
                از فهرست نشانه‌ها انتخاب کن، آن‌ها را روی ترمهٔ شب جابه‌جا کن و چیدمان اختصاصی‌ات را ذخیره کن.
              </p>
            </div>

            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[#F4EFE6]/10 bg-[#0F1523]">
              <img
                src={YALDA_IMAGES.watermelonSofreh}
                alt="هندوانه سرخ، انار، پسته و شمع روی میز چوبی شب یلدا"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            <p className="text-xs text-[#B7B0A3] leading-relaxed border-t border-[#F4EFE6]/10 pt-4">
              {activeHint}
            </p>
          </div>

          {/* Interactive Table & Item Selector */}
          <div className="lg:col-span-8 space-y-6">
            {/* Table Surface */}
            <div
              ref={tableRef}
              onPointerMove={handlePointerMove}
              onPointerUp={() => setDraggingId(null)}
              onPointerLeave={() => setDraggingId(null)}
              className="relative aspect-[16/10] w-full rounded-2xl border border-[#D6AE68]/20 bg-[#0E1422] overflow-hidden select-none touch-none"
            >
              {/* Subtle woven circular tablecloth pattern */}
              <div
                aria-hidden="true"
                className="absolute inset-4 sm:inset-8 rounded-[999px] border border-[#D6AE68]/18 bg-[radial-gradient(ellipse_at_center,rgba(110,24,42,0.34),rgba(15,21,35,0.65)_65%,transparent_100%)]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-8 sm:inset-14 rounded-[999px] border border-dashed border-[#D6AE68]/12"
              />

              {placed.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
                  <p className="text-sm text-[#8E887C]">
                    سفره هنوز خالی است. یکی از نشانه‌های پایین را برای چیدن انتخاب کن.
                  </p>
                </div>
              ) : (
                placed.map((item) => {
                  const def = SOFREH_ITEMS.find((x) => x.id === item.id);
                  if (!def) return null;
                  const isDragging = draggingId === item.id;
                  return (
                    <div
                      key={item.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`جابه‌جایی ${def.name}`}
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        setDraggingId(item.id);
                        setActiveHint(def.desc);
                      }}
                      onDoubleClick={() => toggleItem(item.id)}
                      style={{
                        left: `${item.x}%`,
                        top: `${item.y}%`,
                        transform: `translate(-50%, -50%) scale(${isDragging ? 1.12 : item.scale})`,
                      }}
                      className={`absolute flex flex-col items-center gap-1 p-2 rounded-xl transition-transform duration-150 cursor-grab active:cursor-grabbing ${
                        isDragging
                          ? 'z-20 bg-[#141C2E]/90 border border-[#D6AE68]/60 shadow-2xl'
                          : 'z-10 hover:scale-105'
                      }`}
                    >
                      <SofrehArtwork id={item.id} className="w-12 h-10 sm:w-16 sm:h-14 drop-shadow-[0_6px_14px_rgba(0,0,0,0.6)]" />
                      <span className="text-[11px] text-[#F4EFE6]/90 whitespace-nowrap">
                        {def.name}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={shuffleLayout}
                  className="px-4 py-2 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-xs sm:text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Shuffle className="w-4 h-4" aria-hidden="true" />
                  <span>چیدمان تصادفی</span>
                </button>
                <button
                  type="button"
                  onClick={exportSofrehPng}
                  className="px-4 py-2 rounded-lg bg-[#B82E46] hover:bg-[#D6415C] text-xs sm:text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>ذخیره تصویر سفره</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlaced(INITIAL_PLACED);
                    setActiveHint('چیدمان پیش‌فرض سفره بازگردانده شد.');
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
                    setActiveHint('سفره پاک شد. نشانه‌های تازه انتخاب کن.');
                    playYaldaSound('tap', soundEnabled);
                  }}
                  className="px-3.5 py-2 rounded-lg border border-[#F4EFE6]/15 hover:border-[#B82E46]/70 text-xs sm:text-sm text-[#B7B0A3] hover:text-[#F4EFE6] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>پاک کردن</span>
                </button>
              </div>
              <p className="text-xs text-[#8E887C] tabular-nums">
                {toFa(placed.length)} نشانه روی سفره
              </p>
            </div>

            {/* 12 Interactive Toggle Controls */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 pt-2">
              {SOFREH_ITEMS.map((item) => {
                const active = placed.some((p) => p.id === item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => toggleItem(item.id)}
                    aria-pressed={active}
                    className={`flex items-center gap-3 p-2.5 rounded-xl border text-right transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#182236] border-[#D6AE68]/60 text-[#F4EFE6]'
                        : 'bg-[#0F1523]/70 border-[#F4EFE6]/10 text-[#B7B0A3] hover:border-[#F4EFE6]/25 hover:text-[#F4EFE6]'
                    }`}
                  >
                    <SofrehArtwork id={item.id} className="w-9 h-8 shrink-0" />
                    <span className="text-xs sm:text-[13px] truncate">{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
