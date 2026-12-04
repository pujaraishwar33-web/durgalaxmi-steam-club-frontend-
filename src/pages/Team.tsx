import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { EmptyStateCard, ErrorBanner } from '../components/common/StateFeedback';
import { resolveMediaUrl } from '../services/api';
import { getTestimonials } from '../services/events';
import type { Testimonial } from '../types/api';

export default function Team() {
  const [contributors, setContributors] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadContributors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const items = await getTestimonials();
      setContributors(items);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load community member profiles from the backend.'
      );
      setContributors([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadContributors();
  }, [loadContributors]);

  return (
    <div className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#142B45]">
            Team
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#5F6368]">
            Verified students, mentors, and educators contributing to Durgalaxmi STEAM Club.
          </p>
        </div>

        <div className="mt-10">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-56 rounded-lg border border-[#E8EAED] bg-[#F8F9FA] animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <ErrorBanner message={error} onRetry={loadContributors} />
          ) : contributors.length === 0 ? (
            <EmptyStateCard
              title="No team profiles published yet"
              description="Member profiles will appear here once published in the club backend. Want to join the team?"
              action={
                <Link
                  to="/contact?subject=Join%20Durgalaxmi%20STEAM%20Club"
                  className="rounded-full bg-[#142B45] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2563EB] transition-colors"
                >
                  Join Us
                </Link>
              }
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {contributors.map((person) => {
                const avatar = resolveMediaUrl(person.avatar_url);
                return (
                  <article
                    key={person.id}
                    className="flex flex-col overflow-hidden rounded-lg border border-[#E8EAED] bg-white p-6 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
                  >
                    <div className="flex items-center gap-4">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={person.name}
                          referrerPolicy="no-referrer"
                          className="h-14 w-14 rounded-full object-cover border border-[#E8EAED]"
                        />
                      ) : (
                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#142B45] text-sm font-bold text-white">
                          {person.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <h2 className="text-lg font-bold text-[#142B45]">{person.name}</h2>
                        {person.role && (
                          <p className="text-xs font-medium text-[#2563EB]">{person.role}</p>
                        )}
                      </div>
                    </div>

                    {person.comment && (
                      <p className="mt-4 text-sm text-[#5F6368] leading-relaxed">
                        “{person.comment}”
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
