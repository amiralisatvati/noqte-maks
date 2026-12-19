export interface SharePayload {
  title: string;
  text: string;
  url?: string;
  imageDataUrl?: string;
  imageFilename?: string;
  onDownloadImage?: () => void | Promise<void>;
  onAfterShare?: (label: string) => void;
}

type SheetListener = (payload: SharePayload | null) => void;

const listeners = new Set<SheetListener>();

export function subscribeShareSheet(listener: SheetListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function openShareSheet(payload: SharePayload): void {
  listeners.forEach((fn) => fn(payload));
}

export function closeShareSheet(): void {
  listeners.forEach((fn) => fn(null));
}

/**
 * Copies text reliably across desktop browsers, iOS Safari, Android Chrome,
 * and restrictive in-app WebViews / iframes where navigator.clipboard may reject.
 */
export async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function getSharePageUrl(hash?: string): string {
  const base =
    typeof window !== 'undefined'
      ? window.location.href.split('#')[0]
      : 'https://amiralisatvati.github.io/noqte-maks/yalda.html';
  return hash ? `${base}#${hash.replace(/^#/, '')}` : base;
}

/**
 * Guaranteed share handler for mobile & desktop.
 * Tries Web Share API directly on the user gesture first (never awaits slow canvas work
 * before invoking share, which breaks gesture activation on iOS/Android).
 * If unavailable or blocked (e.g. inside iframe or in-app browser), opens MobileShareSheet.
 */
export async function triggerSmartShare(payload: SharePayload): Promise<'native' | 'sheet' | 'cancelled'> {
  const shareUrl = payload.url || getSharePageUrl();

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: payload.title,
        text: payload.text,
        url: shareUrl,
      });
      payload.onAfterShare?.('ممنون که این شب را به اشتراک گذاشتی');
      return 'native';
    } catch (err) {
      // Only treat explicit user cancellation as cancelled; any block/error opens fallback sheet
      const name = err instanceof Error ? err.name : '';
      if (name === 'AbortError') {
        return 'cancelled';
      }
    }
  }

  openShareSheet({ ...payload, url: shareUrl });
  return 'sheet';
}
