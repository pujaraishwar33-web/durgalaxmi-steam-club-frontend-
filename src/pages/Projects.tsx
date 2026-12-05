import { ArrowRight, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MediaFrame } from '../components/common/MediaFrame';
import { EmptyStateCard, ErrorBanner } from '../components/common/StateFeedback';
import { GalleryCard } from '../components/gallery/GalleryCard';
import { LightboxModal, type LightboxSlide } from '../components/gallery/LightboxModal';
import { resolveMediaUrl } from '../services/api';
import { getEvents } from '../services/events';
import { getGalleryItems } from '../services/gallery';
import type { EventItem, GalleryItem } from '../types/api';
import { formatEventDate, formatShortDate } from '../utils/formatters';

type ProjectStage = 'all' | 'new' | 'working' | 'past';

const PROJECT_CATEGORIES = new Set([
  'robotics',
  'engineering',
  'coding',
  'ai',
  'science fair',
  'exhibition',
  'hackathon',
]);

function getEventMedia(item: EventItem): string | null {
  return (
    resolveMediaUrl(item.banner_url) ||
    resolveMediaUrl(item.poster_url) ||
    resolveMediaUrl(item.gallery?.[0]?.image_url) ||
    resolveMediaUrl(item.gallery?.[0]?.image)
  );
}

function getProjectStage(item: EventItem): Exclude<ProjectStage, 'all'> {
  if (item.is_past) return 'past';
  const eventMs = Date.parse(item.event_date);
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  if (item.featured || (Number.isFinite(eventMs) && eventMs <= startOfToday.getTime())) {
    return 'working';
  }
  return 'new';
}

function getProjectStageLabel(stage: Exclude<ProjectStage, 'all'>): string {
  if (stage === 'new') return 'New Project';
  if (stage === 'working') return 'Working Project';
  return 'Past Project';
}

export default function Projects() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [stage, setStage] = useState<ProjectStage>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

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

  const baseEvents = projectEvents.length > 0 ? projectEvents : events;

  const categories = useMemo(() => {
    const present = Array.from(
      new Set(baseEvents.map((e) => e.category?.trim()).filter(Boolean))
    );
    return ['All', ...present];
  }, [baseEvents]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return baseEvents.filter((evt) => {
      if (stage !== 'all' && getProjectStage(evt) !== stage) return false;
      const matchesCat =
        selectedCategory === 'All' ||
        evt.category.toLowerCase() === selectedCategory.toLowerCase();
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        evt.title.toLowerCase().includes(q) ||
        evt.description.toLowerCase().includes(q) ||
        (evt.achievements || '').toLowerCase().includes(q) ||
        evt.category.toLowerCase().includes(q)
      );
    });
  }, [baseEvents, stage, selectedCategory, searchQuery]);

  const leadProject = filteredProjects[0] ?? null;
  const secondaryProjects = filteredProjects.slice(1, 4);
  const archiveProjects = filteredProjects.slice(4);

  const lightboxSlides: LightboxSlide[] = useMemo(
    () =>
      gallery
        .slice(0, 6)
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
    [gallery]
  );

  return (
    <section className="bg-white pt-6 pb-16 sm:pt-8 sm:pb-24">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        {/* NASA-Style Editorial Masthead */}
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#0B0D12]">
              Projects
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#475467]">
              New projects, active working builds, and past technical showcases from club records.
            </p>
          </div>

          <Link
            to="/contact?subject=Student%20Project%20Inquiry"
            className="inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-[#0B0D12] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#0B0D12] transition-colors hover:bg-[#0B0D12] hover:text-white whitespace-nowrap shrink-0"
          >
            Propose a Project
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Hairline Stage & Category Filter Rule */}
        <div className="mt-7 flex flex-col gap-4 border-y border-[#0B0D12]/15 py-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div
              role="group"
              aria-label="Filter projects by stage"
              className="flex flex-wrap items-center gap-2"
            >
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'new', label: 'New Project' },
                  { id: 'working', label: 'Working Project' },
                  { id: 'past', label: 'Past Projects' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStage(tab.id)}
                  className={`px-4 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap cursor-pointer ${
                    stage === tab.id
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
                placeholder="Search projects..."
                aria-label="Search projects"
                className="w-full border border-[#D0D5DD] bg-white py-2 pl-9 pr-3 text-sm text-[#0B0D12] placeholder:text-[#667085] focus:border-[#105BD8] focus:outline-none"
              />
            </div>
          </div>

          {categories.length > 1 && (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Categories">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    selectedCategory === cat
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
            <ErrorBanner message={error} onRetry={loadProjectsData} />
          ) : !leadProject && gallery.length === 0 ? (
            <EmptyStateCard
              title="No project records found"
              description="No matching new, working, or past projects are currently published in the backend."
              action={
                searchQuery || selectedCategory !== 'All' || stage !== 'all' ? (
                  <button
                    type="button"
                    onClick={() => {
                      setStage('all');
                      setSelectedCategory('All');
                      setSearchQuery('');
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0D12] px-5 py-2 text-xs font-semibold text-white hover:bg-[#105BD8] cursor-pointer"
                  >
                    Reset Filters
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <Link
                    to="/contact?subject=Student%20Project%20Inquiry"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0D12] px-5 py-2 text-xs font-semibold text-white hover:bg-[#105BD8] transition-colors"
                  >
                    Propose a Project
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )
              }
            />
          ) : !leadProject ? (
            <EmptyStateCard
              title="No matching projects in this stage"
              description="Try switching between New Project, Working Project, and Past Projects."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setStage('all');
                    setSelectedCategory('All');
                    setSearchQuery('');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0D12] px-5 py-2 text-xs font-semibold text-white hover:bg-[#105BD8] cursor-pointer"
                >
                  Show All Projects
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              }
            />
          ) : (
            <div className="space-y-14">
              {/* 1. Lead Project Split */}
              <article className="grid gap-8 lg:grid-cols-12 lg:items-center border-b border-[#E5E7EB] pb-12">
                <Link
                  to={`/events/${leadProject.id}`}
                  className="group lg:col-span-7 block overflow-hidden bg-[#0F172A]"
                >
                  <MediaFrame
                    src={getEventMedia(leadProject)}
                    alt={leadProject.title}
                    aspectClassName="aspect-[16/10]"
                    className="border-0 rounded-none"
                    imgClassName="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    fallbackLabel={leadProject.title}
                  />
                </Link>

                <div className="lg:col-span-5 flex flex-col justify-center">
                  <div className="flex items-center gap-2 font-[var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#105BD8]">
                    <span>{getProjectStageLabel(getProjectStage(leadProject))}</span>
                    <span aria-hidden="true">/</span>
                    <span>{leadProject.category}</span>
                  </div>

                  <h2 className="mt-3 text-2xl sm:text-3xl lg:text-[2.15rem] font-extrabold tracking-tight text-[#0B0D12] leading-[1.14]">
                    <Link
                      to={`/events/${leadProject.id}`}
                      className="hover:text-[#105BD8] transition-colors"
                    >
                      {leadProject.title}
                    </Link>
                  </h2>

                  <p className="mt-3 font-[var(--font-mono)] text-xs text-[#667085] tabular-nums">
                    {formatEventDate(leadProject.event_date)} ·{' '}
                    {leadProject.location || 'Campus'}
                  </p>

                  <p className="mt-4 line-clamp-4 text-sm sm:text-base text-[#475467] leading-relaxed">
                    {leadProject.achievements || leadProject.description}
                  </p>

                  <div className="mt-6">
                    <Link
                      to={`/events/${leadProject.id}`}
                      className="inline-flex items-center gap-2 rounded-full bg-[#0B0D12] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#105BD8]"
                    >
                      View Project
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>

              {/* 2. Featured Builds Grid (3 Columns) */}
              {secondaryProjects.length > 0 && (
                <div className="border-b border-[#E5E7EB] pb-12">
                  <h2 className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#475467]">
                    Featured Builds &amp; Programs
                  </h2>
                  <div className="mt-6 grid gap-8 md:grid-cols-3">
                    {secondaryProjects.map((evt) => (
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
                          <span className="text-[#105BD8] font-semibold">
                            {getProjectStageLabel(getProjectStage(evt))}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{evt.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatShortDate(evt.event_date)}</span>
                        </div>
                        <h3 className="mt-2 text-lg font-extrabold text-[#0B0D12] leading-snug group-hover:text-[#105BD8] transition-colors">
                          <Link to={`/events/${evt.id}`}>{evt.title}</Link>
                        </h3>
                        <p className="mt-2 line-clamp-2 text-sm text-[#475467] leading-relaxed">
                          {evt.achievements || evt.description}
                        </p>
                        <div className="mt-auto pt-4">
                          <Link
                            to={`/events/${evt.id}`}
                            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B0D12] hover:text-[#105BD8] transition-colors"
                          >
                            View Project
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

              {/* 3. More Projects Chronological Feed */}
              {archiveProjects.length > 0 && (
                <div className="border-b border-[#E5E7EB] pb-12">
                  <h2 className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#475467]">
                    More Technical Programs
                  </h2>
                  <div className="mt-4 divide-y divide-[#E5E7EB]">
                    {archiveProjects.map((evt) => (
                      <article
                        key={evt.id}
                        className="group grid gap-5 py-7 lg:grid-cols-12 lg:items-center"
                      >
                        <div className="lg:col-span-3 space-y-1 font-[var(--font-mono)] text-xs text-[#667085] tabular-nums">
                          <div className="font-semibold uppercase tracking-wider text-[#105BD8]">
                            {getProjectStageLabel(getProjectStage(evt))}
                          </div>
                          <div>{evt.category}</div>
                          <div>{formatEventDate(evt.event_date)}</div>
                        </div>

                        <div className="lg:col-span-6">
                          <h3 className="text-xl font-extrabold text-[#0B0D12] leading-snug group-hover:text-[#105BD8] transition-colors">
                            <Link to={`/events/${evt.id}`}>{evt.title}</Link>
                          </h3>
                          <p className="mt-2 line-clamp-2 text-sm text-[#475467] leading-relaxed">
                            {evt.achievements || evt.description}
                          </p>
                          <Link
                            to={`/events/${evt.id}`}
                            className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B0D12] hover:text-[#105BD8] transition-colors"
                          >
                            View Project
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

              {/* 4. Project Photography */}
              {gallery.length > 0 && (
                <div>
                  <h2 className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#475467]">
                    Project Photography
                  </h2>
                  <div className="mt-6 grid gap-6 md:grid-cols-2 lg:gap-8">
                    {gallery.slice(0, 6).map((item) => {
                      const src = resolveMediaUrl(item.image);
                      const slideIdx = lightboxSlides.findIndex((s) => s.id === item.id);
                      if (!src) return null;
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
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <LightboxModal
        slides={lightboxSlides}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </section>
  );
}
