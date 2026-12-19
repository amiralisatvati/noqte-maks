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

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#8E887C]">
          <p>ویژه‌نامهٔ دیجیتال شب یلدا · دفتر ادبی نقطه‌مکث</p>
          <div className="flex items-center gap-3">
            <a
              href="https://ganjoor.net"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#D6AE68] transition-colors"
            >
              اشعار برگرفته از گنجور
            </a>
            <span aria-hidden="true">·</span>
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
      </div>
    </footer>
  );
}
