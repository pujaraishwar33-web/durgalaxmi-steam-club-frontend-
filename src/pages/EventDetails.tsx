import { ArrowLeft, Calendar, Clock, ExternalLink, MapPin } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MediaFrame } from '../components/common/MediaFrame';
import { EmptyStateCard, ErrorBanner } from '../components/common/StateFeedback';
import { LightboxModal, type LightboxSlide } from '../components/gallery/LightboxModal';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { resolveMediaUrl } from '../services/api';
import { getEventById, getEventGallery } from '../services/events';
import type { EventGalleryItem, EventItem } from '../types/api';
import { formatEventDate, isSafeHttpUrl } from '../utils/formatters';

export default function EventDetails() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [extraGallery, setExtraGallery] = useState<EventGalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useDocumentTitle(
    loading ? 'Event Details' : event?.title ? event.title : error ? 'Event Details' : 'Event Not Found'
  );

  const loadDetails = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const eventData = await getEventById(id);
      setEvent(eventData);
      const numericId = Number(id);
      if (Number.isFinite(numericId)) {
        const galleryList = await getEventGallery(numericId).catch(() => []);
        setExtraGallery(galleryList);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load event details.');
      setEvent(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    void loadDetails();
  }, [loadDetails]);

  const combinedGallery = useMemo(() => {
    const map = new Map<number, EventGalleryItem>();
    for (const item of event?.gallery ?? []) {
      map.set(item.id, item);
    }
    for (const item of extraGallery) {
      if (!map.has(item.id)) {
        map.set(item.id, item);
      }
    }
    return Array.from(map.values());
  }, [event, extraGallery]);

  const lightboxSlides: LightboxSlide[] = useMemo(() => {
    return combinedGallery
      .map((item) => {
        const src = resolveMediaUrl(item.image_url) || resolveMediaUrl(item.image);
        if (!src) return null;
        return {
          id: item.id,
          src,
          title: item.alt || event?.title || 'Event Photograph',
          category: event?.category,
          date: event?.event_date,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);
  }, [combinedGallery, event]);

  if (loading) {
    return (
      <section className="mx-auto max-w-[1280px] px-4 pt-6 pb-14 sm:px-6 sm:pt-8 lg:px-8 animate-pulse">
        <div className="h-4 w-28 rounded bg-slate-100" />
        <div className="mt-5 h-10 w-2/3 rounded bg-slate-200" />
        <div className="mt-8 aspect-[16/9] w-full rounded-lg bg-slate-100" />
      </section>
    );
  }

  if (error) {
    return (
      <section className="mx-auto max-w-[1280px] px-4 pt-6 pb-14 sm:px-6 sm:pt-8 lg:px-8 space-y-6">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#2563EB]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Events
        </Link>
        <ErrorBanner message={error} onRetry={loadDetails} />
      </section>
    );
  }

  if (!event) {
    return (
      <section className="mx-auto max-w-[1280px] px-4 pt-6 pb-14 sm:px-6 sm:pt-8 lg:px-8 space-y-6">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#2563EB]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Events
        </Link>
        <EmptyStateCard
          title="Event not found"
          description="This event is no longer available."
        />
      </section>
    );
  }

  const bannerUrl = resolveMediaUrl(event.banner_url);
  const posterUrl = resolveMediaUrl(event.poster_url);
  const heroMedia = bannerUrl || posterUrl;
  const videoUrl = resolveMediaUrl(event.video_url);
  const canRegister =
    !event.is_past && event.registration_open && isSafeHttpUrl(event.registration_url);

  return (
    <article className="bg-white pt-6 pb-12 sm:pt-8 sm:pb-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <Link
          to="/events"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#5F6368] hover:text-[#142B45]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Events
        </Link>

        <header className="mt-5 max-w-3xl">
          <span className="text-xs font-semibold text-[#2563EB]">{event.category}</span>
          <h1 className="mt-2 text-3xl sm:text-5xl font-extrabold tracking-tight text-[#142B45] leading-tight">
            {event.title}
          </h1>
          <p className="mt-3 text-sm text-[#5F6368] tabular-nums">
            {formatEventDate(event.event_date)} · {event.time || 'Time TBA'} ·{' '}
            {event.location || 'Location TBA'}
          </p>
        </header>

        {/* Full-Width Video or Hero Image */}
        {(videoUrl || heroMedia) && (
          <div className="mt-8 overflow-hidden rounded-lg border border-[#E8EAED] bg-[#F8F9FA]">
            {videoUrl ? (
              <video
                src={videoUrl}
                poster={heroMedia ?? undefined}
                controls
                playsInline
                preload="metadata"
                className="aspect-[16/9] w-full bg-black object-cover"
              />
            ) : (
              <MediaFrame
                src={heroMedia}
                alt={event.title}
                aspectClassName="aspect-[16/9]"
                className="border-0"
              />
            )}
          </div>
        )}

        <div className="mt-12 grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8 space-y-10">
            <div className="max-w-prose whitespace-pre-line text-base text-[#5F6368] leading-relaxed">
              {event.description}
            </div>

            {event.achievements && (
              <div className="rounded-lg border border-[#E8EAED] bg-[#F8F9FA] p-6">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                  Outcomes
                </h2>
                <p className="mt-2 text-base font-medium text-[#142B45] leading-relaxed">
                  {event.achievements}
                </p>
              </div>
            )}

            {combinedGallery.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-[#142B45]">Photography</h2>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {combinedGallery.map((photo) => {
                    const src =
                      resolveMediaUrl(photo.image_url) || resolveMediaUrl(photo.image);
                    const slideIdx = lightboxSlides.findIndex((s) => s.id === photo.id);
                    return (
                      <button
                        key={photo.id}
                        type="button"
                        onClick={() => {
                          if (slideIdx >= 0) setLightboxIndex(slideIdx);
                        }}
                        className="group overflow-hidden rounded-lg border border-[#E8EAED] text-left cursor-pointer"
                      >
                        <MediaFrame
                          src={src}
                          alt={photo.alt || event.title}
                          aspectClassName="aspect-[4/3]"
                          className="border-0"
                          imgClassName="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {event.testimonials && event.testimonials.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-[#142B45]">Reflections</h2>
                <div className="mt-5 grid gap-5 sm:grid-cols-2">
                  {event.testimonials.map((t) => {
                    const avatar = resolveMediaUrl(t.avatar_url);
                    return (
                      <figure
                        key={t.id}
                        className="flex flex-col justify-between rounded-xl border border-[#E8EAED] bg-[#FAFBFD] p-6"
                      >
                        <div>
                          <span
                            aria-hidden="true"
                            className="block font-[var(--font-serif)] text-3xl leading-none text-[#2563EB]/35 select-none"
                          >
                            &ldquo;
                          </span>
                          <blockquote className="mt-1.5 font-[var(--font-serif)] text-base text-[#142B45] leading-[1.7]">
                            {t.comment}
                          </blockquote>
                        </div>
                        <figcaption className="mt-5 flex items-center gap-3 border-t border-[#EEEEEE] pt-4">
                          {avatar ? (
                            <img
                              src={avatar}
                              alt={t.name}
                              referrerPolicy="no-referrer"
                              className="h-10 w-10 rounded-full object-cover ring-1 ring-[#E8EAED] shrink-0"
                            />
                          ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#142B45] text-xs font-bold tracking-wider text-white">
                              {t.name.slice(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold text-[#142B45]">
                              {t.name}
                            </div>
                            {t.role && (
                              <div className="truncate text-xs font-medium text-[#5F6368]">
                                {t.role}
                              </div>
                            )}
                          </div>
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <aside className="lg:col-span-4 space-y-6">
            <div className="rounded-lg border border-[#E8EAED] bg-[#F8F9FA] p-6">
              <dl className="divide-y divide-[#E8EAED] text-sm">
                <div className="flex items-start gap-3 pb-3.5">
                  <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#5F6368]">Date</dt>
                    <dd className="font-semibold text-[#142B45]">
                      {formatEventDate(event.event_date)}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3 py-3.5">
                  <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#5F6368]">Time</dt>
                    <dd className="font-semibold text-[#142B45]">{event.time || 'TBA'}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3 pt-3.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" aria-hidden="true" />
                  <div>
                    <dt className="text-xs text-[#5F6368]">Location</dt>
                    <dd className="font-semibold text-[#142B45]">{event.location || 'TBA'}</dd>
                  </div>
                </div>
              </dl>

              {canRegister && (
                <a
                  href={event.registration_url!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#142B45] transition-colors"
                >
                  Register
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              )}
            </div>

            {posterUrl && bannerUrl && posterUrl !== bannerUrl && (
              <div className="overflow-hidden rounded-lg border border-[#E8EAED]">
                <MediaFrame
                  src={posterUrl}
                  alt={`${event.title} poster`}
                  aspectClassName="aspect-[3/4]"
                  className="border-0"
                />
              </div>
            )}
          </aside>
        </div>
      </div>

      <LightboxModal
        slides={lightboxSlides}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </article>
  );
}
