import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { resolveMediaUrl } from '../../services/api';
import type { Testimonial } from '../../types/api';
import { ErrorBanner, EmptyStateCard, SectionHeader } from '../common/StateFeedback';

interface TestimonialsCarouselSectionProps {
  testimonials: Testimonial[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

const AUTO_SLIDE_INTERVAL_MS = 5500;

function sortTestimonialsLatestFirst(items: Testimonial[]): Testimonial[] {
  return [...items].sort((a, b) => {
    const timeA = Date.parse(a.created_at || '');
    const timeB = Date.parse(b.created_at || '');
    if (!Number.isNaN(timeA) || !Number.isNaN(timeB)) {
      const diff = (Number.isNaN(timeB) ? 0 : timeB) - (Number.isNaN(timeA) ? 0 : timeA);
      if (diff !== 0) return diff;
    }
    return (b.id ?? 0) - (a.id ?? 0);
  });
}

function cleanQuoteText(raw: string): string {
  return raw.replace(/^[\s"“”']+|[\s"“”']+$/g, '').trim();
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SC';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function TestimonialFigureCard({ item }: { item: Testimonial }) {
  const avatar = resolveMediaUrl(item.avatar_url) || resolveMediaUrl(item.avatar);
  const [imgFailed, setImgFailed] = useState(false);
  const quoteText = cleanQuoteText(item.comment);

  useEffect(() => {
    setImgFailed(false);
  }, [avatar]);

  return (
    <div className="pt-14 pb-2">
      <figure className="relative mx-auto max-w-2xl rounded-[28px] bg-[#142B45] px-7 pt-16 pb-9 text-center text-white shadow-lg ring-1 ring-[#142B45]/10 sm:px-12 sm:pt-18 sm:pb-10">
        {/* Centered Overlapping Circular Portrait */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2">
          {avatar && !imgFailed ? (
            <img
              src={avatar}
              alt={item.name}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="h-24 w-24 rounded-full border-4 border-white bg-white object-cover object-top shadow-md"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-[#1D3A5C] text-xl font-bold tracking-wider text-white shadow-md">
              {getInitials(item.name)}
            </div>
          )}
        </div>

        {/* Flanking Decorative Quote Marks */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-5 left-6 select-none text-6xl font-bold leading-none text-[#E5B34B] sm:left-12 sm:text-7xl"
        >
          &ldquo;
        </span>
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-5 right-6 select-none text-6xl font-bold leading-none text-[#E5B34B] sm:right-12 sm:text-7xl"
        >
          &rdquo;
        </span>

        <blockquote className="mx-auto max-w-xl text-base leading-[1.75] text-white/95 sm:text-lg">
          {quoteText}
        </blockquote>

        <figcaption className="mt-6 flex flex-col items-center border-t border-white/15 pt-5">
          <div className="text-base font-bold tracking-tight text-white">
            {item.name}
          </div>
          {item.role && (
            <div className="mt-0.5 text-xs font-semibold tracking-wide text-[#E5B34B]">
              {item.role}
            </div>
          )}
        </figcaption>
      </figure>
    </div>
  );
}

export function TestimonialsCarouselSection({
  testimonials,
  loading,
  error,
  onRetry,
}: TestimonialsCarouselSectionProps) {
  const orderedTestimonials = useMemo(
    () => sortTestimonialsLatestFirst(testimonials).slice(0, 8),
    [testimonials]
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const total = orderedTestimonials.length;

  useEffect(() => {
    setActiveIndex(0);
  }, [total]);

  useEffect(() => {
    if (total <= 1 || paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, AUTO_SLIDE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [total, paused]);

  const handlePrev = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleNext = () => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
  };

  return (
    <section className="border-t border-[#EEEEEE] bg-[#F8FAFC] py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title="Voices of Our Community"
          action={
            total > 1 ? (
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-semibold text-[#374151] tabular-nums">
                  {String(activeIndex + 1).padStart(2, '0')} /{' '}
                  {String(total).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous testimonial"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#142B45]/15 bg-white text-[#142B45] transition-colors hover:border-[#142B45] hover:bg-[#142B45] hover:text-white cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next testimonial"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#142B45]/15 bg-white text-[#142B45] transition-colors hover:border-[#142B45] hover:bg-[#142B45] hover:text-white cursor-pointer"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            ) : undefined
          }
        />

        <div
          className="mt-8"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          {loading ? (
            <div className="mx-auto max-w-2xl pt-14">
              <div className="h-64 rounded-[28px] bg-[#E8EAED] animate-pulse" />
            </div>
          ) : error ? (
            <ErrorBanner message={error} onRetry={onRetry} />
          ) : total === 0 ? (
            <EmptyStateCard
              title="No community voices published yet"
              description="Verified student and educator reflections from the backend will appear here."
            />
          ) : (
            <>
              <div className="overflow-hidden">
                <div
                  className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
                >
                  {orderedTestimonials.map((item) => (
                    <div key={item.id} className="w-full shrink-0 px-1">
                      <TestimonialFigureCard item={item} />
                    </div>
                  ))}
                </div>
              </div>

              {total > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                  {orderedTestimonials.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Show testimonial ${idx + 1}`}
                      aria-current={idx === activeIndex ? 'true' : undefined}
                      className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                        idx === activeIndex
                          ? 'w-7 bg-[#142B45]'
                          : 'w-2.5 bg-[#CBD5E1] hover:bg-[#94A3B8]'
                      }`}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
