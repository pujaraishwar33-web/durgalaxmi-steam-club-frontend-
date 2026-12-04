import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect } from 'react';
import { formatShortDate } from '../../utils/formatters';

export interface LightboxSlide {
  id: number | string;
  src: string;
  title: string;
  description?: string;
  category?: string;
  date?: string;
}

interface LightboxModalProps {
  slides: LightboxSlide[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

export function LightboxModal({
  slides,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && slides.length > 1) {
        onChangeIndex((activeIndex + 1) % slides.length);
      } else if (e.key === 'ArrowLeft' && slides.length > 1) {
        onChangeIndex((activeIndex - 1 + slides.length) % slides.length);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [activeIndex, slides.length, onClose, onChangeIndex]);

  if (activeIndex === null || !slides[activeIndex]) return null;

  const current = slides[activeIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#142B45]/90 p-4 sm:p-6 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#142B45]/10 px-5 py-3.5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#667085] tabular-nums">
              {current.category && (
                <span className="font-semibold text-[#2563EB]">{current.category}</span>
              )}
              {current.category && current.date && <span aria-hidden="true">·</span>}
              {current.date && <span>{formatShortDate(current.date)}</span>}
              {slides.length > 1 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeIndex + 1} of {slides.length}
                  </span>
                </>
              )}
            </div>
            <h3 className="truncate text-base font-bold text-[#142B45] mt-0.5">
              {current.title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="ml-4 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#142B45]/10 text-[#142B45] hover:bg-slate-50 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative flex flex-1 items-center justify-center bg-[#F8FAFC] p-4 sm:p-6 overflow-hidden">
          <img
            src={current.src}
            alt={current.title}
            referrerPolicy="no-referrer"
            className="max-h-[65vh] w-auto max-w-full rounded-lg object-contain"
          />

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  onChangeIndex((activeIndex - 1 + slides.length) % slides.length)
                }
                aria-label="Previous photograph"
                className="absolute left-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-[#142B45]/15 bg-white/95 text-[#142B45] shadow-sm hover:bg-white cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => onChangeIndex((activeIndex + 1) % slides.length)}
                aria-label="Next photograph"
                className="absolute right-3 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full border border-[#142B45]/15 bg-white/95 text-[#142B45] shadow-sm hover:bg-white cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

        {current.description && (
          <div className="border-t border-[#142B45]/10 bg-white px-5 py-4">
            <p className="text-sm text-[#667085] leading-relaxed">{current.description}</p>
          </div>
        )}
      </div>
    </div>
  );
}
