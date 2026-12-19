import type { SofrehItemId } from '../data/yaldaData';

interface SofrehArtworkProps {
  id: SofrehItemId;
  className?: string;
}

export function SofrehArtwork({ id, className = 'w-14 h-12' }: SofrehArtworkProps) {
  switch (id) {
    case 'watermelon':
      return (
        <svg viewBox="0 0 100 76" className={className} aria-hidden="true">
          <path d="M8 53 Q50 -10 92 53 Q50 75 8 53Z" fill="#24573E" stroke="#153726" strokeWidth="2" />
          <path d="M14 52 Q50 -2 86 52 Q50 67 14 52Z" fill="#A5BE73" />
          <path d="M20 50 Q50 8 80 50 Q50 61 20 50Z" fill="#D43E52" />
          <g fill="#2E0F18">
            <ellipse cx="38" cy="36" rx="2.6" ry="5" />
            <ellipse cx="51" cy="27" rx="2.6" ry="5" />
            <ellipse cx="64" cy="36" rx="2.6" ry="5" />
            <ellipse cx="47" cy="46" rx="2.2" ry="4" />
          </g>
          <path d="M22 51 Q50 64 78 51" fill="none" stroke="#EC8C94" strokeWidth="1.5" opacity="0.6" />
        </svg>
      );
    case 'pomegranate':
      return (
        <svg viewBox="0 0 80 82" className={className} aria-hidden="true">
          <path d="M31 19 24 6 39 15 43 2 48 15 62 7 53 24" fill="#6F8C4E" stroke="#465E34" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M24 21Q10 26 10 46Q10 73 39 77Q68 73 70 46Q70 27 53 21Q40 27 24 21Z" fill="#9E1D3D" stroke="#DE7A8B" strokeWidth="2" />
          <path d="M18 45Q23 28 39 30Q55 28 63 45Q60 66 40 70Q20 67 18 45Z" fill="#C9314D" />
          <g fill="#F6CA83" opacity="0.9">
            <path d="M28 39l4 7-4 4-4-4Z" />
            <path d="M43 34l4 7-4 4-4-4Z" />
            <path d="M55 46l4 7-4 4-4-4Z" />
            <path d="M36 55l4 7-4 4-4-4Z" />
          </g>
        </svg>
      );
    case 'nuts':
      return (
        <svg viewBox="0 0 100 76" className={className} aria-hidden="true">
          <ellipse cx="50" cy="57" rx="38" ry="12" fill="#7D4C2F" />
          <path d="M12 45Q50 64 88 45L81 58Q50 76 19 58Z" fill="#C99255" stroke="#EED09D" strokeWidth="1.8" />
          <g stroke="#5F341A" strokeWidth="1.4">
            <ellipse cx="29" cy="36" rx="8.5" ry="12" fill="#BA854B" transform="rotate(-24 29 36)" />
            <ellipse cx="48" cy="30" rx="9.5" ry="13" fill="#8C5937" transform="rotate(18 48 30)" />
            <ellipse cx="67" cy="36" rx="8.5" ry="12" fill="#DFB26E" transform="rotate(-18 67 36)" />
            <circle cx="39" cy="46" r="6.5" fill="#EBD09B" />
            <circle cx="59" cy="47" r="6.5" fill="#EDD4A3" />
          </g>
        </svg>
      );
    case 'candle':
      return (
        <svg viewBox="0 0 60 82" className={className} aria-hidden="true">
          <ellipse cx="30" cy="76" rx="17" ry="4" fill="#8B6A44" />
          <path d="M30 4C43 21 39 29 30 33C19 30 19 19 30 4Z" fill="#F0A54B" />
          <path d="M30 14Q37 25 30 29Q25 25 30 14Z" fill="#FFF3C8" />
          <path d="M30 31V39" stroke="#3F2432" strokeWidth="2.4" />
          <rect x="18" y="38" width="24" height="37" rx="4" fill="#E6C68E" stroke="#FFF0CA" strokeWidth="1.4" />
          <path d="M18 46Q30 51 42 46M18 59Q30 64 42 59" fill="none" stroke="#BA9058" strokeWidth="1.8" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 100 76" className={className} aria-hidden="true">
          <path d="M8 15Q30 6 49 20V65Q29 52 8 60Z" fill="#7D2437" stroke="#D6AE68" strokeWidth="2.4" />
          <path d="M92 15Q70 6 51 20V65Q71 52 92 60Z" fill="#5F1C2C" stroke="#D6AE68" strokeWidth="2.4" />
          <path d="M50 20V66" stroke="#F4DFBA" strokeWidth="2.5" />
          <path d="M17 26Q31 21 42 30M17 37Q31 32 42 41M58 30Q72 21 84 26M58 41Q72 32 84 37" fill="none" stroke="#F4DFBA" strokeWidth="1.8" opacity="0.85" />
        </svg>
      );
    case 'sweets':
      return (
        <svg viewBox="0 0 100 76" className={className} aria-hidden="true">
          <ellipse cx="50" cy="58" rx="40" ry="11" fill="#A68C64" />
          <ellipse cx="50" cy="52" rx="37" ry="9" fill="#ECE2D0" stroke="#A68C64" strokeWidth="1.8" />
          <g stroke="#7A5236" strokeWidth="1.2">
            <rect x="23" y="29" width="18" height="21" rx="4" fill="#E3C189" />
            <rect x="43" y="22" width="19" height="26" rx="4" fill="#C97E6B" />
            <rect x="64" y="31" width="16" height="19" rx="4" fill="#E7D4A9" />
          </g>
          <circle cx="52" cy="30" r="2.2" fill="#F9E5B4" />
        </svg>
      );
    case 'persimmon':
      return (
        <svg viewBox="0 0 100 76" className={className} aria-hidden="true">
          <ellipse cx="42" cy="46" rx="22" ry="18" fill="#D96B27" stroke="#F0A565" strokeWidth="1.5" />
          <path d="M32 29Q42 22 52 29Q44 33 42 35Q38 32 32 29Z" fill="#517543" />
          <circle cx="67" cy="50" r="15" fill="#E08B2B" stroke="#F7C278" strokeWidth="1.4" />
          <path d="M62 36L67 32L71 36" stroke="#517543" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'apple':
      return (
        <svg viewBox="0 0 80 82" className={className} aria-hidden="true">
          <path d="M40 20C38 11 45 7 51 8" stroke="#6E4E34" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M41 19C49 11 58 12 60 19C53 23 46 23 41 19Z" fill="#5E854C" />
          <path d="M40 23C25 18 12 31 15 51C18 68 30 76 40 72C50 76 62 68 65 51C68 31 55 18 40 23Z" fill="#B52B3C" stroke="#E57B88" strokeWidth="1.8" />
          <path d="M26 36C24 44 26 52 31 58" stroke="#F59AA4" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
        </svg>
      );
    case 'tea':
      return (
        <svg viewBox="0 0 80 82" className={className} aria-hidden="true">
          <ellipse cx="40" cy="68" rx="28" ry="6.5" fill="#A6824C" stroke="#EED4A2" strokeWidth="1.4" />
          <path d="M26 28H54L50 65Q40 69 30 65Z" fill="#C94B2D" fillOpacity="0.88" stroke="#EAE4DA" strokeWidth="1.8" />
          <path d="M26 28H54L53 36H27Z" fill="#F2E9DB" fillOpacity="0.28" />
          <path d="M35 19Q32 13 36 8M45 19Q48 13 44 8" stroke="#E8DCC4" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity="0.55" />
        </svg>
      );
    case 'beet':
      return (
        <svg viewBox="0 0 100 76" className={className} aria-hidden="true">
          <ellipse cx="38" cy="48" rx="20" ry="18" fill="#8C2246" stroke="#D16A8A" strokeWidth="1.6" />
          <path d="M38 30C35 18 28 14 23 18M38 30C42 17 48 14 52 18" stroke="#5E854C" strokeWidth="3" strokeLinecap="round" fill="none" />
          <ellipse cx="67" cy="52" rx="18" ry="13" fill="#C7742B" stroke="#EBB06E" strokeWidth="1.4" />
          <path d="M67 39V31" stroke="#5C4426" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'dates':
      return (
        <svg viewBox="0 0 100 76" className={className} aria-hidden="true">
          <ellipse cx="50" cy="57" rx="35" ry="10" fill="#8F714A" />
          <ellipse cx="36" cy="44" rx="15" ry="9" transform="rotate(-14 36 44)" fill="#5E301B" stroke="#9C5B3A" strokeWidth="1.4" />
          <ellipse cx="56" cy="39" rx="14" ry="9" transform="rotate(18 56 39)" fill="#4D2514" stroke="#8F5134" strokeWidth="1.4" />
          <circle cx="67" cy="50" r="10" fill="#C49A64" stroke="#E5C594" strokeWidth="1.4" />
        </svg>
      );
    case 'mirror':
      return (
        <svg viewBox="0 0 80 86" className={className} aria-hidden="true">
          <ellipse cx="40" cy="76" rx="18" ry="5" fill="#9A7942" />
          <rect x="36" y="64" width="8" height="12" fill="#B69153" />
          <ellipse cx="40" cy="38" rx="24" ry="30" fill="#D6AE68" stroke="#F6E1B1" strokeWidth="2" />
          <ellipse cx="40" cy="38" rx="19" ry="24" fill="#2A3E57" stroke="#F2D79B" strokeWidth="1.2" />
          <path d="M29 28L47 16M27 38L52 22" stroke="#D9E8F7" strokeWidth="2" strokeLinecap="round" opacity="0.45" />
        </svg>
      );
  }
}
