import { ArrowUp, Coffee, ExternalLink, Volume2, VolumeX } from 'lucide-react';

interface FooterProps {
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export function Footer({ soundEnabled, onToggleSound }: FooterProps) {
  return (
    <footer className="relative z-10 pt-12 sm:pt-14 pb-[calc(6.5rem+env(safe-area-inset-bottom))] sm:pb-24 bg-[#070A12] border-t border-[#F4EFE6]/10">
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

          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-[#B7B0A3]">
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
              className="px-3.5 py-2 rounded-lg border border-[#D6AE68]/40 bg-[#D6AE68]/10 hover:bg-[#D6AE68]/20 text-[#D6AE68] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
            >
              <Coffee className="w-3.5 h-3.5" aria-hidden="true" />
              <span>حمایت در کافه‌بده</span>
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

        {/* Consolidated Sources & Licenses (ONLY here at the bottom of the page) */}
        <div
          id="sources"
          aria-labelledby="footer-sources-title"
          className="py-8 border-b border-[#F4EFE6]/8"
        >
          <p id="footer-sources-title" className="text-xs text-[#D6AE68] mb-3">
            منابع و مجوزها
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#8E887C] leading-[1.9]">
            <p>
              متن اشعار حافظ، شاهنامهٔ فردوسی، گلستان سعدی، مثنوی مولانا و خوانش‌های صوتی راویان فارسی برگرفته از{' '}
              <a
                href="https://ganjoor.net"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#B7B0A3] hover:text-[#D6AE68] underline underline-offset-4 transition-colors"
              >
                پایگاه ادبی گنجور
              </a>{' '}
              است.
            </p>
            <p>
              گزیدهٔ ضرب‌المثل‌های فارسی برگرفته از صفحهٔ{' '}
              <a
                href="https://fa.wikiquote.org/wiki/%D8%B6%D8%B1%D8%A8%E2%80%8C%D8%A7%D9%84%D9%85%D8%AB%D9%84%E2%80%8C%D9%87%D8%A7%DB%8C_%D9%81%D8%A7%D8%B1%D8%B3%DB%8C"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#B7B0A3] hover:text-[#D6AE68] underline underline-offset-4 transition-colors"
              >
                ضرب‌المثل‌های فارسی در ویکی‌گفتاورد
              </a>{' '}
              تحت مجوز{' '}
              <a
                href="https://creativecommons.org/licenses/by-sa/4.0/deed.fa"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#B7B0A3] hover:text-[#D6AE68] underline underline-offset-4 transition-colors"
              >
                CC BY-SA 4.0
              </a>
              .
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#8E887C]">
          <p>ویژه‌نامهٔ دیجیتال شب یلدا · دفتر ادبی نقطه‌مکث</p>
          <a
            href="https://amiralisatvati.github.io/noqte-maks/"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#D6AE68] transition-colors inline-flex items-center gap-1"
          >
            <span>سایت اصلی نقطه‌مکث</span>
            <ExternalLink className="w-3 h-3" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
