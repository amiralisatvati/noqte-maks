import { useEffect, useRef, useState } from 'react';
import { Fingerprint, Sparkles, ShieldCheck, ScanLine } from 'lucide-react';
import {
  toPersianDigits,
  type BoxThemeId,
  type GiftCardData,
  type NaughtyNiceResult,
  type PersonaId,
} from '../data/santaContent';
import { audioEngine } from '../lib/audioEngine';
import { generateFreeReveal } from '../lib/freeSantaBrain';

interface RevealPayload {
  naughtyNice: NaughtyNiceResult;
  card: GiftCardData;
  santaNote: string;
}

interface FingerprintScannerProps {
  persona: PersonaId;
  boxTheme: BoxThemeId;
  vipUnlocked: boolean;
  initialName: string;
  onStartScan: () => void;
  onComplete: (payload: RevealPayload, userName: string) => void;
  onClose: () => void;
}

const HOLD_DURATION_MS = 2100;

function getScanStageLabel(progress: number): string {
  if (progress < 0.28) return 'اسکن خطوط انگشت و اثر برف...';
  if (progress < 0.56) return 'بررسی پرونده شیرینی‌های دزدکی نصفه‌شب...';
  if (progress < 0.84) return 'محاسبه دقیق درصد شیطنت و مهربانی...';
  return 'مهر و تأیید نهایی بابانوئل...';
}

export function FingerprintScanner({
  persona,
  boxTheme,
  vipUnlocked,
  initialName,
  onStartScan,
  onComplete,
  onClose,
}: FingerprintScannerProps) {
  const [nameInput, setNameInput] = useState(initialName);
  const [wishInput, setWishInput] = useState('');
  const [holding, setHolding] = useState(false);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'scanning' | 'verdict'>('idle');
  const [verdictData, setVerdictData] = useState<RevealPayload | null>(null);

  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const completedRef = useRef(false);

  const circumference = 2 * Math.PI * 72;

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      audioEngine.stopScannerHum();
    };
  }, []);

  const beginHold = () => {
    if (phase === 'verdict' || completedRef.current) return;
    setHolding(true);
    setPhase('scanning');
    onStartScan();
    audioEngine.startScannerHum();

    try {
      navigator.vibrate?.(25);
    } catch {
      // ignore unsupported
    }

    startTimeRef.current = performance.now() - progress * HOLD_DURATION_MS;

    const tick = (now: number) => {
      const elapsed = now - startTimeRef.current;
      const next = Math.min(1, elapsed / HOLD_DURATION_MS);
      setProgress(next);
      audioEngine.updateScannerHum(next);

      if (next >= 1) {
        completedRef.current = true;
        setHolding(false);
        audioEngine.stopScannerHum();

        const generated = generateFreeReveal({
          persona,
          boxTheme,
          userName: nameInput.trim(),
          wish: wishInput.trim(),
          vipUnlocked,
        });

        setVerdictData(generated);
        setPhase('verdict');
        audioEngine.playScannerComplete();
        try {
          navigator.vibrate?.([40, 50, 90]);
        } catch {
          // ignore unsupported
        }
        window.setTimeout(() => {
          onComplete(generated, nameInput.trim());
        }, 3200);
        return;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(tick);
  };

  const endHold = () => {
    if (phase === 'verdict' || completedRef.current) return;
    setHolding(false);
    audioEngine.stopScannerHum();
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const rewind = () => {
      setProgress((prev) => {
        if (prev <= 0.02) {
          setPhase('idle');
          return 0;
        }
        rafRef.current = requestAnimationFrame(rewind);
        return prev - 0.045;
      });
    };
    rafRef.current = requestAnimationFrame(rewind);
  };

  const percentText = toPersianDigits(Math.round(progress * 100));
  const glowColor =
    progress > 0.72
      ? 'rgba(255,183,3,0.68)'
      : progress > 0.35
        ? 'rgba(56,189,248,0.58)'
        : 'rgba(16,185,129,0.52)';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020612]/88"
      role="dialog"
      aria-modal="true"
      aria-label="اسکنر بچه خوب یا شیطون"
    >
      <div className="glass-panel-gold relative w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-3xl p-5 sm:p-6 md:p-7 text-center flex flex-col items-center">
        {/* Corner sci-fi holographic brackets */}
        <span className="pointer-events-none absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-[#FFB703]/70 rounded-tr-lg" />
        <span className="pointer-events-none absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-[#FFB703]/70 rounded-tl-lg" />
        <span className="pointer-events-none absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-emerald-400/60 rounded-br-lg" />
        <span className="pointer-events-none absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-emerald-400/60 rounded-bl-lg" />

        {phase === 'verdict' && verdictData ? (
          <div className="speech-in w-full flex flex-col items-center relative">
            {/* Slam Approval Stamp */}
            <div className="stamp-slam absolute -top-1 left-2 rotate-[-14deg] rounded-lg border-2 border-emerald-400 bg-emerald-500/20 px-2.5 py-1 text-[10px] font-black text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.4)]">
              تأیید رسمی ✓
            </div>

            <div className="relative w-18 h-18 rounded-full bg-emerald-500/20 border-2 border-emerald-400/75 flex items-center justify-center mb-3 shadow-[0_0_40px_rgba(16,185,129,0.55)]">
              <div className="radar-ring absolute inset-0 rounded-full border-2 border-emerald-300/60" />
              <ShieldCheck className="w-10 h-10 text-emerald-300" />
            </div>

            <p className="text-xs font-bold text-[#FFD166] mb-1">
              پرونده قطب شمال · {verdictData.naughtyNice.verdictLabel}
            </p>
            <h2 className="text-2xl md:text-3xl font-black gold-emboss tabular-nums mb-4">
              {toPersianDigits(verdictData.naughtyNice.nicePercent)}٪ خوب —{' '}
              {toPersianDigits(verdictData.naughtyNice.naughtyPercent)}٪ شیطنت
            </h2>

            <div className="w-full h-3.5 rounded-full overflow-hidden bg-white/10 flex mb-4 p-[2px] border border-white/15">
              <div
                className="h-full rounded-r-full bg-gradient-to-l from-emerald-400 via-[#FFD166] to-[#FFB703] transition-all duration-700"
                style={{ width: `${verdictData.naughtyNice.nicePercent}%` }}
              />
              <div
                className="h-full rounded-l-full bg-gradient-to-l from-[#FB7185] to-[#D90429]"
                style={{ width: `${verdictData.naughtyNice.naughtyPercent}%` }}
              />
            </div>

            <p className="text-sm leading-relaxed text-slate-50 bg-white/[0.07] border border-[#FFB703]/25 rounded-2xl p-4 w-full shadow-inner">
              {verdictData.naughtyNice.reason}
            </p>

            <div className="mt-4 flex items-center gap-2 text-xs font-bold text-[#FFE082]">
              <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '2.6s' }} />
              <span>الان جعبه سه‌بعدی با نور و ستاره منفجر میشه...</span>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-1.5 text-xs font-bold text-[#FFD166] mb-1">
              <ScanLine className="w-4 h-4 text-emerald-300" />
              <span>اسکنر بیومتریک فوق‌سری قطب شمال</span>
            </div>
            <h2 className="text-xl md:text-2xl font-black text-white mb-2">
              آزمون بچه خوب یا شیطون!
            </h2>

            <div className="w-full space-y-2.5 mb-5 text-right">
              <input
                type="text"
                maxLength={28}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                disabled={holding}
                placeholder="اسمت چیه؟ (برای حکاکی طلایی روی کارت)"
                className="w-full rounded-xl bg-[#07101C]/92 border border-[#FFB703]/35 px-3.5 py-2.5 text-xs md:text-sm text-white placeholder:text-slate-400/75 focus:border-[#FFB703] focus:outline-none"
              />
              <input
                type="text"
                maxLength={140}
                value={wishInput}
                onChange={(e) => setWishInput(e.target.value)}
                disabled={holding}
                placeholder="آرزوی ۲۰۲۷ یا یه اعتراف بامزه بنویس (اختیاری)..."
                className="w-full rounded-xl bg-[#07101C]/92 border border-white/15 px-3.5 py-2.5 text-xs md:text-sm text-white placeholder:text-slate-400/75 focus:border-emerald-400 focus:outline-none"
              />
            </div>

            {/* Holographic Multi-Ring Biometric Scanner Pad */}
            <div className="relative flex items-center justify-center my-1">
              {/* Outer rotating degree dial */}
              <div
                className={`absolute w-48 h-48 rounded-full border border-dashed pointer-events-none transition-colors duration-300 ${
                  holding ? 'border-emerald-300/70 scanner-orbit' : 'border-[#FFB703]/30 scanner-orbit-slow'
                }`}
              />

              {/* Radar pulse rings */}
              {holding && (
                <>
                  <div className="radar-ring absolute w-44 h-44 rounded-full border-2 border-[#FFB703]/75 pointer-events-none" />
                  <div
                    className="radar-ring absolute w-44 h-44 rounded-full border-2 border-emerald-400/65 pointer-events-none"
                    style={{ animationDelay: '0.55s' }}
                  />
                  {/* Orbital sparks */}
                  <div className="scanner-orbit absolute w-48 h-48 pointer-events-none">
                    <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#FFE082] shadow-[0_0_12px_#FFB703]" />
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 rounded-full bg-emerald-300 shadow-[0_0_10px_#34D399]" />
                  </div>
                </>
              )}

              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  beginHold();
                }}
                onPointerUp={endHold}
                onPointerLeave={endHold}
                onPointerCancel={endHold}
                onKeyDown={(e) => {
                  if ((e.key === ' ' || e.key === 'Enter') && !holding) {
                    e.preventDefault();
                    beginHold();
                  }
                }}
                onKeyUp={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') endHold();
                }}
                aria-label="انگشتت رو ۲ ثانیه نگه دار"
                className={`relative w-44 h-44 rounded-full flex items-center justify-center touch-none select-none overflow-hidden transition-transform duration-200 ${
                  holding ? 'scale-95' : 'hover:scale-[1.04]'
                }`}
                style={{
                  background: holding
                    ? `radial-gradient(circle, ${glowColor} 0%, rgba(12,32,48,0.88) 58%, rgba(6,11,25,0.96) 100%)`
                    : 'radial-gradient(circle, rgba(255,183,3,0.18) 0%, rgba(6,11,25,0.94) 72%)',
                  boxShadow: holding
                    ? `0 0 56px ${glowColor}, inset 0 0 36px rgba(52,211,153,0.32)`
                    : '0 0 30px rgba(255,183,3,0.28), inset 0 0 22px rgba(255,255,255,0.06)',
                }}
              >
                {/* Rotating conic radar sweep cone */}
                {holding && (
                  <div
                    className="scanner-orbit absolute inset-0 rounded-full pointer-events-none opacity-65"
                    style={{
                      background:
                        'conic-gradient(from 0deg, transparent 0deg, rgba(52,211,153,0.55) 55deg, transparent 115deg)',
                    }}
                  />
                )}

                <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 172 172">
                  <circle cx="86" cy="86" r="72" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="6" />
                  <circle
                    cx="86"
                    cy="86"
                    r="72"
                    fill="none"
                    stroke="url(#scanRingGrad)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={circumference * (1 - progress)}
                  />
                  <defs>
                    <linearGradient id="scanRingGrad" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#10B981" />
                      <stop offset="50%" stopColor="#38BDF8" />
                      <stop offset="100%" stopColor="#FFB703" />
                    </linearGradient>
                  </defs>
                </svg>

                <Fingerprint
                  className={`relative z-10 w-20 h-20 transition-all duration-200 pointer-events-none ${
                    holding ? 'text-white scale-105 drop-shadow-[0_0_20px_rgba(255,224,130,0.9)]' : 'text-[#FFB703]/92'
                  }`}
                  strokeWidth={1.35}
                />

                {holding && (
                  <div
                    className="scanner-laser absolute left-5 right-5 h-1.5 rounded-full pointer-events-none z-20"
                    style={{
                      background: 'linear-gradient(90deg, transparent, #34D399, #FFFFFF, #FFE082, transparent)',
                      boxShadow: '0 0 22px #34D399, 0 0 10px #FFE082',
                    }}
                  />
                )}
              </button>
            </div>

            {/* Live animated progress bar & witty telemetry text */}
            <div className="mt-4 w-full max-w-[260px]">
              <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden mb-2">
                <div
                  className="h-full bg-gradient-to-l from-[#FFB703] via-[#38BDF8] to-emerald-400 transition-[width] duration-75"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
              </div>
              <div className="min-h-[22px] text-xs md:text-sm font-bold tabular-nums">
                {holding ? (
                  <span className="text-emerald-300">
                    {getScanStageLabel(progress)} {percentText}٪
                  </span>
                ) : progress > 0 ? (
                  <span className="text-amber-300">تا آخرش نگه دار رفیق!</span>
                ) : (
                  <span className="text-slate-100">انگشتت رو ۲ ثانیه روی حسگر نگه دار</span>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-3 text-[11px] text-slate-400 hover:text-slate-200 transition-colors"
            >
              انصراف
            </button>
          </>
        )}
      </div>
    </div>
  );
}
