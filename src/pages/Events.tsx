import { ArrowRight, ExternalLink, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MediaFrame } from '../components/common/MediaFrame';
import { EmptyStateCard, ErrorBanner } from '../components/common/StateFeedback';
import { resolveMediaUrl } from '../services/api';
import {
  getEvents,
  getFeaturedEvent,
  getPastEvents,
  getUpcomingEvents,
} from '../services/events';
import type { EventItem } from '../types/api';
import { formatEventDate, formatShortDate, isSafeHttpUrl } from '../utils/formatters';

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

function getEventMedia(item: EventItem): string | null {
  return (
    resolveMediaUrl(item.banner_url) ||
    resolveMediaUrl(item.poster_url) ||
    resolveMediaUrl(item.gallery?.[0]?.image_url) ||
    resolveMediaUrl(item.gallery?.[0]?.image)
  );
}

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

  const leadEvent = filteredEvents[0] ?? null;
  const secondaryEvents = filteredEvents.slice(1, 4);
  const archiveFeed = filteredEvents.slice(4);

  return (
    <section className="bg-white pt-6 pb-16 sm:pt-8 sm:pb-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* NASA-Style Editorial Masthead */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0B0D12]">
              Events
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#475467]">
              Featured, upcoming, and past club programs from the Durgalaxmi STEAM Club archive.
            </p>
          </div>

          <Link
            to="/news"
            className="inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-[#0B0D12] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#0B0D12] transition-colors hover:bg-[#0B0D12] hover:text-white whitespace-nowrap shrink-0"
          >
            All News
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Hairline Filter & Search Rule */}
        <div className="mt-7 flex flex-col gap-4 border-y border-[#0B0D12]/15 py-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div
              role="group"
              aria-label="Filter events"
              className="flex flex-wrap items-center gap-2"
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
                  className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                    scope === tab.id
                      ? 'bg-[#0B0D12] text-white'
                      : 'bg-[#F3F4F6] text-[#475467] hover:text-[#0B0D12]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events..."
                aria-label="Search events"
                className="w-full border border-[#D0D5DD] bg-white py-2 pl-9 pr-3 text-sm text-[#0B0D12] placeholder:text-[#667085] focus:border-[#105BD8] focus:outline-none"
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
                  className={`px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    category === cat
                      ? 'bg-[#105BD8] text-white'
                      : 'bg-[#F3F4F6] text-[#475467] hover:text-[#0B0D12]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* NASA-Style Editorial Events Content */}
        <div className="mt-10">
          {loading ? (
            <div className="space-y-10 animate-pulse">
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-7 aspect-[16/10] bg-slate-100" />
                <div className="lg:col-span-5 space-y-4 py-4">
                  <div className="h-3 w-32 bg-slate-200" />
                  <div className="h-8 w-4/5 bg-slate-200" />
                  <div className="h-4 w-full bg-slate-100" />
                  <div className="h-4 w-2/3 bg-slate-100" />
                </div>
              </div>
              <div className="grid gap-8 md:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="space-y-3">
                    <div className="aspect-[16/9] bg-slate-100" />
                    <div className="h-5 w-3/4 bg-slate-200" />
                  </div>
                ))}
              </div>
            </div>
          ) : error ? (
            <ErrorBanner message={error} onRetry={loadDirectory} />
          ) : !leadEvent ? (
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
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0D12] px-5 py-2 text-xs font-semibold text-white hover:bg-[#105BD8] cursor-pointer"
                  >
                    Reset Filters
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )
              }
            />
          ) : (
            <div className="space-y-14">
              {/* 1. Lead Event Split */}
              <article className="grid gap-8 lg:grid-cols-12 lg:items-center border-b border-[#E5E7EB] pb-12">
                <Link
                  to={`/events/${leadEvent.id}`}
                  className="group lg:col-span-7 block overflow-hidden bg-[#0F172A]"
                >
                  <MediaFrame
                    src={getEventMedia(leadEvent)}
                    alt={leadEvent.title}
                    aspectClassName="aspect-[16/10]"
                    className="border-0 rounded-none"
                    imgClassName="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    fallbackLabel={leadEvent.title}
                  />
                </Link>

                <div className="lg:col-span-5 flex flex-col justify-center">
                  <div className="flex items-center gap-2 font-[var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#105BD8]">
                    <span>{leadEvent.is_past ? 'Past Program' : 'Upcoming Program'}</span>
                    <span aria-hidden="true">/</span>
                    <span>{leadEvent.category}</span>
                  </div>

                  <h2 className="mt-3 text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold tracking-tight text-[#0B0D12] leading-[1.14]">
                    <Link
                      to={`/events/${leadEvent.id}`}
                      className="hover:text-[#105BD8] transition-colors"
                    >
                      {leadEvent.title}
                    </Link>
                  </h2>

                  <p className="mt-3 font-[var(--font-mono)] text-xs text-[#667085] tabular-nums">
                    {formatEventDate(leadEvent.event_date)} · {leadEvent.time || 'Time TBA'} ·{' '}
                    {leadEvent.location || 'Campus'}
                  </p>

                  <p className="mt-4 line-clamp-4 text-sm sm:text-base text-[#475467] leading-relaxed">
                    {leadEvent.description}
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-3">
                    <Link
                      to={`/events/${leadEvent.id}`}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0B0D12] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#105BD8]"
                    >
                      View Event
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>

                    {!leadEvent.is_past &&
                      leadEvent.registration_open &&
                      isSafeHttpUrl(leadEvent.registration_url) && (
                        <a
                          href={leadEvent.registration_url!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#105BD8] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#105BD8] transition-colors hover:bg-[#105BD8] hover:text-white"
                        >
                          Register
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      )}
                  </div>
                </div>
              </article>

              {/* 2. Featured Grid (3 Columns) */}
              {secondaryEvents.length > 0 && (
                <div className="border-b border-[#E5E7EB] pb-12">
                  <h2 className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#475467]">
                    Program Highlights
                  </h2>
                  <div className="mt-6 grid gap-8 md:grid-cols-3">
                    {secondaryEvents.map((evt) => (
                      <article key={evt.id} className="group flex flex-col">
                        <Link
                          to={`/events/${evt.id}`}
                          className="block overflow-hidden bg-[#0F172A]"
                        >
                          <MediaFrame
                            src={getEventMedia(evt)}
                            alt={evt.title}
                            aspectClassName="aspect-[16/9]"
                            className="border-0 rounded-none"
                            imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            fallbackLabel={evt.title}
                          />
                        </Link>
                        <div className="mt-4 flex items-center gap-2 font-[var(--font-mono)] text-[11px] font-medium uppercase tracking-wider text-[#667085] tabular-nums">
                          <span className="text-[#105BD8] font-semibold">{evt.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatShortDate(evt.event_date)}</span>
                        </div>
                        <h3 className="mt-2 text-lg font-extrabold text-[#0B0D12] leading-snug group-hover:text-[#105BD8] transition-colors">
                          <Link to={`/events/${evt.id}`}>{evt.title}</Link>
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm text-[#475467] leading-relaxed">
                          {evt.description}
                        </p>
                        <div className="mt-auto pt-4">
                          <Link
                            to={`/events/${evt.id}`}
                            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B0D12] hover:text-[#105BD8] transition-colors"
                          >
                            View Event
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {/* 3. Chronological Events List */}
              {archiveFeed.length > 0 && (
                <div>
                  <h2 className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#475467]">
                    More Programs &amp; Schedule
                  </h2>
                  <div className="mt-4 divide-y divide-[#E5E7EB]">
                    {archiveFeed.map((evt) => (
                      <article
                        key={evt.id}
                        className="group grid gap-5 py-7 lg:grid-cols-12 lg:items-center"
                      >
                        <div className="lg:col-span-3 space-y-1 font-[var(--font-mono)] text-xs text-[#667085] tabular-nums">
                          <div className="font-semibold uppercase tracking-wider text-[#105BD8]">
                            {evt.category}
                          </div>
                          <div>{formatEventDate(evt.event_date)}</div>
                          <div>{evt.location || 'Campus'}</div>
                        </div>

                        <div className="lg:col-span-6">
                          <h3 className="text-xl font-extrabold text-[#0B0D12] leading-snug group-hover:text-[#105BD8] transition-colors">
                            <Link to={`/events/${evt.id}`}>{evt.title}</Link>
                          </h3>
                          <p className="mt-2 line-clamp-2 text-sm text-[#475467] leading-relaxed">
                            {evt.description}
                          </p>
                          <Link
                            to={`/events/${evt.id}`}
                            className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B0D12] hover:text-[#105BD8] transition-colors"
                          >
                            View Event
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>

                        <Link
                          to={`/events/${evt.id}`}
                          className="lg:col-span-3 block overflow-hidden bg-[#0F172A]"
                        >
                          <MediaFrame
                            src={getEventMedia(evt)}
                            alt={evt.title}
                            aspectClassName="aspect-[16/10]"
                            className="border-0 rounded-none"
                            imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            fallbackLabel={evt.title}
                          />
                        </Link>
                      </article>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
