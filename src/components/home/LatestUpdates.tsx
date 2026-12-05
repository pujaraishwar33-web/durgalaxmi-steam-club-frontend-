import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MediaFrame } from '../common/MediaFrame';
import { EmptyStateCard, ErrorBanner, SectionHeader } from '../common/StateFeedback';
import { formatShortDate } from '../../utils/formatters';

export interface HomeLatestUpdate {
  id: string;
  title: string;
  category: string;
  date: string;
  imageUrl: string | null;
  href: string;
}

interface LatestUpdatesProps {
  updates: HomeLatestUpdate[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
}

export function LatestUpdates({
  updates,
  loading,
  error,
  onRetry,
}: LatestUpdatesProps) {
  return (
    <section className="border-b border-[#E8EAED] bg-white py-14 sm:py-16">
      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 lg:px-8">
        <SectionHeader
          title="Latest Updates"
          action={
            <Link
              to="/news"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] transition-colors hover:text-[#142B45]"
            >
              All Updates <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          }
        />

        <div className="mt-7">
          {loading ? (
            <div className="grid gap-6 md:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div key={item} className="animate-pulse">
                  <div className="aspect-[16/10] bg-[#F1F3F4]" />
                  <div className="mt-4 h-3 w-24 bg-[#E8EAED]" />
                  <div className="mt-3 h-5 w-4/5 bg-[#E8EAED]" />
                </div>
              ))}
            </div>
          ) : error ? (
            <ErrorBanner message={error} onRetry={onRetry} />
          ) : updates.length === 0 ? (
            <EmptyStateCard
              title="No recent updates available"
              description="New club news, events, and gallery photographs will appear here."
            />
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {updates.map((item) => (
                <article key={item.id} className="group min-w-0">
                  <Link to={item.href} className="block overflow-hidden bg-[#F1F3F4]">
                    <MediaFrame
                      src={item.imageUrl}
                      alt={item.title}
                      aspectClassName="aspect-[16/10]"
                      className="rounded-none border-0"
                      imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackLabel={item.title}
                    />
                  </Link>
                  <div className="mt-4 flex items-center gap-2 font-[var(--font-mono)] text-[11px] font-semibold uppercase tracking-wider text-[#667085]">
                    <span className="text-[#2563EB]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <time dateTime={item.date}>{formatShortDate(item.date)}</time>
                  </div>
                  <h3 className="mt-2 text-lg font-bold leading-snug text-[#142B45] transition-colors group-hover:text-[#2563EB]">
                    <Link to={item.href}>{item.title}</Link>
                  </h3>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
