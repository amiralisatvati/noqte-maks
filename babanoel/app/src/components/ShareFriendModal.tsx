import { useState } from 'react';
import { Copy, Check, Share2, X, Gift } from 'lucide-react';
import { SnowButton } from './SnowButton';

interface ShareFriendModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCopied: (senderName: string) => void;
}

export function ShareFriendModal({ isOpen, onClose, onCopied }: ShareFriendModalProps) {
  const [senderName, setSenderName] = useState('');
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const trimmed = senderName.trim() || 'دوست خوبت';
  const shareUrl = `${window.location.origin}${window.location.pathname}?from=${encodeURIComponent(trimmed)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = shareUrl;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onCopied(trimmed);
    window.setTimeout(() => setCopied(false), 2400);
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'جعبه جادویی بابانوئل',
          text: `${trimmed} برات یک جعبه جادویی کریسمس مهروموم‌شده فرستاده! بازش کن ببین فال سال ۲۰۲۷ت چیه:`,
          url: shareUrl,
        });
        onCopied(trimmed);
      } catch {
        // User canceled native share
      }
    } else {
      void handleCopy();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040812]/76 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="ارسال جعبه مهروموم‌شده برای دوست"
      onClick={onClose}
    >
      <div
        className="glass-panel-gold relative w-full max-w-md rounded-3xl p-6 md:p-7 text-right"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-xs font-medium text-[#FFD166] mb-2">
          <Gift className="w-4 h-4" />
          <span>ارسال هدیه جادویی</span>
        </div>
        <h2 className="text-xl font-black text-white mb-2">
          یک جعبه مهروموم‌شده بفرست!
        </h2>
        <p className="text-xs md:text-sm text-slate-300 leading-relaxed mb-5">
          وقتی دوستت این لینک رو باز کنه، بابانوئل با اسم تو بهش خوش‌آمد می‌گه و یک شانس ویژه اضافه هم بهش می‌ده.
        </p>

        <label htmlFor="sender-name-input" className="block text-xs font-semibold text-slate-200 mb-2">
          اسم خودت چیه؟
        </label>
        <input
          id="sender-name-input"
          type="text"
          maxLength={24}
          value={senderName}
          onChange={(e) => setSenderName(e.target.value)}
          placeholder="مثلاً: علی"
          className="w-full rounded-xl bg-[#07101C]/85 border border-[#FFB703]/35 px-4 py-3 text-sm text-white placeholder:text-slate-400/70 focus:border-[#FFB703] focus:outline-none mb-4"
        />

        <div className="rounded-xl bg-black/30 border border-white/10 px-3 py-2.5 text-[11px] text-slate-300 truncate mb-5 font-mono" dir="ltr">
          {shareUrl}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SnowButton variant="gold" onClick={handleCopy} className="flex-1">
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'لینک کپی شد!' : 'کپی لینک هدیه'}</span>
          </SnowButton>
          {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="glass-panel inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-slate-100 hover:bg-white/10 transition-colors"
            >
              <Share2 className="w-4 h-4 text-[#FFD166]" />
              <span>اشتراک</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
