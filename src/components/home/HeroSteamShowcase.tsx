import { Calendar, Code2, UserPlus } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { STEAM_PILLARS } from '../../data/siteContent';
import { isSafeHttpUrl } from '../../utils/formatters';

export interface HeroMediaSlide {
  src: string;
  alt: string;
}

interface HeroSteamShowcaseProps {
  videoUrl?: string | null;
  posterUrl?: string | null;
  gallerySlides?: HeroMediaSlide[];
  upcomingEventTitle?: string | null;
  participantsTotal?: number;
}

interface NetworkConnection {
  saveData?: boolean;
}

const VIDEO_LOAD_TIMEOUT_MS = 8000;

export function HeroSteamShowcase({
  videoUrl,
  posterUrl,
  gallerySlides = [],
  upcomingEventTitle,
  participantsTotal = 0,
}: HeroSteamShowcaseProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);
  const [videoTimedOut, setVideoTimedOut] = useState(false);
  const [failedGallerySources, setFailedGallerySources] = useState<Set<string>>(
    () => new Set()
  );

  useEffect(() => {
    setFailedGallerySources(new Set());
    setActiveIndex(0);
  }, [gallerySlides]);

  useEffect(() => {
    setVideoReady(false);
    setVideoFailed(false);
    setVideoTimedOut(false);
  }, [videoUrl]);

  const defaultFallbackSlides = useMemo(
    () => STEAM_PILLARS.map((pillar) => ({ src: pillar.image, alt: pillar.alt })),
    []
  );

  // Latest 3 usable Gallery images first; fall back to existing Hero imagery if none are available
  const slides = useMemo(() => {
    const usableGallery = gallerySlides
      .filter((slide) => !failedGallerySources.has(slide.src))
      .slice(0, 3);
    return usableGallery.length > 0 ? usableGallery : defaultFallbackSlides;
  }, [gallerySlides, failedGallerySources, defaultFallbackSlides]);

  const { prefersReducedMotion, prefersSaveData } = useMemo(() => {
    if (typeof window === 'undefined') {
      return { prefersReducedMotion: false, prefersSaveData: false };
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nav = navigator as Navigator & { connection?: NetworkConnection };
    return {
      prefersReducedMotion: reduced,
      prefersSaveData: Boolean(nav.connection?.saveData),
    };
  }, []);

  const hasValidVideo = isSafeHttpUrl(videoUrl);
  const shouldAttemptVideo =
    hasValidVideo &&
    !videoFailed &&
    !videoTimedOut &&
    !prefersSaveData &&
    !prefersReducedMotion;

  // Fallback to Gallery slideshow if slow connection prevents playback within 8s
  useEffect(() => {
    if (!shouldAttemptVideo || videoReady) return;

    const timeoutId = window.setTimeout(() => {
      setVideoTimedOut(true);
    }, VIDEO_LOAD_TIMEOUT_MS);

    return () => window.clearTimeout(timeoutId);
  }, [shouldAttemptVideo, videoReady]);

  // Slowly rotate fallback Gallery slideshow whenever video is not actively playing
  const isShowingPlayingVideo = shouldAttemptVideo && videoReady;

  useEffect(() => {
    if (prefersReducedMotion || isShowingPlayingVideo || slides.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 5500);

    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isShowingPlayingVideo, slides.length]);

  const activeSlideIndex = activeIndex % slides.length;
  const effectivePoster = posterUrl || slides[0]?.src;
  const membersDisplay = participantsTotal > 40 ? `${participantsTotal}+` : '40+';

  return (
    <section className="relative flex min-h-[78vh] lg:min-h-screen w-full flex-col justify-end overflow-hidden bg-[#0F172A] text-white">
      {/* Full-Bleed Background Gallery Slideshow (always ready underneath) + Auto-playing Video */}
      <div className="absolute inset-0" aria-hidden="true">
        {slides.map((slide, idx) => (
          <img
            key={`${slide.src}-${idx}`}
            src={slide.src}
            alt={slide.alt}
            referrerPolicy="no-referrer"
            onError={() => {
              setFailedGallerySources((current) => {
                const next = new Set(current);
                next.add(slide.src);
                return next;
              });
            }}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-1000 ease-out ${
              idx === activeSlideIndex ? 'opacity-100 animate-ken-burns' : 'opacity-0'
            }`}
          />
        ))}

        {shouldAttemptVideo && (
          <video
            src={videoUrl!}
            poster={effectivePoster}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            onCanPlay={() => setVideoReady(true)}
            onPlaying={() => setVideoReady(true)}
            onError={() => setVideoFailed(true)}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
              videoReady ? 'opacity-100' : 'opacity-0'
            }`}
          />
        )}

        {/* Measured Scrim for Crisp WCAG Contrast */}
        <div className="absolute inset-0 bg-[#080E1A]/40" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#080E1A]/40 via-transparent to-[#080E1A]/55" />
      </div>

      {/* Bottom Centered Compact Frosted-White Buttons */}
      <div className="relative z-10 flex flex-wrap items-center justify-center gap-3.5 px-4 sm:px-8 pb-7">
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
