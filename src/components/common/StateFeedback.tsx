import { AlertCircle, RefreshCw } from 'lucide-react';
import type { ReactNode } from 'react';

interface SectionHeaderProps {
  kicker?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function SectionHeader({ kicker, title, description, action }: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-[#142B45]/10 pb-6">
      <div className="max-w-2xl">
        {kicker && (
          <p className="mb-2 text-xs font-semibold tracking-wider text-[#2563EB]">
            {kicker}
          </p>
        )}
        <h2 className="text-2xl sm:text-3xl lg:text-[2.25rem] font-bold tracking-tight text-[#142B45] leading-tight">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-base text-[#667085] leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

interface ErrorBannerProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export function ErrorBanner({
  title = 'Unable to load live club records',
  message,
  onRetry,
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50/60 p-5 text-[#142B45]"
    >
      <div className="flex items-start gap-3">
        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
        <div>
          <p className="text-sm font-semibold text-[#142B45]">{title}</p>
          <p className="mt-1 text-sm text-[#667085] leading-relaxed">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-2 rounded-full border border-[#142B45]/15 bg-white px-4 py-2 text-xs font-semibold text-[#142B45] hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          Retry Request
        </button>
      )}
    </div>
  );
}

interface EmptyStateCardProps {
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyStateCard({ title, description, action }: EmptyStateCardProps) {
  return (
    <div className="rounded-xl border border-[#142B45]/10 bg-[#F8FAFC] px-6 py-12 text-center">
      <h3 className="text-lg font-semibold text-[#142B45]">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[#667085] leading-relaxed">{description}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function EventCardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="flex flex-col rounded-xl border border-[#142B45]/10 bg-white overflow-hidden animate-pulse"
        >
          <div className="aspect-[16/10] w-full bg-slate-100" />
          <div className="p-6 space-y-3">
            <div className="h-3 w-1/2 rounded bg-slate-100" />
            <div className="h-5 w-4/5 rounded bg-slate-200" />
            <div className="h-4 w-full rounded bg-slate-100" />
            <div className="h-4 w-2/3 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function GalleryGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-[#142B45]/10 bg-white overflow-hidden animate-pulse"
        >
          <div className="aspect-[4/3] w-full bg-slate-100" />
          <div className="p-4 space-y-2">
            <div className="h-3 w-1/3 rounded bg-slate-100" />
            <div className="h-4 w-3/4 rounded bg-slate-200" />
          </div>
        </div>
      ))}
    </div>
  );
}
