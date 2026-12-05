import { API_BASE_URL } from '../services/api';

const ACCESS_KEY = 'dsc_admin_access';
const REFRESH_KEY = 'dsc_admin_refresh';

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  is_superuser: boolean;
}

interface TokenResponse {
  access?: string;
  refresh?: string;
  user?: AdminUser;
}

export class AdminApiError extends Error {
  status: number;

  constructor(message: string, status = 0) {
    super(message);
    this.name = 'AdminApiError';
    this.status = status;
  }
}

function clearTokens(): void {
  sessionStorage.removeItem(ACCESS_KEY);
  sessionStorage.removeItem(REFRESH_KEY);
}

function saveTokens(tokens: TokenResponse): void {
  if (tokens.access) sessionStorage.setItem(ACCESS_KEY, tokens.access);
  if (tokens.refresh) sessionStorage.setItem(REFRESH_KEY, tokens.refresh);
}

function readError(payload: unknown, fallback: string): string {
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    if (typeof record.detail === 'string') return record.detail;
    if (typeof record.message === 'string') return record.message;
    for (const value of Object.values(record)) {
      if (Array.isArray(value) && value.length > 0) return String(value[0]);
      if (typeof value === 'string') return value;
    }
  }
  return fallback;
}

async function refreshAccessToken(): Promise<string> {
  const refresh = sessionStorage.getItem(REFRESH_KEY);
  if (!refresh) {
    clearTokens();
    throw new AdminApiError('Your admin session has expired. Please sign in again.', 401);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/admin/auth/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ refresh }),
    });
  } catch {
    throw new AdminApiError('Unable to reach the admin service. Check your connection.');
  }

  const payload = await response.json().catch(() => ({})) as TokenResponse & Record<string, unknown>;
  if (!response.ok || !payload.access) {
    clearTokens();
    throw new AdminApiError(readError(payload, 'Your admin session has expired. Please sign in again.'), response.status);
  }

  saveTokens(payload);
  return payload.access;
}

export async function adminLogin(username: string, password: string): Promise<AdminUser> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/admin/auth/token/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ username: username.trim(), password }),
    });
  } catch {
    throw new AdminApiError('Unable to connect to the Durgalaxmi admin service.');
  }

  const payload = await response.json().catch(() => ({})) as TokenResponse & Record<string, unknown>;
  if (!response.ok || !payload.access || !payload.refresh || !payload.user) {
    throw new AdminApiError(readError(payload, 'Sign-in failed. Check your administrator credentials.'), response.status);
  }

  saveTokens(payload);
  return payload.user;
}

export async function adminRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${API_BASE_URL}${normalizedPath}`;
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

  const send = async (token: string): Promise<Response> => {
    const headers = new Headers(options.headers);
    headers.set('Accept', 'application/json');
    headers.set('Authorization', `Bearer ${token}`);
    if (options.body && !isFormData && !headers.has('Content-Type')) {
      headers.set('Content-Type', 'application/json');
    }
    return fetch(url, {
      ...options,
      headers,
      // Admin authentication uses bearer tokens; do not depend on cross-site cookies.
      credentials: 'omit',
    });
  };

  let token = sessionStorage.getItem(ACCESS_KEY);
  if (!token) token = await refreshAccessToken();

  let response: Response;
  try {
    response = await send(token);
  } catch {
    throw new AdminApiError('Unable to connect to the Durgalaxmi admin service.');
  }

  if (response.status === 401) {
    token = await refreshAccessToken();
    try {
      response = await send(token);
    } catch {
      throw new AdminApiError('Unable to connect to the Durgalaxmi admin service.');
    }
  }

  if (response.status === 204) return undefined as T;

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new AdminApiError(
      readError(payload, `Admin request failed (${response.status}).`),
      response.status,
    );
  }
  return payload as T;
}

export async function getAdminUser(): Promise<AdminUser> {
  return adminRequest<AdminUser>('/api/admin/me/');
}

export async function adminLogout(): Promise<void> {
  const refresh = sessionStorage.getItem(REFRESH_KEY);
  try {
    if (refresh) {
      await fetch(`${API_BASE_URL}/api/admin/auth/logout/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ refresh }),
        credentials: 'omit',
      });
    }
  } finally {
    clearTokens();
  }
}
