import { useState } from 'react';
import { UserRound } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel = 'Narasumber Misterius',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#2B1D14] via-[#1C120D] to-[#120B08] text-[#D9A956] border border-[#D9A956]/25 ${className}`}
      >
        <UserRound className="w-12 h-12 opacity-80 mb-2" strokeWidth={1.5} />
        <span className="text-xs font-medium text-[#F5ECD8]/80 px-3 text-center">
          {fallbackLabel}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
