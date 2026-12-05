import { ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import type { HomePageVideo } from '../../types/api';
import { isSafeHttpUrl } from '../../utils/formatters';

interface FeaturedVideoSlidesProps {
  videos: HomePageVideo[];
}

export function FeaturedVideoSlides({ videos }: FeaturedVideoSlidesProps) {
  const slides = videos.filter((video) => Boolean(video.video_url));
  const [activeIndex, setActiveIndex] = useState(0);

  if (slides.length === 0) return null;

  const active = slides[activeIndex % slides.length];

  const move = (direction: -1 | 1) => {
    setActiveIndex((current) => (current + direction + slides.length) % slides.length);
  };

  return (
    <section className="border-y border-[#E5E7EB] bg-[#F7F8FA] py-16 sm:py-20" aria-label="Featured club videos">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#2563EB]">
              From the Club
            </p>
            <h2 className="mt-2 max-w-3xl text-2xl font-extrabold tracking-tight text-[#142B45] sm:text-3xl">
              Stories of Ideas in Action
            </h2>
          </div>
          {slides.length > 1 && (
            <div className="flex items-center gap-2">
              <span className="mr-2 font-[var(--font-mono)] text-xs font-semibold tabular-nums text-[#667085]">
                {String(activeIndex + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={() => move(-1)}
                aria-label="Previous video"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#D0D5DD] bg-white text-[#142B45] transition-colors hover:bg-[#142B45] hover:text-white"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => move(1)}
                aria-label="Next video"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#D0D5DD] bg-white text-[#142B45] transition-colors hover:bg-[#142B45] hover:text-white"
              >
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <article className="grid overflow-hidden border border-[#E5E7EB] bg-white shadow-sm lg:grid-cols-12">
          <div className="bg-[#0F172A] lg:col-span-8">
            <video
              key={active.id}
              src={active.video_url ?? undefined}
              poster={active.poster_image_url ?? undefined}
              controls
              playsInline
              preload="metadata"
              className="aspect-video h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-between p-7 sm:p-9 lg:col-span-4">
            <div>
              <p className="font-[var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#2563EB]">
                Featured Film {String(activeIndex + 1).padStart(2, '0')}
              </p>
              <h3 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-[#142B45]">
                {active.title}
              </h3>
              {active.description && (
                <p className="mt-4 text-sm leading-7 text-[#5F6368]">
                  {active.description}
                </p>
              )}
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#E8EAED] pt-5">
              {active.button_text && isSafeHttpUrl(active.button_url) ? (
                <a
                  href={active.button_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#142B45] transition-colors hover:text-[#2563EB]"
                >
                  {active.button_text}
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <span className="text-xs font-medium text-[#667085]">Durgalaxmi STEAM Club</span>
              )}
              {slides.length > 1 && (
                <div className="flex items-center gap-1.5" aria-label="Choose a video">
                  {slides.map((slide, index) => (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-label={`Show video ${index + 1}`}
                      aria-current={index === activeIndex ? 'true' : undefined}
                      className={`h-1.5 transition-all ${index === activeIndex ? 'w-7 bg-[#2563EB]' : 'w-3 bg-[#D0D5DD] hover:bg-[#98A2B3]'}`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
