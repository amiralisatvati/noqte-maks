import { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { ASSETS } from '../data/santaContent';

interface SantaIntroOverlayProps {
  onComplete: () => void;
}

export function SantaIntroOverlay({ onComplete }: SantaIntroOverlayProps) {
  const [stage, setStage] = useState<'flight' | 'santa' | 'exit'>('flight');
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    const t1 = window.setTimeout(() => setStage('santa'), 1350);
    const t2 = window.setTimeout(() => setStage('exit'), 3450);
    const t3 = window.setTimeout(() => onCompleteRef.current(), 4150);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
    };
  }, []);

  return (
    <div
      role="dialog"
      aria-label="انیمیشن ورود بابانوئل"
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center overflow-hidden transition-all duration-700 ease-out ${
        stage === 'exit' ? 'opacity-0 scale-110 pointer-events-none' : 'opacity-100 scale-100'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 85% 75% at 50% 42%, #0E243B 0%, #060D1D 58%, #02050B 100%)',
      }}
    >
      {/* Aurora glow ribbons */}
      <div
        className="aurora-wave-a absolute inset-x-[-20%] top-[-15%] h-[65%] blur-3xl mix-blend-screen opacity-75 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 50% 35% at 30% 40%, rgba(16,185,129,0.52), transparent 72%), radial-gradient(ellipse 46% 35% at 72% 30%, rgba(124,58,237,0.44), transparent 72%)',
        }}
      />

      {/* Twinkling starfield */}
      <div className="absolute inset-0 pointer-events-none">
        {Array.from({ length: 28 }).map((_, i) => (
          <span
            key={i}
            className="star-twinkle absolute rounded-full bg-white"
            style={
              {
                left: `${(i * 37) % 98}%`,
                top: `${(i * 23) % 88}%`,
                width: `${1.5 + (i % 3)}px`,
                height: `${1.5 + (i % 3)}px`,
                boxShadow: i % 4 === 0 ? '0 0 10px rgba(255,224,130,0.9)' : 'none',
                '--tw-dur': `${1.8 + (i % 4) * 0.6}s`,
                '--tw-delay': `${(i % 5) * 0.25}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Golden Flying Sleigh Silhouette & Stardust Comet */}
      <div className="intro-sleigh absolute top-[22%] left-0 pointer-events-none flex items-center">
        <div
          className="h-[3px] w-44 md:w-64 rounded-full -mr-4"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(255,183,3,0.45) 55%, rgba(255,244,209,0.95) 100%)',
            boxShadow: '0 0 18px rgba(255,183,3,0.85)',
          }}
        />
        <svg
          width="160"
          height="64"
          viewBox="0 0 160 64"
          className="drop-shadow-[0_0_20px_rgba(255,214,102,0.95)]"
          aria-hidden="true"
        >
          {/* Sleigh */}
          <path
            d="M12 44 C12 52 20 56 34 56 L58 56 C62 56 64 52 60 50 L24 50 C18 50 18 46 22 44 Z"
            fill="#FFE082"
          />
          <path
            d="M16 42 L20 26 L44 30 L52 44 Z"
            fill="#FFB703"
          />
          {/* Santa waving in sleigh */}
          <circle cx="30" cy="22" r="6" fill="#FFF3D1" />
          <path d="M23 19 L30 9 L37 19 Z" fill="#D90429" />
          <circle cx="31" cy="9" r="2.2" fill="#FFFFFF" />
          {/* Reins */}
          <path d="M48 34 Q74 40 98 32" stroke="#FFE082" strokeWidth="1.5" fill="none" />
          <path d="M48 34 Q88 38 128 28" stroke="#FFE082" strokeWidth="1.2" fill="none" strokeDasharray="3 2" />
          {/* Reindeer 1 */}
          <g transform="translate(92,22)">
            <ellipse cx="12" cy="14" rx="10" ry="5" fill="#FFD166" />
            <circle cx="22" cy="8" r="3.5" fill="#FFD166" />
            <path d="M22 5 L20 0 M23 5 L26 0" stroke="#FFE8A3" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M6 18 L3 26 M10 18 L12 26 M17 18 L20 25" stroke="#FFB703" strokeWidth="2" strokeLinecap="round" />
          </g>
          {/* Lead Rudolph with glowing nose */}
          <g transform="translate(124,18)">
            <ellipse cx="12" cy="14" rx="10" ry="5" fill="#FFE082" />
            <circle cx="22" cy="8" r="3.5" fill="#FFE082" />
            <circle cx="26" cy="8" r="2.4" fill="#FF2A55" />
            <path d="M22 5 L19 0 M23 5 L27 0" stroke="#FFF4D1" strokeWidth="1.4" strokeLinecap="round" />
            <path d="M6 18 L3 26 M10 18 L12 26 M17 18 L20 25" stroke="#FFB703" strokeWidth="2" strokeLinecap="round" />
          </g>
        </svg>
      </div>

      {/* Center Medallion Reveal with Our 3D Santa */}
      <div
        className={`relative flex flex-col items-center text-center px-6 transition-all duration-700 ${
          stage === 'flight' ? 'opacity-0 translate-y-12 scale-75' : 'opacity-100 translate-y-0 scale-100'
        }`}
      >
        <div className="relative flex items-center justify-center mb-4">
          <div className="radar-ring absolute w-56 h-56 md:w-72 md:h-72 rounded-full border-2 border-[#FFB703]/60" />
          <div
            className="radar-ring absolute w-56 h-56 md:w-72 md:h-72 rounded-full border-2 border-emerald-400/50"
            style={{ animationDelay: '0.6s' }}
          />
          <div
            className="absolute w-48 h-48 md:w-64 md:h-64 rounded-full blur-2xl"
            style={{
              background:
                'radial-gradient(circle, rgba(255,183,3,0.52) 0%, rgba(16,185,129,0.22) 55%, transparent 75%)',
            }}
          />
          <img
            src={ASSETS.santaStates.kind}
            alt="بابانوئل"
            draggable={false}
            className="intro-santa-pop relative z-10 w-44 h-44 md:w-56 md:h-56 object-contain select-none"
            style={{
              WebkitMaskImage:
                'linear-gradient(to bottom, #000 0%, #000 84%, rgba(0,0,0,0.45) 93%, transparent 100%)',
              maskImage:
                'linear-gradient(to bottom, #000 0%, #000 84%, rgba(0,0,0,0.45) 93%, transparent 100%)',
              filter: 'drop-shadow(0 8px 22px rgba(255,183,3,0.4))',
            }}
          />
        </div>

        <div className="inline-flex items-center gap-1.5 text-xs md:text-sm font-bold text-[#FFD166] mb-1.5">
          <Sparkles className="w-4 h-4" />
          <span>هوهوهو! پیام ویژه از قطب شمال</span>
        </div>

        <h2 className="text-3xl md:text-5xl font-black gold-emboss tracking-tight mb-2">
          جعبه جادویی بابانوئل
        </h2>

        <p className="text-xs md:text-sm text-sky-100/85 max-w-sm">
          گوی برفی سه‌بعدی برات روشن شد — آماده باز کردن هدیه سال ۲۰۲۷ هستی؟
        </p>
      </div>

      {/* Subtle Skip Button */}
      <button
        type="button"
        onClick={onComplete}
        className="absolute bottom-7 px-5 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-[#FFB703]/45 text-xs font-bold text-[#FFE082] transition"
      >
        ورود مستقیم به گوی برفی
      </button>
    </div>
  );
}
