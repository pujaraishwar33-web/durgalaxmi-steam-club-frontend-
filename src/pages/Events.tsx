import { Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { EventCard } from '../components/events/EventCard';
import {
  EmptyStateCard,
  ErrorBanner,
  EventCardSkeleton,
} from '../components/common/StateFeedback';
import {
  getEvents,
  getFeaturedEvent,
  getPastEvents,
  getUpcomingEvents,
} from '../services/events';
import type { EventItem } from '../types/api';

type EventScope = 'all' | 'upcoming' | 'featured' | 'past';

const CATEGORIES = [
  'All',
  'Workshop',
  'Competition',
  'Hackathon',
  'Science Fair',
  'Seminar',
  'Exhibition',
  'Training',
  'Robotics',
  'AI',
  'Coding',
  'Engineering',
  'Other',
];

export default function Events() {
  const [scope, setScope] = useState<EventScope>('all');
  const [category, setCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDirectory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let data: EventItem[] = [];
      if (scope === 'upcoming') {
        data = await getUpcomingEvents();
      } else if (scope === 'past') {
        data = await getPastEvents();
      } else if (scope === 'featured') {
        const list = await getEvents({ featured: true });
        if (list.length > 0) {
          data = list;
        } else {
          const single = await getFeaturedEvent();
          data = single ? [single] : [];
        }
      } else {
        data = await getEvents();
      }
      setEvents(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load events from the club backend.'
      );
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    void loadDirectory();
  }, [loadDirectory]);

  const availableCategories = useMemo(() => {
    const present = new Set(events.map((e) => e.category).filter(Boolean));
    if (present.size === 0) return [];
    return ['All', ...CATEGORIES.slice(1).filter((c) => present.has(c))];
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((evt) => {
      const matchesCategory =
        category === 'All' || evt.category.toLowerCase() === category.toLowerCase();
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        evt.title.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q) ||
        evt.location.toLowerCase().includes(q) ||
        evt.category.toLowerCase().includes(q)
      );
    });
  }, [events, category, searchQuery]);

  return (
    <div className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#142B45]">
            Events &amp; News
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#5F6368]">
            Featured, upcoming, and past club programs from the Durgalaxmi STEAM Club archive.
          </p>
        </div>

        {/* Clean Toolbar */}
        <div className="mt-10 flex flex-col gap-4 border-y border-[#EEEEEE] py-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div
              role="group"
              aria-label="Filter events"
              className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#F8F9FA] p-1 border border-[#E8EAED] self-start"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'upcoming', label: 'Upcoming' },
                  { id: 'featured', label: 'Featured' },
                  { id: 'past', label: 'Past' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setScope(tab.id);
                    setCategory('All');
                  }}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    scope === tab.id
                      ? 'bg-white text-[#142B45] shadow-xs'
                      : 'text-[#5F6368] hover:text-[#142B45]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5F6368]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events..."
                aria-label="Search events"
                className="w-full rounded-md border border-[#E8EAED] bg-white py-2 pl-9 pr-3 text-sm text-[#142B45] placeholder:text-[#5F6368]/70 focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          {availableCategories.length > 1 && (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Categories">
              {availableCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`rounded-full px-3.5 py-1 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    category === cat
                      ? 'bg-[#142B45] text-white'
                      : 'bg-[#F8F9FA] text-[#5F6368] hover:text-[#142B45]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-10">
          {loading ? (
            <EventCardSkeleton count={6} />
          ) : error ? (
            <ErrorBanner message={error} onRetry={loadDirectory} />
          ) : filteredEvents.length === 0 ? (
            <EmptyStateCard
              title="No events found"
              description="No matching club events are currently available from the backend."
              action={
                (searchQuery || category !== 'All' || scope !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setScope('all');
                      setCategory('All');
                      setSearchQuery('');
                    }}
                    className="rounded-full bg-[#142B45] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2563EB] cursor-pointer"
                  >
                    Reset Filters
                  </button>
                )
              }
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredEvents.map((evt) => (
                <EventCard key={evt.id} event={evt} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
