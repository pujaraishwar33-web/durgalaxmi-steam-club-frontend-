import { ArrowLeft, ExternalLink } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyStateCard, ErrorBanner } from '../components/common/StateFeedback';
import { MediaFrame } from '../components/common/MediaFrame';
import { GalleryCard } from '../components/gallery/GalleryCard';
import { LightboxModal, type LightboxSlide } from '../components/gallery/LightboxModal';
import { getProjectBySlug } from '../services/siteContent';
import { resolveMediaUrl } from '../services/api';
import type { Project } from '../types/api';
import { formatShortDate, isSafeHttpUrl } from '../utils/formatters';

function stageLabel(stage: Project['stage']): string {
  if (stage === 'in_progress') return 'In Progress';
  if (stage === 'completed') return 'Completed Project';
  return 'New Project';
}

export default function ProjectDetails() {
  const { slug = '' } = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProject(await getProjectBySlug(slug));
    } catch (err) {
      setProject(null);
      setError(err instanceof Error ? err.message : 'Unable to load this project.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void loadProject();
  }, [loadProject]);

  const slides: LightboxSlide[] = useMemo(
    () =>
      (project?.images ?? [])
        .filter((image) => Boolean(resolveMediaUrl(image.image_url)))
        .map((image) => ({
          id: image.id,
          src: resolveMediaUrl(image.image_url)!,
          title: image.caption || project?.title || 'Project image',
          description: image.alt_text,
          category: project?.category || 'Project',
          date: image.uploaded_at,
        })),
    [project]
  );

  if (loading) {
    return (
      <section className="mx-auto max-w-[1100px] px-4 py-20 sm:px-6">
        <div className="aspect-[16/9] animate-pulse bg-slate-100" />
        <div className="mt-8 h-8 w-2/3 animate-pulse bg-slate-100" />
        <div className="mt-4 h-4 w-full animate-pulse bg-slate-100" />
      </section>
    );
  }

  if (error || !project) {
    return (
      <section className="mx-auto max-w-[1100px] px-4 py-16 sm:px-6">
        {error ? (
          <ErrorBanner message={error} onRetry={loadProject} />
        ) : (
          <EmptyStateCard title="Project not found" description="This project may have been unpublished or removed." />
        )}
        <Link to="/projects" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#105BD8]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to Projects
        </Link>
      </section>
    );
  }

  const projectVideo = resolveMediaUrl(project.video_url);

  return (
    <>
      <article className="mx-auto max-w-[1100px] px-4 py-10 sm:px-6 lg:px-8">
        <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-[#475467] hover:text-[#105BD8]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All Projects
        </Link>

        <div className="mt-7 grid gap-8 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-7">
            {projectVideo ? (
              <video
                src={projectVideo}
                poster={resolveMediaUrl(project.cover_image_url) ?? undefined}
                controls
                playsInline
                preload="metadata"
                className="aspect-[16/10] w-full bg-[#0F172A] object-cover"
              />
            ) : (
              <MediaFrame
                src={project.cover_image_url}
                alt={project.title}
                aspectClassName="aspect-[16/10]"
                className="rounded-none border-0"
                fallbackLabel={project.title}
              />
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="flex flex-wrap items-center gap-2 font-[var(--font-mono)] text-xs font-semibold uppercase tracking-wider text-[#105BD8]">
              <span>{project.category}</span>
              <span aria-hidden="true">/</span>
              <span>{stageLabel(project.stage)}</span>
            </div>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#0B0D12] sm:text-4xl">
              {project.title}
            </h1>
            <p className="mt-4 text-base leading-relaxed text-[#475467]">{project.summary}</p>

            <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-[#E5E7EB] py-5 text-sm">
              {project.project_lead && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#667085]">Project Lead</dt>
                  <dd className="mt-1 font-semibold text-[#0B0D12]">{project.project_lead}</dd>
                </div>
              )}
              {project.start_date && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#667085]">Started</dt>
                  <dd className="mt-1 font-semibold text-[#0B0D12]">{formatShortDate(project.start_date)}</dd>
                </div>
              )}
              {project.completion_date && (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#667085]">Completed</dt>
                  <dd className="mt-1 font-semibold text-[#0B0D12]">{formatShortDate(project.completion_date)}</dd>
                </div>
              )}
              {project.team_members && (
                <div className="col-span-2">
                  <dt className="text-xs font-semibold uppercase tracking-wider text-[#667085]">Team</dt>
                  <dd className="mt-1 font-semibold text-[#0B0D12]">{project.team_members}</dd>
                </div>
              )}
            </dl>

            {project.technologies && (
              <p className="mt-5 text-sm leading-relaxed text-[#475467]">
                <strong className="text-[#0B0D12]">Technologies:</strong> {project.technologies}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3">
              {isSafeHttpUrl(project.demo_url) && (
                <a href={project.demo_url!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#0B0D12] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#105BD8]">
                  Open Demo <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
              {isSafeHttpUrl(project.source_code_url) && (
                <a href={project.source_code_url!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[#D0D5DD] px-5 py-2.5 text-xs font-bold text-[#0B0D12] hover:border-[#105BD8] hover:text-[#105BD8]">
                  Source Code <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        {(project.description || project.outcome) && (
          <div className="mt-12 grid gap-8 border-t border-[#E5E7EB] pt-9 md:grid-cols-2">
            {project.description && (
              <section>
                <h2 className="text-xl font-extrabold text-[#0B0D12]">About This Project</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#475467]">{project.description}</p>
              </section>
            )}
            {project.outcome && (
              <section>
                <h2 className="text-xl font-extrabold text-[#0B0D12]">Outcome &amp; Learning</h2>
                <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#475467]">{project.outcome}</p>
              </section>
            )}
          </div>
        )}

        {project.images.length > 0 && (
          <section className="mt-12 border-t border-[#E5E7EB] pt-9">
            <h2 className="text-xl font-extrabold text-[#0B0D12]">Project Gallery</h2>
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {project.images.map((image) => {
                const index = slides.findIndex((slide) => slide.id === image.id);
                const src = resolveMediaUrl(image.image_url);
                if (!src) return null;
                return (
                  <GalleryCard
                    key={image.id}
                    src={src}
                    title={image.caption || project.title}
                    date={image.uploaded_at}
                    category={project.category}
                    disabled={index < 0}
                    onClick={() => index >= 0 && setLightboxIndex(index)}
                  />
                );
              })}
            </div>
          </section>
        )}
      </article>
      <LightboxModal
        slides={slides}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </>
  );
}
