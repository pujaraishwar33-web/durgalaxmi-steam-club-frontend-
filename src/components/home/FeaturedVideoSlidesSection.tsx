import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { isSafeHttpUrl } from '../../utils/formatters';

export interface FeaturedVideoSlide {
  id: number | string;
  src: string;
  posterUrl?: string | null;
  title: string;
  description?: string;
  actionLabel?: string | null;
  actionUrl?: string | null;
}

interface FeaturedVideoSlidesSectionProps {
  slides: FeaturedVideoSlide[];
}

export function FeaturedVideoSlidesSection({ slides }: FeaturedVideoSlidesSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedIds, setFailedIds] = useState<Set<number | string>>(() => new Set());

  useEffect(() => {
    setFailedIds(new Set());
    setActiveIndex(0);
  }, [slides]);

  const usableSlides = useMemo(
    () =>
      slides
        .filter((slide) => isSafeHttpUrl(slide.src) && !failedIds.has(slide.id))
        .slice(0, 4),
    [slides, failedIds]
  );

  // Display rule: hide entire section if no usable videos remain.
  if (usableSlides.length === 0) {
    return null;
  }

  const safeIndex = activeIndex % usableSlides.length;
  const current = usableSlides[safeIndex];
  const hasMultiple = usableSlides.length > 1;

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + usableSlides.length) % usableSlides.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % usableSlides.length);
  };

  const actionUrl = current.actionUrl?.trim();
  const actionLabel = current.actionLabel?.trim() || 'Learn More';
  const isInternalAction = Boolean(actionUrl && actionUrl.startsWith('/'));
  const isExternalAction = Boolean(actionUrl && !isInternalAction && isSafeHttpUrl(actionUrl));

  return (
    <section
      aria-labelledby="featured-video-slides-heading"
      className="border-t border-[#EEEEEE] bg-white py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 border-b border-[#142B45]/10 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2
              id="featured-video-slides-heading"
              className="text-2xl sm:text-4xl font-bold tracking-tight text-[#142B45]"
            >
              Featured Videos
            </h2>
            <p className="mt-2 text-base text-[#5F6368] leading-relaxed">
              Highlights and student stories captured from Durgalaxmi STEAM Club.
            </p>
          </div>

          {hasMultiple && (
            <div className="flex items-center gap-3 self-start sm:self-auto">
              <span className="font-[var(--font-mono)] text-xs font-medium text-[#64748B] tabular-nums">
                0{safeIndex + 1} / 0{usableSlides.length}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  aria-label="Previous video slide"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#142B45] transition-colors hover:border-[#142B45] cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  aria-label="Next video slide"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#E8EAED] bg-white text-[#142B45] transition-colors hover:border-[#142B45] cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </div>

        <div
          key={current.id}
          className="mt-10 animate-page-enter overflow-hidden rounded-2xl border border-[#E8EAED] bg-[#FAFBFD]"
        >
          <div className="grid lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-7 bg-[#0B1324]">
              <video
                key={current.src}
                src={current.src}
                poster={current.posterUrl ?? undefined}
                controls
                playsInline
                preload="metadata"
                onError={() => {
                  setFailedIds((prev) => {
                    const next = new Set(prev);
                    next.add(current.id);
                    return next;
                  });
                }}
                className="aspect-[16/9] h-full w-full object-cover"
              />
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between p-7 sm:p-10">
              <div>
                <h3 className="font-[var(--font-serif)] text-2xl sm:text-3xl font-medium tracking-tight text-[#142B45] leading-snug">
                  {current.title}
                </h3>
                {current.description && (
                  <p className="mt-4 line-clamp-5 text-sm sm:text-base text-[#5F6368] leading-relaxed">
                    {current.description}
                  </p>
                )}
              </div>

              {(isInternalAction || isExternalAction || hasMultiple) && (
                <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E8EAED] pt-6">
                  <div>
                    {isInternalAction && actionUrl && (
                      <Link
                        to={actionUrl}
                        className="inline-flex items-center gap-2 rounded-full bg-[#142B45] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]"
                      >
                        <span>{actionLabel}</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    )}
                    {isExternalAction && actionUrl && (
                      <a
                        href={actionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-[#142B45] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#2563EB]"
                      >
                        <span>{actionLabel}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>

                  {hasMultiple && (
                    <div
                      className="flex items-center gap-2"
                      role="tablist"
                      aria-label="Featured video slide indicators"
                    >
                      {usableSlides.map((slide, idx) => {
                        const active = idx === safeIndex;
                        return (
                          <button
                            key={slide.id}
                            type="button"
                            role="tab"
                            aria-selected={active}
                            aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                            onClick={() => setActiveIndex(idx)}
                            className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                              active
                                ? 'w-7 bg-[#142B45]'
                                : 'w-2 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                            }`}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
