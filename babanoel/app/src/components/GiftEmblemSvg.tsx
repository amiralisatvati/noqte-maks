import type { EmblemId } from '../data/santaContent';

interface GiftEmblemSvgProps {
  emblem: EmblemId;
  accent: string;
  size?: number;
}

export function GiftEmblemSvg({ emblem, accent, size = 86 }: GiftEmblemSvgProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      aria-hidden="true"
      className="drop-shadow-[0_6px_18px_rgba(255,183,3,0.3)]"
    >
      <defs>
        <linearGradient id={`embGold-${emblem}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF5CC" />
          <stop offset="50%" stopColor={accent} />
          <stop offset="100%" stopColor="#B45309" />
        </linearGradient>
        <radialGradient id={`embHalo-${emblem}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor={accent} stopOpacity="0.34" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx="50" cy="50" r="46" fill={`url(#embHalo-${emblem})`} />
      <circle cx="50" cy="50" r="38" stroke={accent} strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="3 4" />
      <circle cx="50" cy="50" r="32" stroke={`url(#embGold-${emblem})`} strokeWidth="1.4" />

      {emblem === 'crown' && (
        <g transform="translate(22, 26)">
          <path d="M 4 36 L 8 12 L 20 24 L 28 4 L 36 24 L 48 12 L 52 36 Z" fill={`url(#embGold-${emblem})`} stroke="#FFF8DC" strokeWidth="1.2" />
          <rect x="4" y="38" width="48" height="6" rx="2.5" fill={accent} />
          <circle cx="28" cy="23" r="3.6" fill="#D90429" />
        </g>
      )}

      {emblem === 'star' && (
        <path
          d="M 50 18 L 57 42 L 81 50 L 57 58 L 50 82 L 43 58 L 19 50 L 43 42 Z"
          fill={`url(#embGold-${emblem})`}
          stroke="#FFF8E1"
          strokeWidth="1.4"
        />
      )}

      {emblem === 'cocoa' && (
        <g transform="translate(26, 26)">
          <path d="M 8 22 H 38 V 38 C 38 45, 32 48, 23 48 C 14 48, 8 45, 8 38 Z" fill={`url(#embGold-${emblem})`} />
          <path d="M 38 26 C 46 26, 46 39, 38 39" stroke={accent} strokeWidth="3.5" fill="none" />
          <path d="M 16 14 Q 14 7 18 2 M 25 12 Q 23 5 27 0 M 33 15 Q 31 8 35 4" stroke="#FFF4D1" strokeWidth="2.2" strokeLinecap="round" fill="none" />
        </g>
      )}

      {emblem === 'pomegranate' && (
        <g transform="translate(28, 24)">
          <path d="M 16 10 L 18 3 L 22 9 L 26 3 L 28 10 Z" fill="#FFB703" />
          <circle cx="22" cy="30" r="19" fill="#D90429" stroke="#FFD166" strokeWidth="1.6" />
          <circle cx="15" cy="24" r="3" fill="#FF8FA3" opacity="0.85" />
          <circle cx="24" cy="22" r="2.2" fill="#FFCCD5" opacity="0.7" />
          <circle cx="27" cy="32" r="2.6" fill="#A4161A" opacity="0.8" />
        </g>
      )}

      {emblem === 'compass' && (
        <g transform="translate(22, 22)">
          <circle cx="28" cy="28" r="21" stroke={`url(#embGold-${emblem})`} strokeWidth="2.2" />
          <polygon points="28,10 34,28 28,24 22,28" fill="#FFB703" />
          <polygon points="28,46 34,28 28,32 22,28" fill="#E2E8F0" />
          <circle cx="28" cy="28" r="3.4" fill="#FFF8E1" />
        </g>
      )}

      {emblem === 'ticket' && (
        <g transform="translate(20, 32)">
          <path
            d="M 4 6 H 56 V 13 A 5 5 0 0 0 56 23 V 30 H 4 V 23 A 5 5 0 0 0 4 13 Z"
            fill={`url(#embGold-${emblem})`}
            stroke="#FFF8E1"
            strokeWidth="1.2"
          />
          <line x1="18" y1="9" x2="18" y2="27" stroke="#78350F" strokeDasharray="3 2.5" strokeWidth="1.5" />
          <path d="M 38 12 L 40 17 L 45 17 L 41 20 L 42.5 25 L 38 22 L 33.5 25 L 35 20 L 31 17 L 36 17 Z" fill="#1A1203" />
        </g>
      )}

      {emblem === 'lantern' && (
        <g transform="translate(30, 20)">
          <path d="M 14 10 C 14 4, 26 4, 26 10" stroke={accent} strokeWidth="2.4" fill="none" />
          <rect x="9" y="10" width="22" height="5" rx="2" fill={accent} />
          <path d="M 11 15 L 8 42 H 32 L 29 15 Z" fill="rgba(255,220,120,0.3)" stroke={`url(#embGold-${emblem})`} strokeWidth="2" />
          <ellipse cx="20" cy="30" rx="5" ry="7" fill="#FFE082" />
          <rect x="6" y="42" width="28" height="5" rx="2" fill={accent} />
        </g>
      )}

      {emblem === 'hourglass' && (
        <g transform="translate(28, 22)">
          <rect x="6" y="4" width="32" height="5" rx="2" fill={accent} />
          <rect x="6" y="47" width="32" height="5" rx="2" fill={accent} />
          <path d="M 10 9 C 10 22, 20 24, 22 28 C 20 32, 10 34, 10 47 H 34 C 34 34, 24 32, 22 28 C 24 24, 34 22, 34 9 Z" stroke={`url(#embGold-${emblem})`} strokeWidth="2" fill="rgba(255,214,102,0.16)" />
          <path d="M 15 16 H 29 L 22 25 Z" fill="#FFB703" />
          <path d="M 14 45 L 22 36 L 30 45 Z" fill="#FFE082" />
        </g>
      )}
    </svg>
  );
}
