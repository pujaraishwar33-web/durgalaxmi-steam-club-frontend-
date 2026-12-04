import type { EventGalleryItem, EventItem, Testimonial } from '../types/api';
import { ApiRequestError, apiRequest, normalizeListResponse } from './api';

export interface EventQueryParams {
  category?: string;
  featured?: boolean;
  upcoming?: boolean;
  past?: boolean;
}

export async function getEvents(params: EventQueryParams = {}): Promise<EventItem[]> {
  const search = new URLSearchParams();
  if (params.category && params.category !== 'All') {
    search.set('category', params.category);
  }
  if (params.featured) {
    search.set('featured', 'true');
  }
  if (params.upcoming) {
    search.set('upcoming', 'true');
  }
  if (params.past) {
    search.set('past', 'true');
  }

  const qs = search.toString();
  const data = await apiRequest<unknown>(`/api/events/${qs ? `?${qs}` : ''}`);
  return normalizeListResponse<EventItem>(data);
}

export async function getFeaturedEvent(): Promise<EventItem | null> {
  try {
    const data = await apiRequest<EventItem | EventItem[]>('/api/events/featured/');
    if (Array.isArray(data)) {
      return data[0] ?? null;
    }
    return data ?? null;
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) {
      return null;
    }
    throw error;
  }
}

export async function getUpcomingEvents(): Promise<EventItem[]> {
  const data = await apiRequest<unknown>('/api/events/upcoming/');
  return normalizeListResponse<EventItem>(data);
}

export async function getPastEvents(): Promise<EventItem[]> {
  const data = await apiRequest<unknown>('/api/events/past/');
  return normalizeListResponse<EventItem>(data);
}

export async function getEventById(id: string | number): Promise<EventItem> {
  return apiRequest<EventItem>(`/api/events/${encodeURIComponent(String(id))}/`);
}

export async function getEventGallery(eventId?: number): Promise<EventGalleryItem[]> {
  const qs = eventId ? `?event=${encodeURIComponent(String(eventId))}` : '';
  try {
    const data = await apiRequest<unknown>(`/api/events/gallery/${qs}`);
    return normalizeListResponse<EventGalleryItem>(data);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) {
      return [];
    }
    throw error;
  }
}

export async function getTestimonials(eventId?: number): Promise<Testimonial[]> {
  const qs = eventId ? `?event=${encodeURIComponent(String(eventId))}` : '';
  try {
    const data = await apiRequest<unknown>(`/api/events/testimonials/${qs}`);
    return normalizeListResponse<Testimonial>(data);
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 404) {
      // Fallback: collect active testimonials embedded in /api/events/ if router order shadows /testimonials/
      const events = await getEvents(eventId ? {} : {});
      const filtered = eventId ? events.filter((e) => e.id === eventId) : events;
      const seen = new Set<number>();
      const collected: Testimonial[] = [];
      for (const evt of filtered) {
        for (const t of evt.testimonials ?? []) {
          if (!seen.has(t.id)) {
            seen.add(t.id);
            collected.push(t);
          }
        }
      }
      return collected;
    }
    throw error;
  }
}
