import { ArrowRight, ExternalLink, Quote } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MediaFrame } from '../components/common/MediaFrame';
import { Reveal } from '../components/common/Reveal';
import {
  EmptyStateCard,
  ErrorBanner,
  EventCardSkeleton,
  GalleryGridSkeleton,
  SectionHeader,
} from '../components/common/StateFeedback';
import { EventCard } from '../components/events/EventCard';
import { LightboxModal, type LightboxSlide } from '../components/gallery/LightboxModal';
import { HeroSteamShowcase, type HeroMediaSlide } from '../components/home/HeroSteamShowcase';
import { SteamStorySection } from '../components/home/SteamStorySection';
import { resolveMediaUrl } from '../services/api';
import {
  getEvents,
  getFeaturedEvent,
  getTestimonials,
  getUpcomingEvents,
} from '../services/events';
import { getGalleryItems } from '../services/gallery';
import type { EventItem, GalleryItem, Testimonial } from '../types/api';
import { formatShortDate, isSafeHttpUrl } from '../utils/formatters';

interface AsyncState<T> {
  data: T;
  loading: boolean;
  error: string | null;
}

export default function Home() {
  const [featuredState, setFeaturedState] = useState<AsyncState<EventItem | null>>({
    data: null,
    loading: true,
    error: null,
  });
  const [upcomingState, setUpcomingState] = useState<AsyncState<EventItem[]>>({
    data: [],
    loading: true,
    error: null,
  });
  const [galleryState, setGalleryState] = useState<AsyncState<GalleryItem[]>>({
    data: [],
    loading: true,
    error: null,
  });
  const [testimonialState, setTestimonialState] = useState<AsyncState<Testimonial[]>>({
    data: [],
    loading: true,
    error: null,
  });

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const loadFeatured = useCallback(async () => {
    setFeaturedState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      let featured = await getFeaturedEvent();
      if (!featured) {
        const list = await getEvents({ featured: true });
        featured = list[0] ?? null;
      }
      setFeaturedState({ data: featured, loading: false, error: null });
    } catch (err) {
      setFeaturedState({
        data: null,
        loading: false,
        error: err instanceof Error ? err.message : 'Unable to load featured event.',
      });
    }
  }, []);

  const loadUpcoming = useCallback(async () => {
    setUpcomingState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const items = await getUpcomingEvents();
      setUpcomingState({ data: items, loading: false, error: null });
    } catch (err) {
      setUpcomingState({
        data: [],
        loading: false,
        error: err instanceof Error ? err.message : 'Unable to load upcoming events.',
      });
    }
  }, []);

  const loadGallery = useCallback(async () => {
    setGalleryState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const items = await getGalleryItems();
      setGalleryState({ data: items, loading: false, error: null });
    } catch (err) {
      setGalleryState({
        data: [],
        loading: false,
        error: err instanceof Error ? err.message : 'Unable to load gallery.',
      });
    }
  }, []);

  const loadTestimonials = useCallback(async () => {
    setTestimonialState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const items = await getTestimonials();
      setTestimonialState({ data: items, loading: false, error: null });
    } catch (err) {
      setTestimonialState({
        data: [],
        loading: false,
        error: err instanceof Error ? err.message : 'Unable to load testimonials.',
      });
    }
  }, []);

  useEffect(() => {
    void loadFeatured();
    void loadUpcoming();
    void loadGallery();
    void loadTestimonials();
  }, [loadFeatured, loadUpcoming, loadGallery, loadTestimonials]);

  const featured = featuredState.data;
  const featuredVideoUrl = resolveMediaUrl(featured?.video_url);
  const featuredImageUrl = featured
    ? resolveMediaUrl(featured.banner_url) ||
      resolveMediaUrl(featured.poster_url) ||
      resolveMediaUrl(featured.gallery?.[0]?.image_url)
    : null;

  // Build hero slides from real backend gallery/event imagery when available
  const heroBackendSlides: HeroMediaSlide[] = useMemo(() => {
    const collected: HeroMediaSlide[] = [];
    if (featuredImageUrl && featured) {
      collected.push({ src: featuredImageUrl, alt: featured.title });
    }
    for (const item of galleryState.data.slice(0, 5)) {
      const src = resolveMediaUrl(item.image);
      if (src) {
        collected.push({ src, alt: item.title });
      }
    }
    return collected;
  }, [featured, featuredImageUrl, galleryState.data]);

  const lightboxSlides: LightboxSlide[] = useMemo(
    () =>
      galleryState.data
        .slice(0, 10)
        .map((item) => {
          const src = resolveMediaUrl(item.image);
          if (!src) return null;
          return {
            id: item.id,
            src,
            title: item.title,
            description: item.description,
            category: item.category,
            date: item.uploaded_at,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    [galleryState.data]
  );

  return (
    <div>
      {/* 1. CINEMATIC HERO WITH BACKEND VIDEO / KEN BURNS PHOTOGRAPHY */}
      <HeroSteamShowcase
        videoUrl={featuredVideoUrl}
        posterUrl={featuredImageUrl}
        backendSlides={heroBackendSlides}
      />

      {/* 2. STEAM STORYTELLING (Clean White Visual Presentation) */}
      <Reveal>
        <SteamStorySection />
      </Reveal>

      {/* 3. FEATURED EVENT (Live Django /api/events/featured/) */}
      <section className="border-t border-[#EEEEEE] bg-[#F8F9FA] py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Featured Event"
            action={
              <Link
                to="/events"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#142B45]"
              >
                Events &amp; News
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          <Reveal className="mt-8">
            {featuredState.loading ? (
              <div className="h-72 rounded-lg border border-[#E8EAED] bg-white animate-pulse" />
            ) : featuredState.error ? (
              <ErrorBanner message={featuredState.error} onRetry={loadFeatured} />
            ) : !featured ? (
              <EmptyStateCard
                title="No featured event published"
                description="Featured events from the club backend will appear here."
                action={
                  <Link
                    to="/events"
                    className="rounded-full bg-[#142B45] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors"
                  >
                    View Events &amp; News
                  </Link>
                }
              />
            ) : (
              <div className="overflow-hidden rounded-lg border border-[#E8EAED] bg-white">
                <div className="grid lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-7 bg-[#F8F9FA]">
                    {featuredVideoUrl ? (
                      <video
                        src={featuredVideoUrl}
                        poster={featuredImageUrl ?? undefined}
                        autoPlay
                        muted
                        loop
                        playsInline
                        preload="metadata"
                        className="aspect-[16/9] h-full w-full object-cover"
                      />
                    ) : (
                      <MediaFrame
                        src={featuredImageUrl}
                        alt={featured.title}
                        aspectClassName="aspect-[16/9] lg:aspect-auto lg:h-full"
                        className="border-0 h-full"
                      />
                    )}
                  </div>

                  <div className="lg:col-span-5 flex flex-col justify-between p-7 sm:p-9">
                    <div>
                      <span className="text-xs font-semibold text-[#2563EB]">
                        {featured.category}
                      </span>
                      <h3 className="mt-2 text-2xl sm:text-3xl font-bold text-[#142B45] leading-tight">
                        {featured.title}
                      </h3>
                      <p className="mt-2 text-xs text-[#5F6368] tabular-nums">
                        {formatShortDate(featured.event_date)} · {featured.location || 'Location TBA'}
                      </p>
                      <p className="mt-4 line-clamp-3 text-sm sm:text-base text-[#5F6368] leading-relaxed">
                        {featured.description}
                      </p>
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-3 pt-4 border-t border-[#EEEEEE]">
                      <Link
                        to={`/events/${featured.id}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#142B45] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors"
                      >
                        View Event
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                      {!featured.is_past &&
                        featured.registration_open &&
                        isSafeHttpUrl(featured.registration_url) && (
                          <a
                            href={featured.registration_url!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#2563EB] px-5 py-2.5 text-xs font-semibold text-[#2563EB] hover:bg-[#2563EB] hover:text-white transition-colors"
                          >
                            Register
                            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* 4. UPCOMING EVENTS (Live Django /api/events/upcoming/) */}
      <section className="border-t border-[#EEEEEE] bg-white py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Upcoming Events"
            action={
              <Link
                to="/events"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#142B45]"
              >
                All Events
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          <Reveal className="mt-8">
            {upcomingState.loading ? (
              <EventCardSkeleton count={3} />
            ) : upcomingState.error ? (
              <ErrorBanner message={upcomingState.error} onRetry={loadUpcoming} />
            ) : upcomingState.data.length === 0 ? (
              <EmptyStateCard
                title="No upcoming events scheduled"
                description="Upcoming workshops and club programs from the backend will appear here."
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {upcomingState.data.slice(0, 3).map((evt) => (
                  <EventCard key={evt.id} event={evt} />
                ))}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* 5. HORIZONTAL GALLERY STRIP (Live Django /api/gallery/gallery/) */}
      <section className="border-t border-[#EEEEEE] bg-[#F8F9FA] py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Gallery"
            action={
              <Link
                to="/gallery"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#142B45]"
              >
                View All
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            }
          />

          <Reveal className="mt-8">
            {galleryState.loading ? (
              <GalleryGridSkeleton count={3} />
            ) : galleryState.error ? (
              <ErrorBanner message={galleryState.error} onRetry={loadGallery} />
            ) : galleryState.data.length === 0 ? (
              <EmptyStateCard
                title="No gallery photographs available"
                description="Real photographs uploaded to the Django gallery will appear here."
              />
            ) : (
              <div className="flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory">
                {galleryState.data.slice(0, 10).map((item) => {
                  const src = resolveMediaUrl(item.image);
                  const slideIdx = lightboxSlides.findIndex((s) => s.id === item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        if (slideIdx >= 0) setLightboxIndex(slideIdx);
                      }}
                      disabled={slideIdx < 0}
                      className="group w-[290px] sm:w-[340px] shrink-0 snap-start overflow-hidden rounded-lg border border-[#E8EAED] bg-white text-left cursor-pointer disabled:cursor-default"
                    >
                      <MediaFrame
                        src={src}
                        alt={item.title}
                        aspectClassName="aspect-[4/3]"
                        className="border-0"
                        imgClassName="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="p-4">
                        <p className="text-sm font-semibold text-[#142B45] truncate">
                          {item.title}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* 6. TESTIMONIALS (Live Django /api/events/testimonials/) */}
      <section className="border-t border-[#EEEEEE] bg-white py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <SectionHeader title="Testimonials" />

          <Reveal className="mt-8">
            {testimonialState.loading ? (
              <div className="grid gap-6 md:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-44 rounded-lg border border-[#E8EAED] bg-[#F8F9FA] animate-pulse"
                  />
                ))}
              </div>
            ) : testimonialState.error ? (
              <ErrorBanner message={testimonialState.error} onRetry={loadTestimonials} />
            ) : testimonialState.data.length === 0 ? (
              <EmptyStateCard
                title="No testimonials published yet"
                description="Verified student and educator reflections from the backend will appear here."
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {testimonialState.data.slice(0, 6).map((item) => {
                  const avatar = resolveMediaUrl(item.avatar_url);
                  return (
                    <figure
                      key={item.id}
                      className="flex flex-col justify-between rounded-lg border border-[#E8EAED] bg-white p-6"
                    >
                      <div>
                        <Quote className="h-4 w-4 text-[#E5B34B]" aria-hidden="true" />
                        <blockquote className="mt-3 text-sm text-[#142B45] leading-relaxed">
                          “{item.comment}”
                        </blockquote>
                      </div>
                      <figcaption className="mt-5 flex items-center gap-3 pt-4 border-t border-[#F1F3F4]">
                        {avatar ? (
                          <img
                            src={avatar}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="h-9 w-9 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#142B45] text-xs font-bold text-white">
                            {item.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div className="text-sm font-semibold text-[#142B45]">{item.name}</div>
                          {item.role && (
                            <div className="text-xs text-[#5F6368]">{item.role}</div>
                          )}
                        </div>
                      </figcaption>
                    </figure>
                  );
                })}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      <LightboxModal
        slides={lightboxSlides}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
}
