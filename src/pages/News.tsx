import { ArrowRight, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MediaFrame } from '../components/common/MediaFrame';
import { EmptyStateCard, ErrorBanner } from '../components/common/StateFeedback';
import { resolveMediaUrl } from '../services/api';
import { getEvents } from '../services/events';
import type { EventItem } from '../types/api';
import { formatEventDate, formatShortDate } from '../utils/formatters';

type NewsFilter = 'all' | 'featured' | 'outcomes';

function getEventMedia(item: EventItem): string | null {
  return (
    resolveMediaUrl(item.banner_url) ||
    resolveMediaUrl(item.poster_url) ||
    resolveMediaUrl(item.gallery?.[0]?.image_url) ||
    resolveMediaUrl(item.gallery?.[0]?.image)
  );
}

export default function News() {
  const [items, setItems] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<NewsFilter>('all');
  const [query, setQuery] = useState('');

  const loadNews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getEvents();
      const sorted = [...data].sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        return new Date(b.event_date).getTime() - new Date(a.event_date).getTime();
      });
      setItems(sorted);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load news releases from the backend.'
      );
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadNews();
  }, [loadNews]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'featured' && !item.featured) return false;
      if (filter === 'outcomes' && !item.achievements?.trim() && !item.is_past) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        (item.achievements || '').toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });
  }, [items, filter, query]);

  const leadStory = filteredItems[0] ?? null;
  const secondaryStories = filteredItems.slice(1, 4);
  const dispatchFeed = filteredItems.slice(4);

  return (
    <section className="bg-white pt-6 pb-16 sm:pt-8 sm:pb-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* NASA-Style Editorial Newsroom Masthead */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0B0D12]">
              News &amp; Releases
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#475467]">
              Official dispatches, program outcomes, and club announcements from campus.
            </p>
          </div>

          <Link
            to="/events"
            className="inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-[#0B0D12] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#0B0D12] transition-colors hover:bg-[#0B0D12] hover:text-white whitespace-nowrap shrink-0"
          >
            All Events
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Hairline Filter & Search Rule */}
        <div className="mt-7 flex flex-col gap-4 border-y border-[#0B0D12]/15 py-4 md:flex-row md:items-center md:justify-between">
          <div role="group" aria-label="Filter news releases" className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All Releases' },
                { id: 'featured', label: 'Featured' },
                { id: 'outcomes', label: 'Reports & Outcomes' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                  filter === tab.id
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
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search releases..."
              aria-label="Search releases"
              className="w-full border border-[#D0D5DD] bg-white py-2 pl-9 pr-3 text-sm text-[#0B0D12] placeholder:text-[#667085] focus:border-[#105BD8] focus:outline-none"
            />
          </div>
        </div>

        {/* Editorial Content */}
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
            <ErrorBanner message={error} onRetry={loadNews} />
          ) : !leadStory ? (
            <EmptyStateCard
              title="No news releases published yet"
              description="Official announcements and program reports from the Django backend will appear here."
              action={
                (query || filter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilter('all');
                      setQuery('');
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
              {/* 1. NASA-Style Lead Release */}
              <article className="grid gap-8 lg:grid-cols-12 lg:items-center border-b border-[#E5E7EB] pb-12">
                <Link
                  to={`/events/${leadStory.id}`}
                  className="group lg:col-span-7 block overflow-hidden bg-[#0F172A]"
                >
                  <MediaFrame
                    src={getEventMedia(leadStory)}
                    alt={leadStory.title}
                    aspectClassName="aspect-[16/10]"
                    className="border-0 rounded-none"
                    imgClassName="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    fallbackLabel={leadStory.title}
                  />
                </Link>

                <div className="lg:col-span-5 flex flex-col justify-center">
                  <div className="flex items-center gap-2 font-[var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#105BD8]">
                    <span>{leadStory.featured ? 'Featured Release' : 'News Release'}</span>
                    <span aria-hidden="true">/</span>
                    <span>{leadStory.category}</span>
                  </div>

                  <h2 className="mt-3 text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold tracking-tight text-[#0B0D12] leading-[1.14]">
                    <Link
                      to={`/events/${leadStory.id}`}
                      className="hover:text-[#105BD8] transition-colors"
                    >
                      {leadStory.title}
                    </Link>
                  </h2>

                  <p className="mt-3 font-[var(--font-mono)] text-xs text-[#667085] tabular-nums">
                    {formatEventDate(leadStory.event_date)} · {leadStory.location || 'Campus'}
                  </p>

                  <p className="mt-4 line-clamp-4 text-sm sm:text-base text-[#475467] leading-relaxed">
                    {leadStory.achievements || leadStory.description}
                  </p>

                  <div className="mt-6">
                    <Link
                      to={`/events/${leadStory.id}`}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0B0D12] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#105BD8]"
                    >
                      Read Release
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>

              {/* 2. Top Stories 3-Column Sharp Grid */}
              {secondaryStories.length > 0 && (
                <div className="border-b border-[#E5E7EB] pb-12">
                  <h2 className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#475467]">
                    Featured Dispatches
                  </h2>
                  <div className="mt-6 grid gap-8 md:grid-cols-3">
                    {secondaryStories.map((story) => (
                      <article key={story.id} className="group flex flex-col">
                        <Link
                          to={`/events/${story.id}`}
                          className="block overflow-hidden bg-[#0F172A]"
                        >
                          <MediaFrame
                            src={getEventMedia(story)}
                            alt={story.title}
                            aspectClassName="aspect-[16/9]"
                            className="border-0 rounded-none"
                            imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            fallbackLabel={story.title}
                          />
                        </Link>
                        <div className="mt-4 flex items-center gap-2 font-[var(--font-mono)] text-[11px] font-medium uppercase tracking-wider text-[#667085] tabular-nums">
                          <span className="text-[#105BD8] font-semibold">{story.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatShortDate(story.event_date)}</span>
                        </div>
                        <h3 className="mt-2 text-lg font-extrabold text-[#0B0D12] leading-snug group-hover:text-[#105BD8] transition-colors">
                          <Link to={`/events/${story.id}`}>{story.title}</Link>
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm text-[#475467] leading-relaxed">
                          {story.achievements || story.description}
                        </p>
                        <div className="mt-auto pt-4">
                          <Link
                            to={`/events/${story.id}`}
                            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B0D12] hover:text-[#105BD8] transition-colors"
                          >
                            Read Release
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

              {/* 3. Chronological Releases Feed */}
              {dispatchFeed.length > 0 && (
                <div>
                  <h2 className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#475467]">
                    More News &amp; Archive
                  </h2>
                  <div className="mt-4 divide-y divide-[#E5E7EB]">
                    {dispatchFeed.map((story) => (
                      <article
                        key={story.id}
                        className="group grid gap-5 py-7 lg:grid-cols-12 lg:items-center"
                      >
                        <div className="lg:col-span-3 space-y-1 font-[var(--font-mono)] text-xs text-[#667085] tabular-nums">
                          <div className="font-semibold uppercase tracking-wider text-[#105BD8]">
                            {story.category}
                          </div>
                          <div>{formatEventDate(story.event_date)}</div>
                        </div>

                        <div className="lg:col-span-6">
                          <h3 className="text-xl font-extrabold text-[#0B0D12] leading-snug group-hover:text-[#105BD8] transition-colors">
                            <Link to={`/events/${story.id}`}>{story.title}</Link>
                          </h3>
                          <p className="mt-2 line-clamp-2 text-sm text-[#475467] leading-relaxed">
                            {story.achievements || story.description}
                          </p>
                          <Link
                            to={`/events/${story.id}`}
                            className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B0D12] hover:text-[#105BD8] transition-colors"
                          >
                            Read Release
                            <ArrowRight
                              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </Link>
                        </div>

                        <Link
                          to={`/events/${story.id}`}
                          className="lg:col-span-3 block overflow-hidden bg-[#0F172A]"
                        >
                          <MediaFrame
                            src={getEventMedia(story)}
                            alt={story.title}
                            aspectClassName="aspect-[16/10]"
                            className="border-0 rounded-none"
                            imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            fallbackLabel={story.title}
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
