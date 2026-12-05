import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ABOUT_CONTENT, EDITORIAL_IMAGES } from '../data/siteContent';

export default function About() {
  return (
    <section className="bg-white pt-6 pb-14 sm:pt-8 sm:pb-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#142B45] leading-[1.08]">
            {ABOUT_CONTENT.headline}
          </h1>
          <p className="mt-3 text-base sm:text-lg text-[#5F6368] leading-relaxed">
            {ABOUT_CONTENT.intro}
          </p>
        </div>

        {/* Full-Width Educational Photography */}
        <div className="mt-8 overflow-hidden rounded-xl border border-[#E8EAED]">
          <img
            src={EDITORIAL_IMAGES.innovationHall}
            alt="Students presenting scientific and engineering models inside the innovation hall"
            className="aspect-[16/9] w-full object-cover animate-ken-burns"
          />
        </div>

        {/* Editorial Vision & Mission */}
        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl border border-[#E8EAED] bg-[#FAFBFD] p-8 sm:p-10">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2563EB]">
              Our STEAM Vision
            </h2>
            <p className="mt-4 font-[var(--font-serif)] text-xl sm:text-2xl font-normal text-[#142B45] leading-relaxed">
              {ABOUT_CONTENT.vision}
            </p>
          </div>

          <div className="rounded-xl border border-[#E8EAED] bg-[#FAFBFD] p-8 sm:p-10">
            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2563EB]">
              Our Mission
            </h2>
            <p className="mt-4 font-[var(--font-serif)] text-xl sm:text-2xl font-normal text-[#142B45] leading-relaxed">
              {ABOUT_CONTENT.mission}
            </p>
          </div>
        </div>

        {/* Secondary Workshop Image & Action */}
        <div className="mt-14 grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 overflow-hidden rounded-lg border border-[#E8EAED]">
            <img
              src={EDITORIAL_IMAGES.aboutWorkshop}
              alt="Students working together on microcontroller circuits"
              loading="lazy"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <div className="lg:col-span-5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#142B45]">
              Learning by building.
            </h2>
            <p className="mt-3 text-base text-[#5F6368] leading-relaxed">
              Explore upcoming club sessions or get in touch to collaborate with our student
              community.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/events"
                className="inline-flex items-center gap-2 rounded-full bg-[#142B45] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#2563EB] transition-colors"
              >
                Events
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/news"
                className="inline-flex items-center gap-2 rounded-full border border-[#E8EAED] px-6 py-2.5 text-sm font-semibold text-[#142B45] hover:border-[#142B45] transition-colors"
              >
                News
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                to="/contact?subject=Join%20Durgalaxmi%20STEAM%20Club"
                className="inline-flex items-center rounded-full border border-[#E8EAED] px-6 py-2.5 text-sm font-semibold text-[#142B45] hover:border-[#142B45] transition-colors"
              >
                Join Us
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
