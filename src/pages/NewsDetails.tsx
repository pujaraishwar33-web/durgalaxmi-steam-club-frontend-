import { ArrowLeft, ExternalLink } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { EmptyStateCard, ErrorBanner } from '../components/common/StateFeedback';
import { MediaFrame } from '../components/common/MediaFrame';
import { useDocumentTitle } from '../hooks/useDocumentTitle';
import { resolveMediaUrl } from '../services/api';
import { getNewsArticle } from '../services/news';
import type { NewsArticle } from '../types/api';
import { formatEventDate } from '../utils/formatters';

export default function NewsDetails() {
  const { slug = '' } = useParams();
  const [article, setArticle] = useState<NewsArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useDocumentTitle(
    loading ? 'News Article' : article?.title ? article.title : error ? 'News Article' : 'News Article Not Found'
  );

  const loadArticle = useCallback(async () => {
    if (!slug) {
      setArticle(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      setArticle(await getNewsArticle(slug));
    } catch (err) {
      setArticle(null);
      setError(err instanceof Error ? err.message : 'Unable to load this news article.');
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    void loadArticle();
  }, [loadArticle]);

  if (loading) {
    return (
      <section className="mx-auto max-w-[1000px] px-4 py-16 sm:px-6">
        <div className="animate-pulse space-y-5">
          <div className="h-4 w-28 bg-slate-100" />
          <div className="h-10 w-3/4 bg-slate-100" />
          <div className="aspect-[16/8] bg-slate-100" />
          <div className="h-4 w-full bg-slate-100" />
          <div className="h-4 w-5/6 bg-slate-100" />
        </div>
      </section>
    );
  }

  return (
    <section className="bg-white py-10 sm:py-16">
      <article className="mx-auto max-w-[1000px] px-4 sm:px-6 lg:px-8">
        <Link
          to="/news"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#105BD8] hover:text-[#0B0D12]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to News
        </Link>

        {error ? (
          <div className="mt-8">
            <ErrorBanner message={error} onRetry={loadArticle} />
          </div>
        ) : !article ? (
          <div className="mt-8">
            <EmptyStateCard
              title="News article not found"
              description="This article may have been unpublished or its link may have changed."
            />
          </div>
        ) : (
          <>
            <div className="mt-8">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#105BD8]">
                {article.category}
              </p>
              <h1 className="mt-3 max-w-4xl text-3xl font-extrabold leading-tight tracking-tight text-[#142B45] sm:text-5xl">
                {article.title}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#667085]">
                <time dateTime={article.published_at}>
                  {formatEventDate(article.published_at)}
                </time>
                {article.source_name && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{article.source_name}</span>
                  </>
                )}
              </div>
              {article.summary && (
                <p className="mt-6 max-w-3xl text-lg leading-relaxed text-[#475467]">
                  {article.summary}
                </p>
              )}
            </div>

            {article.cover_image_url && (
              <div className="mt-8">
                <MediaFrame
                  src={resolveMediaUrl(article.cover_image_url)}
                  alt={article.image_alt || article.title}
                  aspectClassName="aspect-[16/8]"
                  className="rounded-none border-0"
                  imgClassName="object-cover"
                  fallbackLabel={article.title}
                />
              </div>
            )}

            <div className="prose prose-slate mt-10 max-w-none whitespace-pre-wrap text-base leading-8 text-[#344054]">
              {article.content}
            </div>

            {article.source_url && (
              <a
                href={article.source_url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#105BD8] hover:underline"
              >
                View original source
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </>
        )}
      </article>
    </section>
  );
}
