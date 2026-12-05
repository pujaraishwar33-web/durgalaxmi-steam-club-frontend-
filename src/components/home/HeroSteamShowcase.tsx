import { Calendar, Code2, UserPlus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { STEAM_PILLARS } from '../../data/siteContent';

export interface HeroMediaSlide {
  src: string;
  alt: string;
}

interface HeroSteamShowcaseProps {
  videoUrl?: string | null;
  posterUrl?: string | null;
  backendSlides?: HeroMediaSlide[];
  upcomingEventTitle?: string | null;
  participantsTotal?: number;
}

export function HeroSteamShowcase({
  videoUrl,
  posterUrl,
  backendSlides = [],
  upcomingEventTitle,
  participantsTotal = 0,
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
  const membersDisplay = participantsTotal > 40 ? `${participantsTotal}+` : '40+';

  return (
    <section className="relative flex min-h-[78vh] lg:min-h-screen w-full flex-col justify-between overflow-hidden bg-[#0F172A] text-white">
      {/* Full-Bleed Background Video or Crossfading Photography */}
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
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1324]/55 via-[#0B1324]/25 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#080E1A]/35 via-transparent to-[#080E1A]/45" />
      </div>

      {/* Main Centered Hero Storytelling */}
      <div className="relative z-10 flex flex-1 items-center">
        <div className="mx-auto w-full max-w-[1280px] px-4 py-16 sm:px-6 lg:px-8 lg:pt-28 lg:pb-12">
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
                      style={{ color: isActive ? pillar.accent : '#E2E8F0' }}
                      className={`font-[var(--font-display)] text-5xl sm:text-6xl font-extrabold leading-[0.95] drop-shadow-sm transition-all duration-300 cursor-pointer ${
                        isActive ? 'scale-105 opacity-100' : 'opacity-65 hover:opacity-95'
                      }`}
                    >
                      {pillar.letter}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-3.5 border-l border-white/30 pl-5">
                {STEAM_PILLARS.map((pillar, idx) => {
                  const isActive = idx === activePillarIndex;
                  return (
                    <button
                      key={pillar.title}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`text-left font-[var(--font-display)] text-lg sm:text-xl font-bold tracking-tight drop-shadow-sm transition-all duration-200 cursor-pointer ${
                        isActive ? 'text-white translate-x-1' : 'text-white/75 hover:text-white'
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
              <h1 className="max-w-3xl text-4xl sm:text-6xl lg:text-[4.25rem] font-extrabold tracking-tight text-white leading-[1.05] drop-shadow-sm">
                Curiosity Creates the Future.
              </h1>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Desktop & Large-Screen Compact Frosted-White Buttons */}
      <div className="relative z-10 hidden lg:flex items-center justify-center gap-3.5 px-8 pb-7">
        <Link
          to="/team"
          className="group inline-flex items-center gap-3 rounded-full border border-white/45 bg-white/20 px-5 py-2 text-white backdrop-blur-md shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/95 hover:text-[#142B45] shrink-0"
        >
          <UserPlus
            className="h-4 w-4 shrink-0 text-white transition-colors group-hover:text-[#2563EB]"
            aria-hidden="true"
          />
          <div className="text-left leading-tight">
            <span className="block text-[11px] font-medium text-white/85 transition-colors group-hover:text-[#5F6368]">
              Members
            </span>
            <span className="mt-0.5 block font-[var(--font-mono)] text-xs font-bold text-white transition-colors group-hover:text-[#142B45] tabular-nums">
              {membersDisplay}
            </span>
          </div>
        </Link>

        <Link
          to="/projects"
          className="group inline-flex items-center gap-3 rounded-full border border-white/45 bg-white/20 px-5 py-2 text-white backdrop-blur-md shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/95 hover:text-[#142B45] shrink-0"
        >
          <Code2
            className="h-4 w-4 shrink-0 text-white transition-colors group-hover:text-[#2563EB]"
            aria-hidden="true"
          />
          <div className="text-left leading-tight">
            <span className="block text-[11px] font-medium text-white/85 transition-colors group-hover:text-[#5F6368]">
              Projects
            </span>
            <span className="mt-0.5 block font-[var(--font-mono)] text-xs font-bold text-white transition-colors group-hover:text-[#142B45] tabular-nums">
              20+
            </span>
          </div>
        </Link>

        <a
          href="#upcoming-events"
          className="group inline-flex items-center gap-3 rounded-full border border-white/45 bg-white/20 px-5 py-2 text-white backdrop-blur-md shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/95 hover:text-[#142B45] shrink-0"
        >
          <Calendar
            className="h-4 w-4 shrink-0 text-white transition-colors group-hover:text-[#2563EB]"
            aria-hidden="true"
          />
          <div className="text-left leading-tight">
            <span className="block text-[11px] font-medium text-white/85 transition-colors group-hover:text-[#5F6368]">
              Upcoming Events
            </span>
            <span className="mt-0.5 block max-w-[180px] truncate text-xs font-bold text-white transition-colors group-hover:text-[#142B45]">
              {upcomingEventTitle || 'Explore Schedule'}
            </span>
          </div>
        </a>
      </div>
    </section>
  );
}
