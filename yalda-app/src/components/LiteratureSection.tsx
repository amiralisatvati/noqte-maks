import { useState } from 'react';
import { ExternalLink, Loader2, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import {
  NIGHT_STORIES,
  PERSIAN_PROVERBS,
  SHAHNAMEH_SECTIONS,
} from '../data/yaldaData';
import { fetchGanjoorShahnameh, type LiveShahnameh } from '../utils/ganjoorClient';
import { playYaldaSound, speakPersian } from '../utils/yaldaHelpers';

interface LiteratureSectionProps {
  soundEnabled: boolean;
}

export function LiteratureSection({ soundEnabled }: LiteratureSectionProps) {
  const [currentShahnameh, setCurrentShahnameh] = useState<LiveShahnameh>({
    title: SHAHNAMEH_SECTIONS[0].title,
    url: SHAHNAMEH_SECTIONS[0].url,
    verses: SHAHNAMEH_SECTIONS[0].verses.slice(0, 4),
    isLive: false,
  });
  const [loadingShahnameh, setLoadingShahnameh] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);

  const nextShahnameh = async () => {
    setLoadingShahnameh(true);
    playYaldaSound('tap', soundEnabled);
    try {
      const next = await fetchGanjoorShahnameh();
      setCurrentShahnameh(next);
    } finally {
      setLoadingShahnameh(false);
    }
  };

  const handleSpeakShahnameh = () => {
    const raw = `شاهنامهٔ فردوسی، ${currentShahnameh.title}. ${currentShahnameh.verses
      .map(([a, b]) => `${a}. ${b}`)
      .join('. ')}`;
    speakPersian(raw, (speaking) => setIsSpeaking(speaking));
  };

  return (
    <>
      {/* Shahnameh Reading Stage */}
      <section
        id="shahnameh"
        aria-labelledby="shahnameh-title"
        className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8 bg-[#0B101C]/70"
      >
        <div className="max-w-5xl mx-auto px-5 sm:px-8 text-center">
          <p className="text-xs text-[#D6AE68] mb-3">
            ۰۴ · از دفتر حماسه {currentShahnameh.isLive ? '· گنجور' : ''}
          </p>
          <h2
            id="shahnameh-title"
            className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-4"
          >
            چند بیت شاهنامه
          </h2>
          <p className="text-sm sm:text-base text-[#B7B0A3] max-w-xl mx-auto mb-12 leading-relaxed">
            هر بار چند بیت تازه مستقیم از شاهنامهٔ فردوسی در گنجور؛ برای شنیدن صدایی دیگر از خرد و حماسه، گزیده را عوض کن.
          </p>

          <div
            aria-live="polite"
            className="border-t border-b border-[#D6AE68]/25 py-10 sm:py-14 mb-8 min-h-[260px] flex flex-col justify-center"
          >
            {loadingShahnameh ? (
              <div className="flex items-center justify-center gap-3 text-[#B7B0A3]">
                <Loader2 className="w-5 h-5 animate-spin text-[#D6AE68]" aria-hidden="true" />
                <span className="text-sm">در حال گشودن برگ تازه‌ای از شاهنامه…</span>
              </div>
            ) : (
              <>
                <p className="text-xs text-[#D6AE68] mb-6 max-w-2xl mx-auto leading-relaxed">
                  فردوسی · شاهنامه · {currentShahnameh.title}
                </p>
                <div className="font-poetry text-xl sm:text-2xl lg:text-[28px] leading-[2.2] text-[#F4EFE6] space-y-4">
                  {currentShahnameh.verses.map(([a, b], idx) => (
                    <div key={idx} className="space-y-0.5">
                      <p>{a}</p>
                      <p className="text-[#E6DAC2]">{b}</p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              disabled={loadingShahnameh}
              onClick={nextShahnameh}
              className="px-5 py-2.5 rounded-lg bg-[#141C2E] hover:bg-[#1E2942] border border-[#F4EFE6]/15 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>گزیدهٔ دیگر از گنجور</span>
            </button>
            <button
              type="button"
              onClick={handleSpeakShahnameh}
              className="px-4 py-2.5 rounded-lg border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 text-sm text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              {isSpeaking ? (
                <VolumeX className="w-4 h-4 text-[#D6AE68]" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{isSpeaking ? 'توقف خوانش' : 'بلندخوانی'}</span>
            </button>
            <a
              href={currentShahnameh.url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 text-sm text-[#B7B0A3] hover:text-[#D6AE68] inline-flex items-center gap-1.5 transition-colors"
            >
              <span>منبع در گنجور</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Stories & Proverbs Editorial Magazine */}
      <section
        id="night-stories"
        aria-labelledby="stories-title"
        className="relative z-10 py-20 md:py-28 border-b border-[#F4EFE6]/8"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <div className="max-w-2xl mb-14">
            <p className="text-xs text-[#D6AE68] mb-3">قصه‌ای برای امشب</p>
            <h2
              id="stories-title"
              className="font-poetry text-balance text-3xl sm:text-4xl lg:text-5xl font-bold text-[#F4EFE6] mb-3"
            >
              چراغ قصه را روشن کن
            </h2>
            <p className="text-base text-[#B7B0A3] leading-[1.85]">
              حکایت‌های کوتاه از گلستان سعدی و مثنوی؛ برای خواندن آرام و بلندخوانی کنار هم.
            </p>
          </div>

          {/* 3-Column Editorial Reading Rows (no heavy nested borders) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
            {NIGHT_STORIES.map((story) => (
              <article
                key={story.id}
                className="flex flex-col pt-6 border-t border-[#F4EFE6]/15"
              >
                <p className="text-xs text-[#B7B0A3] mb-3 flex items-center gap-2">
                  <span className="text-[#D6AE68] tabular-nums">{story.indexLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{story.source}</span>
                </p>
                <h3 className="font-poetry text-2xl font-bold text-[#F4EFE6] mb-4">
                  {story.title}
                </h3>
                <p className="text-sm sm:text-[15px] text-[#D5CFC3] leading-[1.95] mb-5 flex-1">
                  {story.summary}
                </p>
                {story.verse && (
                  <blockquote className="font-poetry text-lg text-[#E8DFCE] leading-[1.9] py-4 my-2 border-t border-b border-[#F4EFE6]/8">
                    {story.verse[0]}
                    <br />
                    {story.verse[1]}
                  </blockquote>
                )}
                <a
                  href={story.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 text-xs text-[#D6AE68] hover:text-[#F4EFE6] inline-flex items-center gap-1.5 transition-colors self-start"
                >
                  <span>{story.linkLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </article>
            ))}
          </div>

          {/* Persian Proverbs Ledger */}
          <div id="yalda-proverbs" className="mt-24 pt-16 border-t border-[#F4EFE6]/10">
            <div className="max-w-2xl mb-10">
              <p className="text-xs text-[#D6AE68] mb-2">حافظهٔ زبان</p>
              <h3 className="font-poetry text-3xl sm:text-4xl font-bold text-[#F4EFE6] mb-3">
                چند مثل برای شب بلند
              </h3>
              <p className="text-sm text-[#B7B0A3] leading-[1.85]">
                چهار مثل فارسی برای مکث، قصه‌گویی و گفت‌وگو در جمع؛ بدون نسبت‌دادن به شاعری که منبع مشخص نکرده است.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-14 divide-y md:divide-y-0 border-t border-[#F4EFE6]/10">
              {PERSIAN_PROVERBS.map((item, idx) => (
                <div
                  key={idx}
                  className="py-7 border-b border-[#F4EFE6]/10 flex flex-col justify-between gap-2"
                >
                  <p className="text-xs text-[#8E887C]">مثل فارسی · {item.theme}</p>
                  <p className="font-poetry text-2xl sm:text-[26px] text-[#F4EFE6]">
                    «{item.proverb}»
                  </p>
                  <p className="text-sm text-[#B7B0A3] leading-[1.85] max-w-lg">
                    {item.reflection}
                  </p>
                </div>
              ))}
            </div>

            <p className="mt-6 text-xs text-[#8E887C] leading-relaxed flex flex-wrap items-center gap-x-3 gap-y-1">
              <span>منبع گزیده‌ها: صفحهٔ «ضرب‌المثل‌های فارسی» در ویکی‌گفتاورد (CC BY-SA 4.0)</span>
              <a
                href="https://fa.wikiquote.org/wiki/%D8%B6%D8%B1%D8%A8%E2%80%8C%D8%A7%D9%84%D9%85%D8%AB%D9%84%E2%80%8C%D9%87%D8%A7%DB%8C_%D9%81%D8%A7%D8%B1%D8%B3%DB%8C"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#B7B0A3] hover:text-[#D6AE68] underline underline-offset-4"
              >
                مشاهدهٔ منبع
              </a>
              <span aria-hidden="true">·</span>
              <a
                href="https://creativecommons.org/licenses/by-sa/4.0/deed.fa"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#B7B0A3] hover:text-[#D6AE68] underline underline-offset-4"
              >
                شرایط مجوز
              </a>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
