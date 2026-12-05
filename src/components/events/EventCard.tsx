import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { resolveMediaUrl } from '../../services/api';
import type { EventItem } from '../../types/api';
import { formatShortDate } from '../../utils/formatters';
import { MediaFrame } from '../common/MediaFrame';

interface EventCardProps {
  event: EventItem;
}

export function EventCard({ event }: EventCardProps) {
  const imageUrl =
    resolveMediaUrl(event.banner_url) ||
    resolveMediaUrl(event.poster_url) ||
    resolveMediaUrl(event.gallery?.[0]?.image_url);

  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-[#E8EAED] bg-white transition-all duration-200 hover:border-[#DADCE0] hover:shadow-sm">
      <Link to={`/events/${event.id}`} className="block overflow-hidden">
        <MediaFrame
          src={imageUrl}
          alt={event.title}
          aspectClassName="aspect-[16/10]"
          className="border-0"
          imgClassName="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          fallbackLabel={event.title}
        />
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <span className="text-xs font-semibold text-[#2563EB]">{event.category}</span>

        <h3 className="mt-1.5 text-lg font-bold text-[#142B45] leading-snug group-hover:text-[#2563EB] transition-colors">
          <Link to={`/events/${event.id}`}>{event.title}</Link>
        </h3>

        <p className="mt-1.5 text-xs text-[#5F6368] tabular-nums">
          {formatShortDate(event.event_date)} · {event.location || 'Location TBA'}
        </p>

        <p className="mt-3 line-clamp-2 text-sm text-[#5F6368] leading-relaxed">
          {event.description}
        </p>

        <div className="mt-auto pt-4">
          <Link
            to={`/events/${event.id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:text-[#142B45] transition-colors"
          >
            View Event
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
