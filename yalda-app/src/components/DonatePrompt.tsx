import { useEffect } from 'react';
import { Coffee, ExternalLink, X } from 'lucide-react';
import { useBodyScrollLock } from '../utils/useBodyScrollLock';

interface DonatePromptProps {
  open: boolean;
  contextLabel?: string;
  onClose: () => void;
}

const COFFEEBEDE_URL = 'https://www.coffeebede.com/amiralisatvati';

export function DonatePrompt({ open, contextLabel, onClose }: DonatePromptProps) {
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="donate-prompt-title"
      className="fixed inset-0 z-[60] bg-[#090D16]/75 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="animate-modal-rise w-full max-w-md rounded-2xl bg-[#0F1523] border border-[#D6AE68]/35 p-6 sm:p-8 shadow-2xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن پیشنهاد حمایت"
          className="absolute top-4 left-4 p-2 rounded-lg border border-[#F4EFE6]/12 text-[#8E887C] hover:text-[#F4EFE6] hover:border-[#D6AE68]/50 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-11 h-11 rounded-xl bg-[#D6AE68]/12 border border-[#D6AE68]/30 flex items-center justify-center text-[#D6AE68] mb-5">
          <Coffee className="w-5 h-5" aria-hidden="true" />
        </div>

        <p className="text-xs text-[#D6AE68] mb-2">
          {contextLabel || 'ممنون که این شب را به اشتراک گذاشتی'}
        </p>
        <h3
          id="donate-prompt-title"
          className="font-poetry text-2xl sm:text-3xl font-bold text-[#F4EFE6] mb-3"
        >
          اگر امشب دلت گرم شد…
        </h3>
        <p className="text-sm text-[#B7B0A3] leading-[1.9] mb-7">
          این ویژه‌نامهٔ یلدا مستقل و با عشق برای باهم‌بودن ساخته شده است. اگر خوشت آمد، می‌توانی با مهمان‌کردن یک فنجان قهوه در کافه‌بده از ادامهٔ مسیر نقطه‌مکث حمایت کنی.
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <a
            href={COFFEEBEDE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="flex-1 h-11 px-5 rounded-xl bg-[#D6AE68] hover:bg-[#E2BF7D] text-[#090D16] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Coffee className="w-4 h-4" aria-hidden="true" />
            <span>حمایت در کافه‌بده</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="h-11 px-5 rounded-xl border border-[#F4EFE6]/15 hover:border-[#F4EFE6]/35 text-sm text-[#B7B0A3] hover:text-[#F4EFE6] transition-colors cursor-pointer whitespace-nowrap"
          >
            شاید بعداً
          </button>
        </div>
      </div>
    </div>
  );
}
