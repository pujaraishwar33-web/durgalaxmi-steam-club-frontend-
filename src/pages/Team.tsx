import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AdvisoryMemberCard,
  ExecutiveMemberCard,
} from '../components/team/TeamProfileCards';
import { ErrorBanner } from '../components/common/StateFeedback';
import { SITE_INFO } from '../data/siteContent';
import { ADVISORY_ROLE_CATEGORIES, type AdvisoryMember, type ExecutiveMember } from '../data/teamData';
import { getTeamRoster } from '../services/team';

export default function Team() {
  const [executiveTeam, setExecutiveTeam] = useState<ExecutiveMember[]>([]);
  const [advisoryCommittee, setAdvisoryCommittee] = useState<AdvisoryMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadTeam = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const roster = await getTeamRoster();
      setExecutiveTeam(roster.executiveTeam);
      setAdvisoryCommittee(roster.advisoryCommittee);
    } catch (err) {
      setExecutiveTeam([]);
      setAdvisoryCommittee([]);
      setError(err instanceof Error ? err.message : 'Unable to load the club team.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTeam();
  }, [loadTeam]);

  return (
    <>
      {/* Page Header & Section 1: Executive Team */}
      <section
        aria-labelledby="executive-team-heading"
        className="bg-white pt-6 pb-16 sm:pt-8 sm:pb-20"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#142B45] leading-[1.08]">
              The Minds Behind
              <br />
              The Mission
            </h1>
            <p className="mt-3 text-base sm:text-lg text-[#5F6368] leading-relaxed">
              Students, mentors, and educators turning curiosity into real-world STEAM innovation at{' '}
              {SITE_INFO.institution}.
            </p>
          </div>

          {error && (
            <div className="mt-8">
              <ErrorBanner message={error} onRetry={loadTeam} />
            </div>
          )}

          <div className="mt-12 border-b border-[#142B45]/10 pb-5">
            <h2
              id="executive-team-heading"
              className="text-2xl sm:text-3xl font-bold tracking-tight text-[#142B45]"
            >
              Executive Team
            </h2>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-[#5F6368] leading-relaxed">
              Student leaders coordinating workshops, collaborative builds, and club initiatives across Science, Technology, Engineering, Arts, and Mathematics.
            </p>
          </div>

          <div className="mt-8">
            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading executive team">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="h-64 animate-pulse rounded-2xl border border-[#E8EAED] bg-[#FAFBFD]" />
                ))}
              </div>
            ) : executiveTeam.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {executiveTeam.map((member) => (
                  <ExecutiveMemberCard key={member.id} member={member} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-[#E8EAED] bg-[#FAFBFD] px-6 py-12 text-center">
                <h3 className="text-lg font-semibold text-[#142B45]">
                  Executive Team roster is being updated
                </h3>
                <p className="mx-auto mt-2 max-w-lg text-sm text-[#5F6368] leading-relaxed">
                  Verified executive member profiles for the current session at {SITE_INFO.institution} will appear here once finalized. Interested in contributing to club leadership?
                </p>
                <div className="mt-6 flex justify-center">
                  <Link
                    to="/contact?subject=Join%20Durgalaxmi%20STEAM%20Club"
                    className="rounded-full bg-[#142B45] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors"
                  >
                    Join Us
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Section 2: Advisory Committee (सलाहकार समिति) */}
      <section
        aria-labelledby="advisory-committee-heading"
        className="border-t border-[#E6E2D8] bg-[#FAF8F4] py-16 sm:py-20"
      >
        <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 border-b border-[#E2DDD3] pb-6 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <h2
                  id="advisory-committee-heading"
                  className="font-[var(--font-serif)] text-2xl sm:text-4xl font-medium tracking-tight text-[#142B45]"
                >
                  Advisory Committee
                </h2>
                <span
                  lang="ne"
                  className="text-base sm:text-lg font-semibold text-[#8A6112]"
                >
                  सलाहकार समिति
                </span>
              </div>
              <p className="mt-3 text-sm sm:text-base text-[#5F6368] leading-relaxed">
                Dedicated educators, mentors, and specialists providing guidance, suggestions, mentorship, and strategic support to {SITE_INFO.clubName}.
              </p>
            </div>
          </div>

          <div className="mt-8">
            {loading ? (
              <div className="space-y-4" aria-label="Loading advisory committee">
                {[0, 1].map((item) => (
                  <div key={item} className="h-36 animate-pulse rounded-2xl border border-[#E2DDD3] bg-white" />
                ))}
              </div>
            ) : advisoryCommittee.length > 0 ? (
              <div className="grid gap-6 lg:grid-cols-2">
                {advisoryCommittee.map((advisor) => (
                  <AdvisoryMemberCard key={advisor.id} member={advisor} />
                ))}
              </div>
            ) : (
              <div className="rounded-2xl border border-[#E2DDD3] bg-white p-8 sm:p-10">
                <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
                  <div className="lg:col-span-7">
                    <h3 className="font-[var(--font-serif)] text-xl sm:text-2xl font-medium text-[#142B45]">
                      Mentorship &amp; Strategic Guidance
                    </h3>
                    <p className="mt-3 text-sm sm:text-base text-[#5F6368] leading-relaxed">
                      Confirmed profiles for faculty advisors and mentors serving {SITE_INFO.clubName} will be published here. Our advisory framework spans institutional oversight, academic guidance, technical mentorship, and research support.
                    </p>
                  </div>
                  <div className="lg:col-span-5 border-t border-[#E2DDD3] pt-6 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8A6112]">
                      Advisory Scope
                    </p>
                    <ul className="mt-3 space-y-2 text-sm text-[#142B45]">
                      {ADVISORY_ROLE_CATEGORIES.map((roleTitle) => (
                        <li key={roleTitle} className="flex items-center gap-2.5">
                          <span className="h-px w-3.5 bg-[#B88924] shrink-0" aria-hidden="true" />
                          <span>{roleTitle}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
