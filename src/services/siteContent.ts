import type { HomePageVideo, Project } from '../types/api';
import { apiRequest, normalizeListResponse } from './api';

export type HomePageVideoPlacement = 'hero' | 'featured';

export async function getHomePageVideos(
  placement: HomePageVideoPlacement
): Promise<HomePageVideo[]> {
  const query = new URLSearchParams({ placement });
  const data = await apiRequest<unknown>(`/api/homepage/videos/?${query.toString()}`);
  return normalizeListResponse<HomePageVideo>(data);
}

export interface ProjectQueryParams {
  category?: string;
  stage?: string;
  featured?: boolean;
  search?: string;
}

export async function getProjects(params: ProjectQueryParams = {}): Promise<Project[]> {
  const query = new URLSearchParams();
  if (params.category && params.category !== 'All') query.set('category', params.category);
  if (params.stage && params.stage !== 'all') query.set('stage', params.stage);
  if (typeof params.featured === 'boolean') query.set('featured', String(params.featured));
  if (params.search?.trim()) query.set('search', params.search.trim());

  const suffix = query.toString();
  const data = await apiRequest<unknown>(`/api/projects/${suffix ? `?${suffix}` : ''}`);
  return normalizeListResponse<Project>(data);
}

export async function getProjectBySlug(slug: string): Promise<Project> {
  return apiRequest<Project>(`/api/projects/${encodeURIComponent(slug)}/`);
}
