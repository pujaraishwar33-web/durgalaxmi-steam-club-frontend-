import type { NewsArticle } from '../types/api';
import { apiRequest, normalizeListResponse } from './api';

export interface NewsQueryParams {
  category?: string;
  featured?: boolean;
  search?: string;
}

export async function getNews(params: NewsQueryParams = {}): Promise<NewsArticle[]> {
  const search = new URLSearchParams();

  if (params.category && params.category !== 'All') {
    search.set('category', params.category);
  }
  if (typeof params.featured === 'boolean') {
    search.set('featured', String(params.featured));
  }
  if (params.search?.trim()) {
    search.set('search', params.search.trim());
  }

  const query = search.toString();
  const response = await apiRequest<unknown>(
    `/api/news/articles/${query ? `?${query}` : ''}`
  );

  return normalizeListResponse<NewsArticle>(response);
}

export async function getNewsArticle(slug: string): Promise<NewsArticle> {
  return apiRequest<NewsArticle>(
    `/api/news/articles/${encodeURIComponent(slug)}/`
  );
}
