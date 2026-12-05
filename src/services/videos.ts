import type { HomepageVideo } from '../types/api';
import { ApiRequestError, apiRequest, normalizeListResponse } from './api';

export async function getHomepageVideos(
  placement: 'hero' | 'featured'
): Promise<HomepageVideo[]> {
  try {
    const data = await apiRequest<unknown>(
      `/api/homepage/videos/?placement=${encodeURIComponent(placement)}`
    );
    const items = normalizeListResponse<HomepageVideo>(data);
    return items
      .filter((item) => item.active !== false)
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
  } catch (error) {
    // If the dedicated homepage videos endpoint is not yet provisioned (404),
    // fail gracefully so Hero falls back to the Gallery slideshow and Featured Videos hides.
    if (error instanceof ApiRequestError && error.status === 404) {
      return [];
    }
    throw error;
  }
}
