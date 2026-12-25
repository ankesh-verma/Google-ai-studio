import { useState } from 'react';
import { Package } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  accentHex?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle = 'Picklebox',
  accentHex = '#1F3A2C',
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#F0EEE9]"
        style={{
          backgroundImage: `linear-gradient(145deg, #F0EEE9 0%, ${accentHex}18 100%)`,
        }}
        role="img"
        aria-label={alt}
      >
        <Package className="w-6 h-6 text-[#5C5852] mb-2" strokeWidth={1.5} />
        <span className="font-display text-sm text-[#1A1918]">{fallbackTitle}</span>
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
    />
  );
}
