import type { FieldErrors } from '../types/api';

const DEFAULT_API_BASE_URL = 'https://durgalaxmi-steam-club-backend.onrender.com';

export function getApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_BASE_URL;
  if (typeof configured === 'string' && configured.trim().length > 0) {
    return configured.trim().replace(/\/+$/, '');
  }
  return DEFAULT_API_BASE_URL;
}

export const API_BASE_URL = getApiBaseUrl();

export class ApiRequestError extends Error {
  status: number;
  fieldErrors?: FieldErrors;

  constructor(message: string, status: number, fieldErrors?: FieldErrors) {
    super(message);
    this.name = 'ApiRequestError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (trimmed.startsWith('http://')) {
    if (API_BASE_URL.startsWith('https://') && !trimmed.includes('127.0.0.1') && !trimmed.includes('localhost')) {
      return trimmed.replace(/^http:\/\//i, 'https://');
    }
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${API_BASE_URL}${trimmed}`;
  }
  return `${API_BASE_URL}/${trimmed}`;
}

export function normalizeListResponse<T>(data: unknown): T[] {
  if (Array.isArray(data)) {
    return data as T[];
  }
  if (
    data &&
    typeof data === 'object' &&
    'results' in data &&
    Array.isArray((data as { results: unknown }).results)
  ) {
    return (data as { results: T[] }).results;
  }
  return [];
}

interface RequestOptions extends RequestInit {
  timeoutMs?: number;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { timeoutMs = 25000, headers, ...rest } = options;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;

  try {
    const response = await fetch(url, {
      ...rest,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(rest.body ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
    });

    const contentType = response.headers.get('content-type') || '';
    let parsed: unknown = null;

    if (contentType.includes('application/json')) {
      parsed = await response.json().catch(() => null);
    } else {
      await response.text().catch(() => '');
    }

    if (!response.ok) {
      let message = `Request failed with status ${response.status}.`;
      let fieldErrors: FieldErrors | undefined;

      if (parsed && typeof parsed === 'object') {
        const record = parsed as Record<string, unknown>;
        if (typeof record.detail === 'string') {
          message = record.detail;
        } else {
          const collected: FieldErrors = {};
          for (const [key, val] of Object.entries(record)) {
            if (Array.isArray(val)) {
              collected[key] = val.map(String);
            } else if (typeof val === 'string') {
              collected[key] = [val];
            }
          }
          if (Object.keys(collected).length > 0) {
            fieldErrors = collected;
            const firstField = Object.values(collected)[0]?.[0];
            if (firstField) {
              message = firstField;
            }
          }
        }
      } else if (response.status >= 500) {
        message = 'The club server is temporarily unavailable. Please try again shortly.';
      }

      throw new ApiRequestError(message, response.status, fieldErrors);
    }

    return parsed as T;
  } catch (error) {
    if (error instanceof ApiRequestError) {
      throw error;
    }
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiRequestError(
        'The server took too long to respond. It may be waking up—please retry.',
        408
      );
    }
    throw new ApiRequestError(
      'Unable to reach the Durgalaxmi STEAM Club backend service.',
      0
    );
  } finally {
    window.clearTimeout(timer);
  }
}
