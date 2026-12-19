import { useEffect, useState } from 'react';
import { Check, Copy, Download, MessageCircle, Send, Share2, X } from 'lucide-react';
import {
  closeShareSheet,
  copyTextSafely,
  subscribeShareSheet,
  type SharePayload,
} from '../utils/shareHelper';
import { useBodyScrollLock } from '../utils/useBodyScrollLock';

export function MobileShareSheet() {
  const [payload, setPayload] = useState<SharePayload | null>(null);
  const [copied, setCopied] = useState(false);

  useBodyScrollLock(Boolean(payload));

  useEffect(() => {
    return subscribeShareSheet((next) => {
      setPayload(next);
      setCopied(false);
    });
  }, []);

  useEffect(() => {
    if (!payload) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeShareSheet();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [payload]);

  if (!payload) return null;

  const shareUrl =
    payload.url ||
    (typeof window !== 'undefined' ? window.location.href.split('#')[0] : '');
  const combinedText = `${payload.text}\n\n${shareUrl}`.trim();

  const telegramHref = `https://t.me/share/url?url=${encodeURIComponent(
    shareUrl
  )}&text=${encodeURIComponent(payload.text)}`;
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(combinedText)}`;
  const eitaaHref = `https://eitaa.com/share/url?url=${encodeURIComponent(
    shareUrl
  )}&text=${encodeURIComponent(payload.text)}`;

  const handleCopy = async () => {
    const ok = await copyTextSafely(combinedText);
    if (ok) {
      setCopied(true);
      payload.onAfterShare?.('متن و لینک برای اشتراک‌گذاری کپی شد');
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleDownload = async () => {
    if (!payload.onDownloadImage) return;
    await payload.onDownloadImage();
    closeShareSheet();
  };

  const handleLinkClick = (label: string) => {
    payload.onAfterShare?.(label);
    closeShareSheet();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-share-title"
      onClick={closeShareSheet}
      className="fixed inset-0 z-[70] bg-[#090D16]/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-rise w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-[#0F1523] border-t sm:border border-[#D6AE68]/35 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 shadow-2xl space-y-5"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-[#D6AE68] inline-flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>اشتراک‌گذاری</span>
            </p>
            <h3
              id="mobile-share-title"
              className="font-poetry text-2xl font-bold text-[#F4EFE6]"
            >
              {payload.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={closeShareSheet}
            aria-label="بستن پنجره اشتراک‌گذاری"
            className="w-9 h-9 rounded-lg border border-[#F4EFE6]/15 text-[#B7B0A3] hover:text-[#F4EFE6] inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-[#B7B0A3] leading-relaxed bg-[#090D16]/80 border border-[#F4EFE6]/10 rounded-xl p-3 max-h-24 overflow-y-auto whitespace-pre-line">
          {payload.text}
        </p>

        <div className="grid grid-cols-3 gap-2.5">
          <a
            href={telegramHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleLinkClick('ممنون که در تلگرام به اشتراک گذاشتی')}
            className="h-14 rounded-xl bg-[#1E3348] hover:bg-[#26425E] border border-[#7DA4B8]/35 text-[#F4EFE6] text-xs font-medium flex flex-col items-center justify-center gap-1 transition-colors"
          >
            <Send className="w-4 h-4 text-[#9FD0E8]" aria-hidden="true" />
            <span>تلگرام</span>
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleLinkClick('ممنون که در واتساپ به اشتراک گذاشتی')}
            className="h-14 rounded-xl bg-[#163429] hover:bg-[#1E4637] border border-[#5AB88E]/35 text-[#F4EFE6] text-xs font-medium flex flex-col items-center justify-center gap-1 transition-colors"
          >
            <MessageCircle className="w-4 h-4 text-[#82E0B6]" aria-hidden="true" />
            <span>واتساپ</span>
          </a>
          <a
            href={eitaaHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => handleLinkClick('ممنون که در ایتا به اشتراک گذاشتی')}
            className="h-14 rounded-xl bg-[#342319] hover:bg-[#462E20] border border-[#D68D55]/35 text-[#F4EFE6] text-xs font-medium flex flex-col items-center justify-center gap-1 transition-colors"
          >
            <Share2 className="w-4 h-4 text-[#F2B57B]" aria-hidden="true" />
            <span>ایتا</span>
          </a>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="w-full h-11 rounded-xl border border-[#F4EFE6]/20 hover:border-[#D6AE68]/70 bg-[#141C2E] text-sm text-[#F4EFE6] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 text-[#D6AE68]" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{copied ? 'متن و لینک کپی شد!' : 'کپی متن و لینک'}</span>
          </button>

          {payload.onDownloadImage && (
            <button
              type="button"
              onClick={handleDownload}
              className="w-full h-11 rounded-xl bg-[#B82E46] hover:bg-[#D6415C] text-sm font-medium text-[#F4EFE6] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>ذخیرهٔ تصویر (PNG)</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
