import type { SofrehItemId } from '../data/yaldaData';
import { getSofrehSvgDataUri } from '../utils/sofrehArtSvg';

interface SofrehArtworkProps {
  id: SofrehItemId;
  className?: string;
  alt?: string;
}

export function SofrehArtwork({ id, className = 'w-14 h-12', alt = '' }: SofrehArtworkProps) {
  return (
    <img
      src={getSofrehSvgDataUri(id)}
      alt={alt}
      aria-hidden={alt === ''}
      draggable={false}
      className={`select-none pointer-events-none object-contain ${className}`}
    />
  );
}
