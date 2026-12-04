import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EventCard } from '../components/events/EventCard';
import {
  EmptyStateCard,
  ErrorBanner,
  EventCardSkeleton,
} from '../components/common/StateFeedback';
import { getEvents } from '../services/events';
import { getGalleryItems } from '../services/gallery';
import { resolveMediaUrl } from '../services/api';
import type { EventItem, GalleryItem } from '../types/api';

const PROJECT_CATEGORIES = new Set([
  'robotics',
  'engineering',
  'coding',
  'ai',
  'science fair',
  'exhibition',
  'hackathon',
]);

export default function Projects() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjectsData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [evtList, galList] = await Promise.all([
        getEvents(),
        getGalleryItems().catch(() => [] as GalleryItem[]),
      ]);
      setEvents(evtList);
      setGallery(galList);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load project activities from the club backend.'
      );
      setEvents([]);
      setGallery([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjectsData();
  }, [loadProjectsData]);

  const projectEvents = useMemo(
    () =>
      events.filter((e) => PROJECT_CATEGORIES.has((e.category || '').trim().toLowerCase())),
    [events]
  );

  const visibleEvents = projectEvents.length > 0 ? projectEvents : events;

  return (
    <div className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#142B45]">
            Projects
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#5F6368]">
            Student builds, exhibitions, and technical programs sourced directly from club
            records.
          </p>
        </div>

        <div className="mt-10">
          {loading ? (
            <EventCardSkeleton count={3} />
          ) : error ? (
            <ErrorBanner message={error} onRetry={loadProjectsData} />
          ) : visibleEvents.length === 0 && gallery.length === 0 ? (
            <EmptyStateCard
              title="No project records published yet"
              description="The Django backend currently exposes Events and Gallery endpoints. Verified student project activities will appear here once published."
              action={
                <Link
                  to="/contact?subject=Student%20Project%20Inquiry"
                  className="rounded-full bg-[#142B45] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors"
                >
                  Propose a Project
                </Link>
              }
            />
          ) : (
            <div className="space-y-14">
              {visibleEvents.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {visibleEvents.map((evt) => (
                    <EventCard key={evt.id} event={evt} />
                  ))}
                </div>
              )}

              {gallery.length > 0 && (
                <div>
                  <h2 className="text-xl font-bold text-[#142B45]">Project Photography</h2>
                  <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {gallery.slice(0, 6).map((item) => {
                      const src = resolveMediaUrl(item.image);
                      if (!src) return null;
                      return (
                        <figure
                          key={item.id}
                          className="overflow-hidden rounded-lg border border-[#E8EAED] bg-white"
                        >
                          <img
                            src={src}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            loading="lazy"
                            className="aspect-[4/3] w-full object-cover"
                          />
                          <figcaption className="p-4 text-sm font-semibold text-[#142B45]">
                            {item.title}
                          </figcaption>
                        </figure>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
