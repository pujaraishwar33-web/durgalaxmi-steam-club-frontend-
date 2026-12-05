import { MediaFrame } from '../common/MediaFrame';
import { formatEventDate } from '../../utils/formatters';

interface GalleryCardProps {
  src: string | null | undefined;
  title: string;
  date?: string | null;
  category?: string | null;
  onClick?: () => void;
  disabled?: boolean;
}

export function GalleryCard({
  src,
  title,
  date,
  category,
  onClick,
  disabled = false,
}: GalleryCardProps) {
  const formattedDate = date ? formatEventDate(date) : '';
  const captionText = formattedDate ? `${title}, ${formattedDate}` : title;

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={captionText}
      className="group relative block w-full overflow-hidden bg-[#0F172A] text-left cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] focus-visible:ring-offset-2"
    >
      <MediaFrame
        src={src}
        alt={title}
        aspectClassName="aspect-[16/10]"
        className="border-0 rounded-none"
        imgClassName="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
      />

      {/* Editorial White House-style hover scrim + centered serif caption */}
      <div
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-black/55 px-6 sm:px-10 text-center opacity-0 transition-opacity duration-300 ease-out group-hover:opacity-100 group-focus-visible:opacity-100"
        aria-hidden="true"
      >
        <p className="max-w-md font-[var(--font-serif)] text-lg sm:text-xl lg:text-[1.45rem] font-normal leading-snug text-white drop-shadow-xs">
          {captionText}
        </p>
        {category && (
          <span className="mt-2.5 text-[11px] font-medium uppercase tracking-[0.18em] text-white/80">
            {category}
          </span>
        )}
      </div>

      {/* Subtle mobile-only bottom legibility bar for touch screens without hover */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-4 pt-8 pb-3 md:hidden"
        aria-hidden="true"
      >
        <p className="font-[var(--font-serif)] text-sm text-white leading-snug line-clamp-2">
          {captionText}
        </p>
      </div>
    </button>
  );
}
