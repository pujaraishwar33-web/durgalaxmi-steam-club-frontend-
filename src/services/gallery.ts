import type { GalleryItem } from '../types/api';
import { apiRequest, normalizeListResponse } from './api';

export async function getGalleryItems(): Promise<GalleryItem[]> {
  const data = await apiRequest<unknown>('/api/gallery/gallery/');
  return normalizeListResponse<GalleryItem>(data);
}
