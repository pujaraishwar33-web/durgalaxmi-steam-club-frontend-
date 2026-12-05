import { ArrowRight, ExternalLink, Search } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MediaFrame } from '../components/common/MediaFrame';
import { EmptyStateCard, ErrorBanner } from '../components/common/StateFeedback';
import { getProjects } from '../services/siteContent';
import type { Project, ProjectStage } from '../types/api';
import { formatShortDate, isSafeHttpUrl } from '../utils/formatters';

const STAGES: { id: 'all' | ProjectStage; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'new', label: 'New Projects' },
  { id: 'in_progress', label: 'In Progress' },
  { id: 'completed', label: 'Completed' },
];

function stageLabel(stage: ProjectStage): string {
  if (stage === 'in_progress') return 'In Progress';
  if (stage === 'completed') return 'Completed Project';
  return 'New Project';
}

function ProjectLinks({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Link
        to={`/projects/${project.slug}`}
        className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0B0D12] hover:text-[#105BD8]"
      >
        View Project <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </Link>
      {isSafeHttpUrl(project.demo_url) && (
        <a
          href={project.demo_url!}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475467] hover:text-[#105BD8]"
        >
          Live Demo <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      )}
    </div>
  );
}

export default function Projects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [stage, setStage] = useState<'all' | ProjectStage>('all');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProjects(await getProjects());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load projects from the club backend.'
      );
      setProjects([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(projects.map((item) => item.category).filter(Boolean)))],
    [projects]
  );

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return projects.filter((project) => {
      if (stage !== 'all' && project.stage !== stage) return false;
      if (
        selectedCategory !== 'All' &&
        project.category.toLowerCase() !== selectedCategory.toLowerCase()
      ) return false;
      if (!query) return true;
      return [
        project.title,
        project.summary,
        project.description,
        project.category,
        project.technologies,
        project.team_members,
      ].some((value) => (value || '').toLowerCase().includes(query));
    });
  }, [projects, stage, selectedCategory, searchQuery]);

  const leadProject = filteredProjects[0] ?? null;
  const remainingProjects = filteredProjects.slice(1);

  return (
    <section className="bg-white pt-8 pb-20 sm:pt-12">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 border-b border-[#E5E7EB] pb-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <p className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#105BD8]">
              Student Innovation
            </p>
            <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-[#0B0D12] sm:text-5xl">
              Projects
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#475467] sm:text-lg">
              Explore ideas, experiments, and technologies built by the Durgalaxmi STEAM Club community.
            </p>
          </div>
          <Link
            to="/contact?subject=Student%20Project%20Inquiry"
            className="inline-flex items-center gap-2 self-start rounded-full border border-[#0B0D12] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B0D12] transition-colors hover:bg-[#0B0D12] hover:text-white md:self-auto"
          >
            Propose a Project <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 flex flex-col gap-4 border-b border-[#E5E7EB] pb-5">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by project stage">
              {STAGES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStage(item.id)}
                  aria-pressed={stage === item.id}
                  className={`px-4 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                    stage === item.id
                      ? 'bg-[#0B0D12] text-white'
                      : 'bg-[#F3F4F6] text-[#475467] hover:text-[#0B0D12]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <label className="relative block w-full md:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#667085]" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search projects..."
                className="w-full border border-[#D0D5DD] bg-white py-2 pl-9 pr-3 text-sm text-[#0B0D12] placeholder:text-[#667085] focus:border-[#105BD8] focus:outline-none"
              />
            </label>
          </div>

          {categories.length > 1 && (
            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by project category">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  aria-pressed={selectedCategory === category}
                  className={`px-3 py-1.5 text-xs font-semibold transition-colors ${
                    selectedCategory === category
                      ? 'bg-[#105BD8] text-white'
                      : 'bg-[#F3F4F6] text-[#475467] hover:text-[#0B0D12]'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-10">
          {loading ? (
            <div className="grid gap-8 lg:grid-cols-12 animate-pulse">
              <div className="lg:col-span-7 aspect-[16/10] bg-slate-100" />
              <div className="lg:col-span-5 space-y-4 py-4">
                <div className="h-3 w-32 bg-slate-200" />
                <div className="h-8 w-4/5 bg-slate-200" />
                <div className="h-4 w-full bg-slate-100" />
                <div className="h-4 w-2/3 bg-slate-100" />
              </div>
            </div>
          ) : error ? (
            <ErrorBanner message={error} onRetry={loadProjects} />
          ) : !leadProject ? (
            <EmptyStateCard
              title="No projects published yet"
              description="Approved and active student projects will appear here when they are added through the website administration."
              action={
                <Link
                  to="/contact?subject=Student%20Project%20Inquiry"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0B0D12] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#105BD8]"
                >
                  Propose a Project <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              }
            />
          ) : (
            <div className="space-y-14">
              <article className="grid gap-8 border-b border-[#E5E7EB] pb-12 lg:grid-cols-12 lg:items-center">
                <Link
                  to={`/projects/${leadProject.slug}`}
                  className="group block overflow-hidden bg-[#0F172A] lg:col-span-7"
                >
                  <MediaFrame
                    src={leadProject.cover_image_url}
                    alt={leadProject.title}
                    aspectClassName="aspect-[16/10]"
                    className="rounded-none border-0"
                    imgClassName="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                    fallbackLabel={leadProject.title}
                  />
                </Link>
                <div className="flex flex-col justify-center lg:col-span-5">
                  <div className="flex items-center gap-2 font-[var(--font-mono)] text-[11px] font-semibold uppercase tracking-[0.16em] text-[#105BD8]">
                    <span>{stageLabel(leadProject.stage)}</span>
                    <span aria-hidden="true">/</span>
                    <span>{leadProject.category}</span>
                  </div>
                  <h2 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-[#0B0D12] sm:text-3xl">
                    <Link to={`/projects/${leadProject.slug}`} className="transition-colors hover:text-[#105BD8]">
                      {leadProject.title}
                    </Link>
                  </h2>
                  <p className="mt-3 font-[var(--font-mono)] text-xs text-[#667085]">
                    {leadProject.start_date ? formatShortDate(leadProject.start_date) : 'Student project'}
                    {leadProject.project_lead ? ` · Led by ${leadProject.project_lead}` : ''}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-[#475467] sm:text-base">
                    {leadProject.summary}
                  </p>
                  {leadProject.technologies && (
                    <p className="mt-3 text-xs leading-relaxed text-[#667085]">
                      <span className="font-bold text-[#344054]">Technologies:</span> {leadProject.technologies}
                    </p>
                  )}
                  <div className="mt-6">
                    <ProjectLinks project={leadProject} />
                  </div>
                </div>
              </article>

              {remainingProjects.length > 0 && (
                <section>
                  <h2 className="font-[var(--font-mono)] text-xs font-semibold uppercase tracking-[0.18em] text-[#475467]">
                    More Student Projects
                  </h2>
                  <div className="mt-6 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                    {remainingProjects.map((project) => (
                      <article key={project.id} className="group flex flex-col">
                        <Link to={`/projects/${project.slug}`} className="block overflow-hidden bg-[#0F172A]">
                          <MediaFrame
                            src={project.cover_image_url}
                            alt={project.title}
                            aspectClassName="aspect-[16/9]"
                            className="rounded-none border-0"
                            imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                            fallbackLabel={project.title}
                          />
                        </Link>
                        <div className="mt-4 flex items-center gap-2 font-[var(--font-mono)] text-[11px] font-medium uppercase tracking-wider text-[#667085]">
                          <span className="font-semibold text-[#105BD8]">{stageLabel(project.stage)}</span>
                          <span aria-hidden="true">·</span>
                          <span>{project.category}</span>
                        </div>
                        <h3 className="mt-2 text-lg font-extrabold leading-snug text-[#0B0D12] transition-colors group-hover:text-[#105BD8]">
                          <Link to={`/projects/${project.slug}`}>{project.title}</Link>
                        </h3>
                        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[#475467]">
                          {project.summary}
                        </p>
                        <div className="mt-auto pt-5">
                          <ProjectLinks project={project} />
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
