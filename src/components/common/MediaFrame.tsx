import { useState } from 'react';
import { Compass } from 'lucide-react';

interface MediaFrameProps {
  src: string | null | undefined;
  alt: string;
  aspectClassName?: string;
  className?: string;
  imgClassName?: string;
  fallbackLabel?: string;
}

export function MediaFrame({
  src,
  alt,
  aspectClassName = 'aspect-[4/3]',
  className = '',
  imgClassName = 'object-cover',
  fallbackLabel,
}: MediaFrameProps) {
  const [hasError, setHasError] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const showImage = Boolean(src) && !hasError;

  return (
    <div
      className={`relative overflow-hidden bg-[#F8FAFC] border border-[#142B45]/10 ${aspectClassName} ${className}`}
    >
      {showImage ? (
        <>
          {!loaded && (
            <div
              className="absolute inset-0 bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 animate-pulse"
              aria-hidden="true"
            />
          )}
          <img
            src={src ?? undefined}
            alt={alt}
            referrerPolicy="no-referrer"
            loading="lazy"
            onLoad={() => setLoaded(true)}
            onError={() => setHasError(true)}
            className={`h-full w-full transition-opacity duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            } ${imgClassName}`}
          />
        </>
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#F8FAFC] via-white to-[#F1F5F9] p-6 text-center">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-[#142B45]/15 bg-white text-[#142B45]">
            <Compass className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="max-w-[220px] text-xs font-medium text-[#667085] leading-relaxed">
            {fallbackLabel || alt || 'Durgalaxmi STEAM Club Archive'}
          </p>
        </div>
      )}
    </div>
  );
}
