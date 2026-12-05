import { ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MediaFrame } from '../components/common/MediaFrame';
import { Reveal } from '../components/common/Reveal';
import {
  EmptyStateCard,
  ErrorBanner,
  GalleryGridSkeleton,
} from '../components/common/StateFeedback';
import { LightboxModal, type LightboxSlide } from '../components/gallery/LightboxModal';
import { EDITORIAL_IMAGES, SITE_INFO } from '../data/siteContent';
import { resolveMediaUrl } from '../services/api';
import { getGalleryItems } from '../services/gallery';
import type { GalleryItem } from '../types/api';

const FOUNDING_MILESTONES = [
  {
    label: 'Established',
    value: '2083/03/10 B.S.',
    detail:
      'Formally founded to cultivate hands-on scientific inquiry and practical problem-solving at our school.',
  },
  {
    label: 'Founding Students',
    value: '15 Students',
    detail:
      'Initiated by fifteen dedicated student pioneers passionate about science, technology, and creative making.',
  },
  {
    label: 'Active Members',
    value: 'Approx. 85 Members',
    detail:
      'A growing community of engaged students collaborating across grades and STEAM disciplines.',
  },
] as const;

function sortByNewestUpload(items: GalleryItem[]): GalleryItem[] {
  return [...items].sort((a, b) => {
    const timeA = Date.parse(a.uploaded_at || '');
    const timeB = Date.parse(b.uploaded_at || '');
    const safeA = Number.isNaN(timeA) ? 0 : timeA;
    const safeB = Number.isNaN(timeB) ? 0 : timeB;
    return safeB - safeA;
  });
}

export default function About() {
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [galleryLoading, setGalleryLoading] = useState(true);
  const [galleryError, setGalleryError] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const loadGallery = useCallback(async () => {
    setGalleryLoading(true);
    setGalleryError(null);
    try {
      const items = await getGalleryItems();
      setGalleryItems(sortByNewestUpload(items).slice(0, 4));
    } catch (err) {
      setGalleryItems([]);
      setGalleryError(
        err instanceof Error
          ? err.message
          : 'Unable to load photographs from the gallery.'
      );
    } finally {
      setGalleryLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadGallery();
  }, [loadGallery]);

  const latestHeroItem = galleryItems[0] ?? null;
  const secondaryGalleryItem = galleryItems[1] ?? galleryItems[0] ?? null;

  const heroImageSrc =
    resolveMediaUrl(latestHeroItem?.image) ?? EDITORIAL_IMAGES.innovationHall;
  const secondaryImageSrc =
    resolveMediaUrl(secondaryGalleryItem?.image) ?? EDITORIAL_IMAGES.aboutWorkshop;

  const lightboxSlides: LightboxSlide[] = useMemo(
    () =>
      galleryItems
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
        .filter((slide): slide is NonNullable<typeof slide> => slide !== null),
    [galleryItems]
  );

  return (
    <div className="bg-white text-[#142B45]">
      {/* 1. Hero Introduction */}
      <section className="bg-white pt-8 pb-16 sm:pt-12 sm:pb-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl">
            <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-[#142B45] leading-[1.12]">
              From Curiosity to Creation, Creation to Innovation
            </h1>
            <p className="mt-5 max-w-2xl text-base sm:text-xl text-[#5F6368] leading-relaxed">
              {SITE_INFO.clubName} is a student-centered learning community nurturing creativity,
              scientific inquiry, technological curiosity, and practical skills.
            </p>
          </div>

          <div className="mt-10 overflow-hidden rounded-2xl border border-[#E8EAED] bg-[#F8FAFC]">
            {galleryLoading ? (
              <div className="aspect-[16/9] w-full animate-pulse bg-slate-100" />
            ) : (
              <MediaFrame
                src={heroImageSrc}
                alt={
                  latestHeroItem?.title ||
                  'Durgalaxmi STEAM Club students collaborating in the lab'
                }
                aspectClassName="aspect-[16/9]"
                className="w-full rounded-none border-0"
                imgClassName="object-cover animate-ken-burns"
                fallbackLabel={latestHeroItem?.title || SITE_INFO.clubName}
              />
            )}
          </div>
        </div>
      </section>

      {/* 2. Who We Are */}
      <section id="our-journey" className="border-t border-[#EEEEEE] bg-[#F8FAFC] py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center lg:gap-14">
              <div className="lg:col-span-6">
                <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#142B45] leading-snug">
                  Who We Are
                </h2>
                <div className="mt-6 space-y-4 text-base sm:text-[17px] text-[#475467] leading-[1.8]">
                  <p>
                    {SITE_INFO.clubName} is a shared platform for curious students at{' '}
                    {SITE_INFO.institution} in {SITE_INFO.location}. Here, students bring classroom
                    theory into practice by asking bold questions, running experiments, and designing
                    practical solutions.
                  </p>
                  <p>
                    Through collaboration, open dialogue, and hands-on learning, the club empowers
                    students to build independent thinking, turn ideas into working prototypes, and
                    create projects that serve the wider community.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-[#E8EAED] bg-white">
                {galleryLoading ? (
                  <div className="aspect-[4/3] w-full animate-pulse bg-slate-100" />
                ) : (
                  <MediaFrame
                    src={secondaryImageSrc}
                    alt={
                      secondaryGalleryItem?.title ||
                      'Students working together on STEAM projects'
                    }
                    aspectClassName="aspect-[4/3]"
                    className="w-full rounded-none border-0"
                    imgClassName="object-cover"
                    fallbackLabel={secondaryGalleryItem?.title || SITE_INFO.clubName}
                  />
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Our Founding */}
      <section className="border-t border-[#EEEEEE] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#142B45]">
                Our Founding
              </h2>
              <p className="mt-3 text-base sm:text-lg text-[#5F6368] leading-relaxed">
                What began as a focused initiative by a handful of students has grown into an active
                hub for hands-on learning and innovation across our school.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {FOUNDING_MILESTONES.map((item, idx) => (
                <div
                  key={item.label}
                  className="relative flex flex-col justify-between rounded-2xl border border-[#E8EAED] bg-[#FAFBFD] p-7 sm:p-8"
                >
                  <div>
                    <div className="flex items-center justify-between gap-4 border-b border-[#E8EAED] pb-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                        {item.label}
                      </span>
                      <span className="font-[var(--font-mono)] text-xs font-medium text-[#64748B] tabular-nums">
                        0{idx + 1}
                      </span>
                    </div>
                    <p className="mt-5 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#142B45] tabular-nums">
                      {item.value}
                    </p>
                    <p className="mt-3 text-sm sm:text-[15px] text-[#5F6368] leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* 4. Our Vision & Mission */}
      <section className="border-t border-[#EEEEEE] bg-[#F8FAFC] py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#142B45]">
              Our Vision &amp; Mission
            </h2>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-[#E8EAED] bg-white p-8 sm:p-10">
                <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#2563EB]">
                  Our Vision
                </h3>
                <p className="mt-4 font-[var(--font-serif)] text-xl sm:text-2xl font-normal text-[#142B45] leading-relaxed">
                  Independent thinkers and innovators equipped with scientific rigor, technical
                  fluency, creative clarity, and ethical responsibility.
                </p>
              </div>

              <div className="rounded-2xl border border-[#E8EAED] bg-white p-8 sm:p-10">
                <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#2563EB]">
                  Our Mission
                </h3>
                <p className="mt-4 font-[var(--font-serif)] text-xl sm:text-2xl font-normal text-[#142B45] leading-relaxed">
                  Strengthening problem-solving, research, communication, and leadership skills
                  through hands-on workshops, open collaboration, and student-led projects.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Latest from Our Gallery */}
      <section className="border-t border-[#EEEEEE] bg-white py-16 sm:py-24">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-5 border-b border-[#142B45]/10 pb-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#142B45]">
                Latest from Our Gallery
              </h2>
              <p className="mt-3 text-base sm:text-lg text-[#5F6368] leading-relaxed">
                Recent highlights from workshops, science exhibitions, and hands-on student builds.
              </p>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 self-start md:self-auto rounded-full border border-[#142B45]/15 bg-white px-5 py-2.5 text-xs font-semibold text-[#142B45] transition-colors hover:border-[#142B45] hover:bg-[#FAFBFD] whitespace-nowrap shrink-0"
            >
              <span>View Full Gallery</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-8">
            {galleryLoading ? (
              <GalleryGridSkeleton count={2} />
            ) : galleryError ? (
              <ErrorBanner
                title="Unable to load gallery photographs"
                message={galleryError}
                onRetry={loadGallery}
              />
            ) : galleryItems.length === 0 ? (
              <EmptyStateCard
                title="No photographs available yet"
                description="Gallery photographs from club workshops and events will appear here once published."
              />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:gap-8">
                {galleryItems.map((item) => {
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
                      className="group flex flex-col overflow-hidden rounded-2xl border border-[#E8EAED] bg-white text-left transition-colors duration-200 hover:border-[#CBD5E1] cursor-pointer disabled:cursor-default focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB]"
                    >
                      <MediaFrame
                        src={src}
                        alt={item.title}
                        aspectClassName="aspect-[16/10]"
                        className="w-full rounded-none border-0"
                        imgClassName="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                        fallbackLabel={item.title}
                      />
                      <div className="p-5 sm:p-6">
                        {item.category && (
                          <p className="text-xs font-semibold text-[#2563EB]">
                            {item.category}
                          </p>
                        )}
                        <h3 className="mt-1.5 text-base sm:text-lg font-bold text-[#142B45] leading-snug">
                          {item.title}
                        </h3>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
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
