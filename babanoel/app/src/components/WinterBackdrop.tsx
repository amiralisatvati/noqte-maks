import { useMemo } from 'react';
import { ASSETS } from '../data/santaContent';

interface WinterBackdropProps {
  parallax: { x: number; y: number };
  vipUnlocked: boolean;
  beatPulse?: number;
  isBlizzard?: boolean;
}

export function WinterBackdrop({
  parallax,
  vipUnlocked,
  beatPulse = 0,
  isBlizzard = false,
}: WinterBackdropProps) {
  const stars = useMemo(() => {
    const arr: Array<{ x: number; y: number; r: number; dur: number; delay: number }> = [];
    let seed = 2027;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < 64; i++) {
      arr.push({
        x: rand() * 100,
        y: rand() * 62,
        r: 1.0 + rand() * 2.2,
        dur: 2.2 + rand() * 3.8,
        delay: rand() * 4.5,
      });
    }
    return arr;
  }, []);

  const bokehOrbs = useMemo(
    () => [
      { left: '8%', top: '62%', size: 120, color: 'rgba(255,183,3,0.12)' },
      { left: '82%', top: '56%', size: 150, color: 'rgba(56,189,248,0.14)' },
      { left: '22%', top: '24%', size: 180, color: 'rgba(16,185,129,0.11)' },
      { left: '72%', top: '22%', size: 160, color: 'rgba(167,139,250,0.12)' },
    ],
    []
  );

  const px = parallax.x;
  const py = parallax.y;
  const auroraBoost = 0.94 + Math.min(0.6, beatPulse * 0.48) + (isBlizzard ? 0.16 : 0);

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none select-none bg-[#040916]">
      {/* Richer cinema snow globe night landscape with slow breathing parallax */}
      <div
        className="absolute inset-[-4%] w-[108%] h-[108%]"
        style={{
          transform: `translate3d(${px * -16}px, ${py * -10}px, 0)`,
          transition: 'transform 0.28s ease-out',
        }}
      >
        <img
          src={ASSETS.backdrop}
          alt=""
          referrerPolicy="no-referrer"
          className="backdrop-breathe w-full h-full object-cover object-center opacity-82"
        />
      </div>

      {/* Measured contrast & mood scrim (clearer glowing horizon) */}
      <div
        className="absolute inset-0 transition-colors duration-1000"
        style={{
          background: vipUnlocked
            ? 'radial-gradient(ellipse 82% 66% at 50% 42%, rgba(30, 20, 6, 0.18) 0%, rgba(6, 11, 25, 0.62) 66%, rgba(4, 8, 17, 0.92) 100%)'
            : isBlizzard
              ? 'radial-gradient(ellipse 86% 70% at 50% 44%, rgba(12, 34, 58, 0.24) 0%, rgba(6, 13, 30, 0.68) 68%, rgba(4, 8, 17, 0.93) 100%)'
              : 'radial-gradient(ellipse 84% 68% at 50% 44%, rgba(10, 28, 44, 0.16) 0%, rgba(6, 11, 25, 0.62) 68%, rgba(4, 8, 17, 0.92) 100%)',
        }}
      />

      {/* Glowing Arctic Crescent Moon & Halo (upper-left sky) */}
      <div
        className="hidden sm:block absolute top-[8%] left-[7%] md:left-[11%]"
        style={{
          transform: `translate3d(${px * -8}px, ${py * -6}px, 0)`,
          transition: 'transform 0.35s ease-out',
        }}
      >
        <div
          className="santa-aura absolute -inset-10 rounded-full blur-2xl"
          style={{
            background: 'radial-gradient(circle, rgba(255,243,196,0.34) 0%, rgba(125,211,252,0.12) 48%, transparent 72%)',
          }}
        />
        <svg width="72" height="72" viewBox="0 0 72 72" aria-hidden="true" className="relative opacity-90 drop-shadow-[0_0_24px_rgba(255,243,196,0.85)]">
          <defs>
            <linearGradient id="skyMoonGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFDF2" />
              <stop offset="55%" stopColor="#FFE8A3" />
              <stop offset="100%" stopColor="#C4E3FF" />
            </linearGradient>
            <mask id="skyMoonMask">
              <circle cx="36" cy="36" r="24" fill="white" />
              <circle cx="46" cy="28" r="21" fill="black" />
            </mask>
          </defs>
          <circle cx="36" cy="36" r="24" fill="url(#skyMoonGrad)" mask="url(#skyMoonMask)" />
        </svg>
      </div>

      {/* Animated Northern Lights (Aurora Borealis) Veil — reacts gently to music beats */}
      <div
        className="absolute inset-x-[-20%] top-[-12%] h-[70%]"
        style={{
          opacity: Math.min(1, auroraBoost),
          transform: `translate3d(${px * -10}px, ${py * -6}px, 0)`,
          transition: 'transform 0.3s ease-out, opacity 0.22s ease-out',
        }}
      >
        <div
          className="aurora-wave-a absolute inset-0 blur-3xl mix-blend-screen"
          style={{
            background:
              'radial-gradient(ellipse 56% 36% at 24% 34%, rgba(16, 185, 129, 0.50), transparent 72%), radial-gradient(ellipse 48% 34% at 76% 26%, rgba(139, 92, 246, 0.44), transparent 74%)',
          }}
        />
        <div
          className="aurora-wave-b absolute inset-0 blur-3xl mix-blend-screen"
          style={{
            background:
              'radial-gradient(ellipse 62% 30% at 52% 38%, rgba(56, 189, 248, 0.36), transparent 70%), radial-gradient(ellipse 44% 38% at 18% 22%, rgba(236, 72, 153, 0.22), transparent 74%)',
          }}
        />
      </div>

      {/* Soft Ambient Golden/Cyan Bokeh Orbs */}
      <div className="absolute inset-0 overflow-hidden">
        {bokehOrbs.map((o, idx) => (
          <div
            key={idx}
            className="santa-aura absolute rounded-full blur-3xl"
            style={{
              left: o.left,
              top: o.top,
              width: o.size,
              height: o.size,
              background: o.color,
              animationDelay: `${idx * 1.1}s`,
            }}
          />
        ))}
      </div>

      {/* VIP Royal Golden Sky Glow */}
      {vipUnlocked && (
        <div
          className="santa-aura absolute inset-x-0 top-[2%] h-[55%] blur-3xl"
          style={{
            background:
              'radial-gradient(circle at 50% 34%, rgba(255, 183, 3, 0.38), rgba(255, 183, 3, 0.1) 46%, transparent 74%)',
          }}
        />
      )}

      {/* Twinkling Foreground Star Sparkles */}
      <div
        className="absolute inset-0"
        style={{
          transform: `translate3d(${px * -20}px, ${py * -12}px, 0)`,
          transition: 'transform 0.3s ease-out',
        }}
      >
        {stars.map((s, idx) => (
          <span
            key={idx}
            className="star-twinkle absolute rounded-full bg-white"
            style={
              {
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: `${s.r}px`,
                height: `${s.r}px`,
                boxShadow: s.r > 2 ? '0 0 10px rgba(255,232,163,0.9)' : 'none',
                '--tw-dur': `${s.dur}s`,
                '--tw-delay': `${s.delay}s`,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Animated Shooting Stars / Comets */}
      <div className="absolute inset-0 overflow-hidden">
        {[
          { top: '12%', left: '84%', dur: '7.2s', delay: '1.1s' },
          { top: '24%', left: '62%', dur: '9.8s', delay: '4.2s' },
          { top: '9%', left: '42%', dur: '12.2s', delay: '7.8s' },
          { top: '18%', left: '92%', dur: '11.4s', delay: '2.9s' },
        ].map((ss, idx) => (
          <div
            key={idx}
            className="shooting-star absolute w-36 h-[2px] rounded-full"
            style={
              {
                top: ss.top,
                left: ss.left,
                background:
                  'linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,224,130,0.85) 70%, #FFFFFF 100%)',
                boxShadow: '0 0 12px rgba(255, 224, 130, 0.85)',
                '--ss-dur': ss.dur,
                '--ss-delay': ss.delay,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Distant Layered Snowy Pine Diorama Horizon with Parallax */}
      <div
        className="absolute inset-x-[-4%] bottom-0 h-[26vh] min-h-[140px] max-h-[240px]"
        style={{
          transform: `translate3d(${px * -24}px, ${py * -4}px, 0)`,
          transition: 'transform 0.3s ease-out',
        }}
      >
        <svg viewBox="0 0 1440 240" preserveAspectRatio="none" className="w-full h-full opacity-90" aria-hidden="true">
          <defs>
            <linearGradient id="hillFar" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#132D46" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#071222" />
            </linearGradient>
            <linearGradient id="hillNear" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0C2229" />
              <stop offset="100%" stopColor="#040914" />
            </linearGradient>
          </defs>
          <path d="M0,120 Q210,60 460,112 T960,92 T1440,124 L1440,240 L0,240 Z" fill="url(#hillFar)" />
          <path d="M0,164 Q260,124 540,162 T1060,136 T1440,158 L1440,240 L0,240 Z" fill="url(#hillNear)" />
          {/* Delicate glowing rim along snowy foreground crest */}
          <path
            d="M0,164 Q260,124 540,162 T1060,136 T1440,158"
            fill="none"
            stroke="rgba(186,230,253,0.28)"
            strokeWidth="2.5"
          />
        </svg>
      </div>

      {/* Subtle glass snow-globe dome outer vignette & bottom grounding shadow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(5,9,20,0.34) 0%, transparent 24%, transparent 70%, rgba(4,8,16,0.88) 100%)',
          boxShadow: 'inset 0 0 150px rgba(0, 0, 0, 0.68), inset 0 0 2px rgba(255, 255, 255, 0.14)',
        }}
      />
    </div>
  );
}
