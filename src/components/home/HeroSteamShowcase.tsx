import { ArrowDown } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { STEAM_PILLARS } from '../../data/siteContent';

export interface HeroMediaSlide {
  src: string;
  alt: string;
}

interface HeroSteamShowcaseProps {
  videoUrl?: string | null;
  posterUrl?: string | null;
  backendSlides?: HeroMediaSlide[];
}

export function HeroSteamShowcase({
  videoUrl,
  posterUrl,
  backendSlides = [],
}: HeroSteamShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [videoFailed, setVideoFailed] = useState(false);
  const [failedBackendSources, setFailedBackendSources] = useState<Set<string>>(
    () => new Set()
  );

  // If an API-provided media URL is missing on the host, use the bundled STEAM
  // imagery instead of leaving the entire hero background blank.
  useEffect(() => {
    setFailedBackendSources(new Set());
    setActiveIndex(0);
  }, [backendSlides]);

  const fallbackSlides = useMemo(
    () => STEAM_PILLARS.map((pillar) => ({ src: pillar.image, alt: pillar.alt })),
    []
  );

  const slides = useMemo(() => {
    const usableBackendSlides = backendSlides.filter(
      (slide) => !failedBackendSources.has(slide.src)
    );
    return usableBackendSlides.length > 0 ? usableBackendSlides : fallbackSlides;
  }, [backendSlides, failedBackendSources, fallbackSlides]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || (videoUrl && !videoFailed)) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4800);

    return () => window.clearInterval(timer);
  }, [slides.length, videoUrl, videoFailed]);

  const activeSlideIndex = activeIndex % slides.length;
  const activePillarIndex = activeIndex % STEAM_PILLARS.length;
  const showVideo = Boolean(videoUrl) && !videoFailed;

  return (
    <section className="relative flex min-h-[82vh] w-full items-center overflow-hidden bg-[#0F172A] text-white">
      {/* Background Video or Crossfading Photography with Subtle Ken Burns Motion */}
      <div className="absolute inset-0" aria-hidden="true">
        {showVideo ? (
          <video
            src={videoUrl!}
            poster={posterUrl ?? slides[0]?.src}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onError={() => setVideoFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          slides.map((slide, idx) => (
            <img
              key={`${slide.src}-${idx}`}
              src={slide.src}
              alt={slide.alt}
              referrerPolicy="no-referrer"
              onError={() => {
                setFailedBackendSources((current) => {
                  const next = new Set(current);
                  next.add(slide.src);
                  return next;
                });
              }}
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-out ${
                idx === activeSlideIndex ? 'opacity-100 animate-ken-burns' : 'opacity-0'
              }`}
            />
          ))
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1324]/85 via-[#0B1324]/60 to-[#0B1324]/35" />
      </div>

      {/* Foreground Storytelling */}
      <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
          {/* Left: Vertical Distinctive S-T-E-A-M Typography */}
          <div className="lg:col-span-4 flex items-center gap-6">
            <div
              role="tablist"
              aria-label="STEAM Pillars"
              className="flex flex-col items-center gap-1 select-none"
            >
              {STEAM_PILLARS.map((pillar, idx) => {
                const isActive = idx === activePillarIndex;
                return (
                  <button
                    key={pillar.letter}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveIndex(idx)}
                    style={{ color: isActive ? pillar.accent : '#CBD5E1' }}
                    className={`font-[var(--font-display)] text-5xl sm:text-6xl font-extrabold leading-[0.95] transition-all duration-300 cursor-pointer ${
                      isActive ? 'scale-105 opacity-100' : 'opacity-50 hover:opacity-85'
                    }`}
                  >
                    {pillar.letter}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3.5 border-l border-white/20 pl-5">
              {STEAM_PILLARS.map((pillar, idx) => {
                const isActive = idx === activePillarIndex;
                return (
                  <button
                    key={pillar.title}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`text-left font-[var(--font-display)] text-lg sm:text-xl font-bold tracking-tight transition-all duration-200 cursor-pointer ${
                      isActive ? 'text-white translate-x-1' : 'text-slate-300/60 hover:text-white'
                    }`}
                  >
                    {pillar.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Clean Keynote Statement */}
          <div className="lg:col-span-8">
            <h1 className="max-w-3xl text-4xl sm:text-6xl lg:text-[4.25rem] font-extrabold tracking-tight text-white leading-[1.05]">
              Curiosity Creates the Future.
            </h1>

            <p className="mt-5 text-lg sm:text-xl font-medium text-slate-200 tracking-wide">
              Science. Technology. Engineering. Arts. Mathematics.
            </p>

            <div className="mt-9">
              <a
                href="#steam-story"
                className="inline-flex items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-[#142B45] transition-all duration-200 hover:bg-[#E5B34B] hover:-translate-y-0.5 whitespace-nowrap"
              >
                Explore STEAM
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
