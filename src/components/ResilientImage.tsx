import { useState } from 'react';
import { Film } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  style?: React.CSSProperties;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  style,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#13151C] via-[#0B0C10] to-[#1A1610] text-[#9A9CA6] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Film className="h-8 w-8 text-[#E5A93B]/60 mb-3" strokeWidth={1.5} />
        <span className="text-xs font-medium tracking-wide text-[#D4D6DE] px-4 text-center">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={style}
      loading="lazy"
    />
  );
}
