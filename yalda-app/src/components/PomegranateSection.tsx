import { useRef, useState } from 'react';
import { Copy, Check, Download, ExternalLink, Loader2, RotateCcw, Share2 } from 'lucide-react';
import { HAFEZ_GHAZALS, POMEGRANATE_OPEN_COUPLET, YALDA_IMAGES } from '../data/yaldaData';
import { ShareFaalModal } from './ShareFaalModal';
import {
  fetchGanjoorFaal,
  fromFallbackPoem,
  pickRandomFallbackFaal,
  type LiveFaalPoem,
} from '../utils/ganjoorClient';
import { downloadTextFile, playYaldaSound, spawnPomegranateBurst } from '../utils/yaldaHelpers';

interface PomegranateSectionProps {
  soundEnabled: boolean;
}

export function PomegranateSection({ soundEnabled }: PomegranateSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedPoem, setSelectedPoem] = useState<LiveFaalPoem>(() =>
    fromFallbackPoem(HAFEZ_GHAZALS[0])
  );
  const [copied, setCopied] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const imageTriggerRef = useRef<HTMLButtonElement | null>(null);

  const loadNewGanjoorPoem = async () => {
    setLoading(true);
    try {
      const live = await fetchGanjoorFaal();
      setSelectedPoem(live);
    } catch {
      setSelectedPoem(pickRandomFallbackFaal(selectedPoem.id));
    } finally {
      setLoading(false);
    }
  };

  const handleOpen = async () => {
    if (!isOpen) {
      setIsOpen(true);
      playYaldaSound('pomegranate', soundEnabled);
      spawnPomegranateBurst(imageTriggerRef.current);
      await loadNewGanjoorPoem();
    } else {
      setIsOpen(false);
      playYaldaSound('tap', soundEnabled);
    }
  };

  const handleAnother = async () => {
    playYaldaSound('pomegranate', soundEnabled);
    spawnPomegranateBurst(imageTriggerRef.current);
    await loadNewGanjoorPoem();
  };

  const formatResult = () => {
    const text = selectedPoem.couplets.map((c) => `${c.first}\n${c.second}`).join('\n\n');
    return [
      'فال انار یلدایی · نقطه‌مکث',
      `حافظ · ${selectedPoem.title}`,
      text,
      `برداشت ادبی:\n${selectedPoem.interpretation}`,
      `منبع: ${selectedPoem.sourceUrl}`,
    ].join('\n\n');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatResult());
      setCopied(true);
      playYaldaSound('success', soundEnabled);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      downloadTextFile('faal-anar-noqte-maks.txt', formatResult());
    }
  };

  return (
    <section
      id="pomegranate-section"
      aria-labelledby="pomegranate-title"
      className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Editorial Pomegranate Interactive Trigger */}
          <div className="lg:col-span-5 flex flex-col">
            <button
              ref={imageTriggerRef}
              type="button"
              onClick={handleOpen}
              aria-expanded={isOpen}
              aria-label={isOpen ? 'بستن انار' : 'باز کردن انار و دیدن بیت شب'}
              className="group relative flex-1 min-h-[320px] sm:min-h-[400px] w-full overflow-hidden rounded-xl border border-[#F4EFE6]/12 bg-[#0F1523] text-right cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AE68]"
            >
              <img
                src={YALDA_IMAGES.pomegranateMacro}
                alt="انار سرخ گشوده‌شده در نور شمع"
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-transform duration-500 ${
                  isOpen ? 'scale-105 brightness-90' : 'group-hover:scale-105'
                }`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#090D16]/90 via-[#090D16]/20 to-transparent"
              />
              <div className="absolute bottom-0 inset-x-0 p-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-[#D6AE68] mb-1">
                    {isOpen ? 'انار گشوده شد' : 'برای گشودن انار لمس کن'}
                  </p>
                  <p className="font-poetry text-xl text-[#F4EFE6]">
                    یک دانه، یک آرزو، یک بیت
                  </p>
                </div>
                <span className="text-xs text-[#F4EFE6]/80 border-b border-[#D6AE68]/60 pb-0.5 whitespace-nowrap shrink-0">
                  {isOpen ? 'بستن' : 'گشودن'}
                </span>
              </div>
            </button>
          </div>

          {/* Copy & Poem Reveal */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs text-[#D6AE68] mb-3">۰۱ · آیین انار</p>
            <h2
              id="pomegranate-title"
              className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-4"
            >
              انار را باز کن
            </h2>
            <p className="text-base text-[#B7B0A3] leading-[1.9] max-w-xl mb-8">
              برای شروع، روی انار بزن. دانه‌ها که پیدا شوند، غزلی زنده از دیوان حافظ در گنجور همراهت می‌آید.
            </p>

            {!isOpen ? (
              <div className="border-t border-b border-[#F4EFE6]/10 py-8 mb-8">
                <p className="font-poetry text-2xl sm:text-[26px] leading-[1.9] text-[#F4EFE6]/90 mb-3">
                  {POMEGRANATE_OPEN_COUPLET.line1}
                  <br />
                  {POMEGRANATE_OPEN_COUPLET.line2}
                </p>
                <a
                  href={POMEGRANATE_OPEN_COUPLET.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-[#B7B0A3] hover:text-[#D6AE68] transition-colors"
                >
                  <span>{POMEGRANATE_OPEN_COUPLET.label} در گنجور</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            ) : loading ? (
              <div className="border-t border-b border-[#D6AE68]/30 py-14 mb-8 flex items-center gap-3 text-[#B7B0A3]">
                <Loader2 className="w-5 h-5 animate-spin text-[#D6AE68]" aria-hidden="true" />
                <span className="text-sm">دانه‌ها که پیدا شدند، حافظ از گنجور می‌آید…</span>
              </div>
            ) : (
              <div
                aria-live="polite"
                className="border-t border-b border-[#D6AE68]/30 py-7 mb-8 space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#B7B0A3]">
                  <span className="text-[#D6AE68]">
                    حافظ · {selectedPoem.title} {selectedPoem.isLive ? '· گنجور' : ''}
                  </span>
                  <a
                    href={selectedPoem.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 hover:text-[#F4EFE6] transition-colors"
                  >
                    <span>متن کامل در گنجور</span>
                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                  </a>
                </div>

                <div className="font-poetry text-xl sm:text-2xl leading-[2.1] text-[#F4EFE6] space-y-3">
                  {selectedPoem.couplets.slice(0, 4).map((c, idx) => (
                    <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-0.5">
                      <p>{c.first}</p>
                      <p className="sm:text-left text-[#E8DFCE]">{c.second}</p>
                    </div>
                  ))}
                </div>

                <div className="pt-5 border-t border-[#F4EFE6]/10">
                  <p className="text-xs text-[#D6AE68] mb-2">برداشت ادبی نقطه‌مکث</p>
                  <p className="text-sm leading-[1.95] text-[#D5CFC3] max-w-2xl">
                    {selectedPoem.interpretation}
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleOpen}
                className="px-6 py-2.5 rounded-lg bg-[#B82E46] hover:bg-[#D6415C] text-[#F4EFE6] text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                {isOpen ? 'بستن انار' : 'گشودن انار'}
              </button>

              {isOpen && (
                <>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleAnother}
                    className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>بیت دیگری</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShareOpen(true);
                      playYaldaSound('tap', soundEnabled);
                    }}
                    className="px-4 py-2.5 rounded-lg bg-[#1E3348] hover:bg-[#26425E] border border-[#7DA4B8]/40 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Share2 className="w-4 h-4 text-[#9FD0E8]" aria-hidden="true" />
                    <span>اینستا و تلگرام</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {copied ? <Check className="w-4 h-4 text-[#D6AE68]" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'کپی شد' : 'کپی فال'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadTextFile('faal-anar-noqte-maks.txt', formatResult())}
                    className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    <span>ذخیرهٔ متن</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <ShareFaalModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        poem={selectedPoem}
        soundEnabled={soundEnabled}
      />
    </section>
  );
}
