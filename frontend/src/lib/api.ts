import { ApiError, type ErrorDetail } from './errors';
import { getAccessToken, setAccessToken } from './authToken';
import type { ApiFailure, ApiSuccess } from '../types/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api/v1';

type RefreshHandler = () => Promise<boolean>;

let refreshHandler: RefreshHandler | null = null;

export function setRefreshHandler(handler: RefreshHandler | null): void {
  refreshHandler = handler;
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
  skipAuth?: boolean;
}

function buildUrl(path: string, query?: Record<string, string | number | boolean | undefined>): string {
  const url = new URL(`${API_BASE_URL}${path}`);
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }
  return url.toString();
}

async function parseBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function toApiError(payload: unknown, status: number): ApiError {
  const failure = payload as ApiFailure | null;
  if (failure && failure.success === false && failure.error) {
    return new ApiError(
      status,
      failure.error.code ?? 'INTERNAL_ERROR',
      failure.error.message ?? 'Terjadi kesalahan pada server.',
      (failure.error.details as ErrorDetail[]) ?? [],
    );
  }
  return new ApiError(status, 'INTERNAL_ERROR', 'Terjadi kesalahan pada server.');
}

async function performRequest<T>(
  path: string,
  options: RequestOptions,
  query?: Record<string, string | number | boolean | undefined>,
  allowRefresh = true,
): Promise<T> {
  const headers: Record<string, string> = {};
  const token = getAccessToken();

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token && !options.skipAuth) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(buildUrl(path, query), {
    method: options.method ?? 'GET',
    headers,
    credentials: 'include',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  if (response.status === 401 && allowRefresh && refreshHandler && !options.skipAuth) {
    const refreshed = await refreshHandler();
    if (refreshed) {
      return performRequest<T>(path, options, query, false);
    }
  }

  const payload = await parseBody(response);

  if (!response.ok) {
    throw toApiError(payload, response.status);
  }

  if (response.status === 204 || payload === null) {
    return undefined as T;
  }

  return (payload as ApiSuccess<T>).data;
}

async function requestWithMeta<T>(
  path: string,
  options: RequestOptions = {},
  query?: Record<string, string | number | boolean | undefined>,
): Promise<ApiSuccess<T>> {
  const headers: Record<string, string> = {};
  const token = getAccessToken();

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (token && !options.skipAuth) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(buildUrl(path, query), {
    method: options.method ?? 'GET',
    headers,
    credentials: 'include',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  const payload = await parseBody(response);

  if (!response.ok) {
    throw toApiError(payload, response.status);
  }

  if (response.status === 204 || payload === null) {
    return { success: true, data: undefined as T };
  }

  return payload as ApiSuccess<T>;
}

export const api = {
  get: <T>(path: string, query?: Record<string, string | number | boolean | undefined>) =>
    performRequest<T>(path, { method: 'GET' }, query),
  getWithMeta: <T>(path: string, query?: Record<string, string | number | boolean | undefined>) =>
    requestWithMeta<T>(path, { method: 'GET' }, query),
  post: <T>(path: string, body?: unknown, options: Partial<RequestOptions> = {}) =>
    performRequest<T>(path, { method: 'POST', body, ...options }),
  patch: <T>(path: string, body?: unknown) =>
    performRequest<T>(path, { method: 'PATCH', body }),
  delete: <T>(path: string) => performRequest<T>(path, { method: 'DELETE' }),
};

export { setAccessToken };
