import { ArrowRight, ExternalLink } from 'lucide-react';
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
import { GalleryCard } from '../components/gallery/GalleryCard';
import { LightboxModal, type LightboxSlide } from '../components/gallery/LightboxModal';
import { HeroSteamShowcase, type HeroMediaSlide } from '../components/home/HeroSteamShowcase';
import { FeaturedVideoSlides } from '../components/home/FeaturedVideoSlides';
import { LatestUpdates, type HomeLatestUpdate } from '../components/home/LatestUpdates';
import { SteamStorySection } from '../components/home/SteamStorySection';
import { resolveMediaUrl } from '../services/api';
import {
  getEvents,
  getFeaturedEvent,
  getTestimonials,
  getUpcomingEvents,
} from '../services/events';
import { getGalleryItems } from '../services/gallery';
import { getHomePageVideos } from '../services/siteContent';
import { getNews } from '../services/news';
import type { EventItem, GalleryItem, HomePageVideo, Testimonial } from '../types/api';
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

  const [latestUpdatesState, setLatestUpdatesState] = useState<AsyncState<HomeLatestUpdate[]>>({
    data: [],
    loading: true,
    error: null,
  });
  const [homeVideoState, setHomeVideoState] = useState<{
    hero: HomePageVideo[];
    featured: HomePageVideo[];
  }>({ hero: [], featured: [] });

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

  const loadLatestUpdates = useCallback(async () => {
    setLatestUpdatesState((previous) => ({ ...previous, loading: true, error: null }));
    const results = await Promise.allSettled([getNews(), getEvents(), getGalleryItems()]);
    const allFailed = results.every((result) => result.status === 'rejected');
    if (allFailed) {
      const failure = results.find((result) => result.status === 'rejected');
      setLatestUpdatesState({
        data: [],
        loading: false,
        error:
          failure?.status === 'rejected' && failure.reason instanceof Error
            ? failure.reason.message
            : 'Unable to load the latest club updates.',
      });
      return;
    }

    const newsItems = results[0].status === 'fulfilled' ? results[0].value : [];
    const eventItems = results[1].status === 'fulfilled' ? results[1].value : [];
    const galleryItems = results[2].status === 'fulfilled' ? results[2].value : [];

    const combined: HomeLatestUpdate[] = [
      ...newsItems.map((item) => ({
        id: `news-${item.id}`,
        title: item.title,
        category: item.category || 'News',
        date: item.published_at,
        imageUrl: resolveMediaUrl(item.cover_image_url),
        href: `/news/${item.slug}`,
      })),
      ...eventItems.map((item) => ({
        id: `event-${item.id}`,
        title: item.title,
        category: item.category || 'Event',
        date: item.updated_at || item.created_at || item.event_date,
        imageUrl:
          resolveMediaUrl(item.banner_url) ||
          resolveMediaUrl(item.poster_url) ||
          resolveMediaUrl(item.gallery?.[0]?.image_url) ||
          resolveMediaUrl(item.gallery?.[0]?.image),
        href: `/events/${item.id}`,
      })),
      ...galleryItems.map((item) => ({
        id: `gallery-${item.id}`,
        title: item.title,
        category: item.category || 'Gallery',
        date: item.uploaded_at,
        imageUrl: resolveMediaUrl(item.image),
        href: '/gallery',
      })),
    ];

    const latest = combined
      .filter((item) => item.imageUrl && Number.isFinite(Date.parse(item.date)))
      .sort((a, b) => Date.parse(b.date) - Date.parse(a.date))
      .slice(0, 3);

    setLatestUpdatesState({ data: latest, loading: false, error: null });
  }, []);

  const loadHomeVideos = useCallback(async () => {
    try {
      const [hero, featured] = await Promise.all([
        getHomePageVideos('hero'),
        getHomePageVideos('featured'),
      ]);
      setHomeVideoState({ hero, featured });
    } catch {
      // Homepage videos are optional. The hero keeps its photo fallback and
      // the featured-video section stays hidden when no video data is available.
      setHomeVideoState({ hero: [], featured: [] });
    }
  }, []);

  useEffect(() => {
    void loadFeatured();
    void loadUpcoming();
    void loadGallery();
    void loadTestimonials();
    void loadHomeVideos();
    void loadLatestUpdates();
  }, [loadFeatured, loadUpcoming, loadGallery, loadTestimonials, loadHomeVideos, loadLatestUpdates]);

  const featured = featuredState.data;
  const heroVideo = homeVideoState.hero[0] ?? null;
  const heroVideoUrl = resolveMediaUrl(heroVideo?.video_url);
  const heroPosterUrl = resolveMediaUrl(heroVideo?.poster_image_url);
  const featuredEventVideoUrl = resolveMediaUrl(featured?.video_url);
  const featuredImageUrl = featured
    ? resolveMediaUrl(featured.banner_url) ||
      resolveMediaUrl(featured.poster_url) ||
      resolveMediaUrl(featured.gallery?.[0]?.image_url)
    : null;
  const upcomingEventTitle = upcomingState.data[0]?.title ?? null;
  const participantsTotal = useMemo(() => {
    const ids = new Set<number>();
    let total = 0;
    for (const evt of [...upcomingState.data, ...(featured ? [featured] : [])]) {
      if (!ids.has(evt.id)) {
        ids.add(evt.id);
        total += Number(evt.participants_count) || 0;
      }
    }
    return total;
  }, [featured, upcomingState.data]);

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
    <>
      {/* 1. CINEMATIC HERO WITH BACKEND VIDEO / KEN BURNS PHOTOGRAPHY */}
      <HeroSteamShowcase
        videoUrl={heroVideoUrl}
        posterUrl={heroPosterUrl || featuredImageUrl}
        backendSlides={heroBackendSlides}
        upcomingEventTitle={upcomingEventTitle}
        participantsTotal={participantsTotal}
      />

      {/* 2. LATEST UPDATES FROM NEWS, EVENTS, AND GALLERY */}
      <LatestUpdates
        updates={latestUpdatesState.data}
        loading={latestUpdatesState.loading}
        error={latestUpdatesState.error}
        onRetry={loadLatestUpdates}
      />

      {/* 3. STEAM STORYTELLING (Clean White Visual Presentation) */}
      <Reveal>
        <SteamStorySection />
      </Reveal>

      {/* 4. EDITORIAL VIDEO SLIDES (managed in Django Admin) */}
      <FeaturedVideoSlides videos={homeVideoState.featured} />

      {/* 5. FEATURED EVENT (Live Django /api/events/featured/) */}
      <section className="border-t border-[#EEEEEE] bg-[#F8F9FA] py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <SectionHeader
            title="Featured Event"
            action={
              <Link
                to="/news"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#142B45]"
              >
                Club News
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
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#142B45] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors"
                  >
                    View Events
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                }
              />
            ) : (
              <div className="overflow-hidden rounded-lg border border-[#E8EAED] bg-white">
                <div className="grid lg:grid-cols-12 items-stretch">
                  <div className="lg:col-span-7 bg-[#F8F9FA]">
                    {featuredEventVideoUrl ? (
                      <video
                        src={featuredEventVideoUrl}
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

      {/* 6. UPCOMING EVENTS (Live Django /api/events/upcoming/) */}
      <section
        id="upcoming-events"
        className="scroll-mt-20 border-t border-[#EEEEEE] bg-white py-20"
      >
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

      {/* 7. EDITORIAL GALLERY (White House-inspired 2-column cards, /api/gallery/gallery/) */}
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
              <GalleryGridSkeleton count={4} />
            ) : galleryState.error ? (
              <ErrorBanner message={galleryState.error} onRetry={loadGallery} />
            ) : galleryState.data.length === 0 ? (
              <EmptyStateCard
                title="No gallery photographs available"
                description="Real photographs uploaded to the Django gallery will appear here."
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
                {galleryState.data.slice(0, 4).map((item) => {
                  const src = resolveMediaUrl(item.image);
                  const slideIdx = lightboxSlides.findIndex((s) => s.id === item.id);
                  return (
                    <GalleryCard
                      key={item.id}
                      src={src}
                      title={item.title}
                      date={item.uploaded_at}
                      category={item.category}
                      disabled={slideIdx < 0}
                      onClick={() => {
                        if (slideIdx >= 0) setLightboxIndex(slideIdx);
                      }}
                    />
                  );
                })}
              </div>
            )}
          </Reveal>
        </div>
      </section>

      {/* 8. TESTIMONIALS (Live Django /api/events/testimonials/) */}
      <section className="border-t border-[#EEEEEE] bg-white py-20">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <SectionHeader title="Testimonials" />

          <Reveal className="mt-8">
            {testimonialState.loading ? (
              <div className="grid gap-6 md:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-52 rounded-xl border border-[#E8EAED] bg-[#F8F9FA] animate-pulse"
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
                      className="flex flex-col justify-between rounded-xl border border-[#E8EAED] bg-[#FAFBFD] p-7 sm:p-8 transition-all duration-200 hover:bg-white hover:border-[#CBD5E1] hover:shadow-xs"
                    >
                      <div>
                        <span
                          aria-hidden="true"
                          className="block font-[var(--font-serif)] text-4xl leading-none text-[#2563EB]/35 select-none"
                        >
                          &ldquo;
                        </span>
                        <blockquote className="mt-2 font-[var(--font-serif)] text-base sm:text-[17px] text-[#142B45] leading-[1.7]">
                          {item.comment}
                        </blockquote>
                      </div>
                      <figcaption className="mt-7 flex items-center gap-3.5 border-t border-[#EEEEEE] pt-5">
                        {avatar ? (
                          <img
                            src={avatar}
                            alt={item.name}
                            referrerPolicy="no-referrer"
                            className="h-11 w-11 rounded-full object-cover ring-1 ring-[#E8EAED] shrink-0"
                          />
                        ) : (
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#142B45] text-xs font-bold tracking-wider text-white">
                            {item.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="truncate text-sm font-bold text-[#142B45]">
                            {item.name}
                          </div>
                          {item.role && (
                            <div className="truncate text-xs font-medium text-[#5F6368] mt-0.5">
                              {item.role}
                            </div>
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
    </>
  );
}
