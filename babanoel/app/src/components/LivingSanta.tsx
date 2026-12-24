import { useEffect, useRef, useState } from 'react';
import { Crown, Sparkles, MessageCircleHeart } from 'lucide-react';
import { ASSETS, PERSONAS, type PersonaId } from '../data/santaContent';

interface LivingSantaProps {
  persona: PersonaId;
  message: string;
  hatClicks: number;
  vipUnlocked: boolean;
  onHatClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onSantaClick: (e: React.MouseEvent<HTMLButtonElement>) => void;
  onOpenChat: () => void;
}

export function LivingSanta({
  persona,
  message,
  hatClicks,
  vipUnlocked,
  onHatClick,
  onSantaClick,
  onOpenChat,
}: LivingSantaProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [lookTilt, setLookTilt] = useState({ rot: 0, rx: 0, ry: 0, x: 0, y: 0 });
  const [hatBounce, setHatBounce] = useState(0);
  const [bodyHop, setBodyHop] = useState(0);

  const pConfig = PERSONAS[persona];

  // Smooth 3D head/body tilt & parallax tracking cursor
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.55;
      const dx = (e.clientX - cx) / window.innerWidth;
      const dy = (e.clientY - cy) / window.innerHeight;
      setLookTilt({
        rot: Math.max(-6, Math.min(6, dx * 10)),
        rx: Math.max(-8, Math.min(8, -dy * 14)),
        ry: Math.max(-10, Math.min(10, dx * 18)),
        x: Math.max(-9, Math.min(9, dx * 16)),
        y: Math.max(-5, Math.min(5, dy * 10)),
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const handleHatTrigger = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setHatBounce((n) => n + 1);
    onHatClick(e);
  };

  const handleBodyTrigger = (e: React.MouseEvent<HTMLButtonElement>) => {
    setBodyHop((n) => n + 1);
    onSantaClick(e);
  };

  const activeSantaImg = ASSETS.santaStates[persona];

  return (
    <div className="relative flex flex-col items-center w-full max-w-xl mx-auto">
      {/* Frosted Speech Bubble */}
      <div
        key={`${persona}-${message.slice(0, 26)}`}
        className="speech-in relative z-30 mb-1 md:mb-1.5 px-4 py-2.5 md:px-6 md:py-3.5 rounded-2xl max-w-[350px] md:max-w-[500px] text-center"
        style={{
          background: 'linear-gradient(155deg, rgba(14, 24, 42, 0.9), rgba(8, 17, 24, 0.92))',
          border: vipUnlocked ? '1px solid rgba(255, 183, 3, 0.85)' : '1px solid rgba(255, 183, 3, 0.38)',
          boxShadow: vipUnlocked
            ? '0 18px 46px rgba(0,0,0,0.58), 0 0 34px rgba(255,183,3,0.2)'
            : '0 16px 42px rgba(0,0,0,0.52)',
        }}
      >
        <div className="flex items-center justify-center gap-2 text-[11px] font-semibold text-[#FFD166] mb-1">
          <span>{pConfig.title}</span>
          <span aria-hidden="true" className="text-white/30">·</span>
          <span className="text-slate-300 font-normal">{pConfig.badgeText}</span>
          {vipUnlocked && (
            <>
              <span aria-hidden="true" className="text-white/30">·</span>
              <span className="inline-flex items-center gap-1 text-[#FFB703] font-bold">
                <Crown className="w-3 h-3" />
                VIP طلایی
              </span>
            </>
          )}
        </div>

        <p className="text-sm md:text-[15px] leading-relaxed text-slate-50 font-medium">
          {message}
        </p>

        <div className="mt-2 pt-1.5 border-t border-white/10 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={onOpenChat}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300 hover:text-emerald-200 transition-colors"
          >
            <MessageCircleHeart className="w-3.5 h-3.5" />
            <span>گفتگو با {pConfig.title}</span>
          </button>
          <span aria-hidden="true" className="text-white/20 text-[10px]">·</span>
          <span className="text-[10px] text-amber-100/65">روی بابانوئل کلیک کن!</span>
        </div>

        <div
          className="absolute left-1/2 -bottom-[7px] -translate-x-1/2 w-3.5 h-3.5 rotate-45"
          style={{
            background: 'rgba(10, 19, 30, 0.94)',
            borderRight: vipUnlocked ? '1px solid rgba(255, 183, 3, 0.78)' : '1px solid rgba(255, 183, 3, 0.34)',
            borderBottom: vipUnlocked ? '1px solid rgba(255, 183, 3, 0.78)' : '1px solid rgba(255, 183, 3, 0.34)',
          }}
        />
      </div>

      {/* Crisp Full-Clarity 3D Santa Stage */}
      <div
        ref={containerRef}
        className="relative flex justify-center items-center -mb-3 sm:-mb-6 md:-mb-8 z-20"
        style={{ perspective: '900px' }}
      >
        {/* Warm Breathing Rim Aura matched to persona */}
        <div
          className="santa-aura absolute top-4 w-56 h-56 md:w-72 md:h-72 rounded-full blur-3xl pointer-events-none"
          style={{
            background: vipUnlocked
              ? 'radial-gradient(circle, rgba(255,183,3,0.62) 0%, rgba(217,4,41,0.22) 55%, transparent 75%)'
              : persona === 'iranian'
                ? 'radial-gradient(circle, rgba(217,4,41,0.38) 0%, rgba(255,183,3,0.28) 55%, transparent 75%)'
                : persona === 'grumpy'
                  ? 'radial-gradient(circle, rgba(148,163,184,0.32) 0%, rgba(56,189,248,0.22) 55%, transparent 75%)'
                  : 'radial-gradient(circle, rgba(255,214,130,0.48) 0%, rgba(16,185,129,0.16) 55%, transparent 75%)',
          }}
        />

        <div
          className="santa-breath relative will-change-transform"
          style={{
            transform: `translate3d(${lookTilt.x}px, ${lookTilt.y}px, 0) rotateX(${lookTilt.rx}deg) rotateY(${lookTilt.ry}deg) rotate(${lookTilt.rot}deg)`,
            transition: 'transform 0.25s ease-out',
          }}
        >
          {/* Golden VIP Crown hovering when Easter egg unlocked */}
          {vipUnlocked && (
            <div
              className="absolute -top-3 left-1/2 -translate-x-1/2 z-30 flex items-center justify-center pointer-events-none drop-shadow-[0_0_20px_rgba(255,183,3,0.95)]"
              style={{ animation: 'hatPopVip 0.9s cubic-bezier(0.22,1,0.36,1) forwards' }}
            >
              <Crown className="w-10 h-10 md:w-14 md:h-14 text-[#FFD166] fill-[#FFB703]" strokeWidth={1.6} />
            </div>
          )}

          {/* Clickable Full Santa Body Button — triggers joyful hop + funny persona sentence */}
          <button
            key={`body-${bodyHop}`}
            type="button"
            onClick={handleBodyTrigger}
            aria-label={`روی ${pConfig.title} کلیک کن تا حرف بزنه`}
            title={`روی ${pConfig.title} کلیک کن تا یه جمله بامزه بگه!`}
            className={`relative block bg-transparent border-0 p-0 cursor-pointer focus-visible:outline-none ${
              bodyHop > 0 ? 'santa-happy-hop' : ''
            }`}
          >
            {/* 100% solid sharp Santa & hands — mask touches ONLY the bottom 6% wooden rim */}
            <img
              key={persona}
              src={activeSantaImg}
              alt={pConfig.title}
              referrerPolicy="no-referrer"
              draggable={false}
              className="speech-in w-[196px] h-[196px] sm:w-[228px] sm:h-[228px] md:w-[264px] md:h-[264px] object-contain select-none pointer-events-none"
              style={{
                WebkitMaskImage:
                  'linear-gradient(to bottom, #000 0%, #000 94%, transparent 100%)',
                maskImage:
                  'linear-gradient(to bottom, #000 0%, #000 94%, transparent 100%)',
                filter: vipUnlocked
                  ? 'drop-shadow(0 0 22px rgba(255,183,3,0.45))'
                  : 'drop-shadow(0 8px 18px rgba(0,0,0,0.45))',
              }}
            />
          </button>

          {/* Live animated tea steam curling above Iranian Santa's estekan */}
          {persona === 'iranian' && (
            <div className="pointer-events-none absolute top-[28%] right-[16%] flex gap-1.5" aria-hidden="true">
              <span className="tea-steam w-1.5 h-6 rounded-full bg-white/60 blur-[2px]" />
              <span className="tea-steam w-1 h-5 rounded-full bg-white/45 blur-[2px]" style={{ animationDelay: '0.8s' }} />
            </div>
          )}

          {/* Live animated coffee steam curling above Grumpy Santa's mug */}
          {persona === 'grumpy' && (
            <div className="pointer-events-none absolute top-[48%] right-[29%] flex gap-1.5" aria-hidden="true">
              <span className="tea-steam w-1.5 h-6 rounded-full bg-slate-200/55 blur-[2px]" />
              <span className="tea-steam w-1 h-5 rounded-full bg-slate-200/40 blur-[2px]" style={{ animationDelay: '0.9s' }} />
            </div>
          )}

          {/* Interactive Clickable Hat Easter Egg Hotspot (3 clicks unlocks VIP Gold!) */}
          <button
            key={`hat-${hatBounce}`}
            type="button"
            onClick={handleHatTrigger}
            aria-label="کلاه بابانوئل — سه‌بار کلیک کنید"
            title="سه بار روی کلاه بابانوئل کلیک کن!"
            className={`group absolute top-[6%] left-[24%] w-[52%] h-[32%] rounded-t-full cursor-pointer z-30 bg-transparent focus-visible:outline-[#FFB703] ${
              hatBounce > 0 && !vipUnlocked ? 'hat-wiggle' : ''
            }`}
          >
            {!vipUnlocked && (
              <span className="absolute top-[28%] left-[52%] flex items-center justify-center pointer-events-none">
                <Sparkles className="w-4 h-4 text-[#FFE082] star-twinkle drop-shadow-[0_0_8px_#FFB703]" />
              </span>
            )}
          </button>

          {hatClicks > 0 && !vipUnlocked && (
            <div className="absolute top-2 -left-1 z-30 rounded-full bg-[#FFB703] px-2.5 py-0.5 text-[10px] font-black text-[#1A1203] shadow-lg pointer-events-none">
              {hatClicks === 1 ? '۲ کلیک دیگه!' : '۱ کلیک دیگه!'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
