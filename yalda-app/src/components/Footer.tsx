import { ArrowUp, ExternalLink, Volume2, VolumeX } from 'lucide-react';

interface FooterProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function Footer({ soundEnabled, onToggleSound }: FooterProps) {
  return (
    <footer className="relative z-10 pt-14 pb-28 sm:pb-24 bg-[#070A12]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10 border-b border-[#F4EFE6]/10">
          <div className="max-w-md">
            <p className="font-poetry text-3xl font-bold text-[#F4EFE6] mb-3">
              نقطه‌مکث
            </p>
            <p className="text-sm text-[#B7B0A3] leading-relaxed">
              بلندترین شب هم می‌گذرد؛ قصه و کلمه می‌مانند.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#B7B0A3]">
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundEnabled}
              className="px-3.5 py-2 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6AE68]/70 text-[#F4EFE6] inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#D6AE68]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#8E887C]" aria-hidden="true" />
              )}
              <span>{soundEnabled ? 'صدای تعاملی روشن' : 'صدای تعاملی خاموش'}</span>
            </button>

            <a
              href="https://www.coffeebede.com/amiralisatvati"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-lg border border-[#F4EFE6]/15 hover:border-[#D6AE68]/70 text-[#B7B0A3] hover:text-[#D6AE68] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>حمایت از نقطه‌مکث</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <a
              href="#top"
              className="px-3 py-2 text-[#B7B0A3] hover:text-[#F4EFE6] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <span>بازگشت به بالا</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>

        <section
          id="yalda-sources"
          aria-labelledby="yalda-sources-title"
          className="mt-8 pt-8 border-t border-[#F4EFE6]/10"
        >
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
            <div>
              <p className="text-[11px] tracking-wide text-[#D6AE68] mb-1">ارجاع‌ها در پایان صفحه</p>
              <h2 id="yalda-sources-title" className="font-poetry text-2xl font-bold text-[#F4EFE6]">
                منابع و مراجع
              </h2>
            </div>
            <a
              href="./resources.html"
              className="text-xs text-[#B7B0A3] hover:text-[#D6AE68] underline underline-offset-4"
            >
              توضیحات کامل منابع و حقوق استفاده
            </a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
            <a href="https://ganjoor.net" target="_blank" rel="noopener noreferrer" className="yalda-source-link">
              گنجور · دیوان حافظ، سعدی و شاهنامه
            </a>
            <a href="https://api.ganjoor.net/index.html" target="_blank" rel="noopener noreferrer" className="yalda-source-link">
              مستندات API گنجور
            </a>
            <a href="https://fa.wikiquote.org/wiki/ضرب‌المثل‌های_فارسی" target="_blank" rel="noopener noreferrer" className="yalda-source-link">
              ویکی‌گفتاورد · ضرب‌المثل‌های فارسی
            </a>
            <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.fa" target="_blank" rel="noopener noreferrer" className="yalda-source-link">
              مجوز CC BY-SA 4.0
            </a>
            <a href="https://ich.unesco.org/en/RL/yald-chella-01877" target="_blank" rel="noopener noreferrer" className="yalda-source-link">
              یونسکو · پروندهٔ یلدا/چله
            </a>
            <a href="https://www.iranicaonline.org/articles/cella-term-referring-to-any-forty-day-period/" target="_blank" rel="noopener noreferrer" className="yalda-source-link">
              دانشنامهٔ ایرانیکا · مدخل چله
            </a>
            <a href="https://fa.wikisource.org/wiki/ویکی‌نبشته:حق_تکثیر" target="_blank" rel="noopener noreferrer" className="yalda-source-link">
              ویکی‌نبشتهٔ فارسی · سیاست حق تکثیر
            </a>
            <a href="https://commons.wikimedia.org/wiki/Commons:Reuse" target="_blank" rel="noopener noreferrer" className="yalda-source-link">
              ویکی‌انبار · راهنمای بازاستفاده از تصاویر
            </a>
          </div>
        </section>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#8E887C]">
          <p>ویژه‌نامهٔ دیجیتال شب یلدا · دفتر ادبی نقطه‌مکث</p>
          <a
            href="https://amiralisatvati.github.io/noqte-maks/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#D6AE68] transition-colors"
          >
            سایت اصلی نقطه‌مکث
          </a>
        </div>
      </div>
    </footer>
  );
}
