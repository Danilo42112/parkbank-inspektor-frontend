export interface Bench {
  id: string;
  source: 'USER' | 'OPENSTREETMAP';
  name: string | null;
  description: string | null;
  latitude: number;
  longitude: number;
  hasTrashBin: boolean;
  hasNearbyToilet: boolean;
  createdAt: string;
  updatedAt: string;
  distanceMeters?: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

export interface Review {
  id: string;
  benchId: string;
  ratingCleanliness: number;
  ratingView: number;
  ratingCondition: number;
  overallRating: number;
  comment: string | null;
  createdAt: string;
  user: { id: string; name: string };
}

export interface Photo {
  id: string;
  imageUrl: string;
  uploadedAt: string;
  uploadedBy: { id: string; name: string };
  comment?: string | null;
}

const API_URL = import.meta.env.VITE_API_URL || '/api';
const BACKEND_URL =
  import.meta.env.VITE_BACKEND_URL || (API_URL.startsWith('http') ? new URL(API_URL).origin : window.location.origin);
const ACCESS_TOKEN_KEY = 'parkbank.accessToken';
const REFRESH_TOKEN_KEY = 'parkbank.refreshToken';

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

function saveTokens(tokens: { accessToken: string; refreshToken: string }) {
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

export function photoUrl(path: string): string {
  return path.startsWith('http') ? path : new URL(path, BACKEND_URL).toString();
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

let refreshRequest: Promise<boolean> | null = null;

async function refreshAccessToken() {
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  if (!refreshToken) return false;

  if (!refreshRequest) {
    refreshRequest = (async () => {
      try {
        const response = await fetch(`${API_URL}/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken }),
        });
        if (!response.ok) {
          clearTokens();
          window.dispatchEvent(new Event('auth:expired'));
          return false;
        }
        const result = (await response.json()) as {
          tokens?: { accessToken?: string; refreshToken?: string };
        };
        const accessToken = result.tokens?.accessToken;
        const newRefreshToken = result.tokens?.refreshToken;
        if (typeof accessToken !== 'string' || typeof newRefreshToken !== 'string') {
          throw new Error('Invalid token response.');
        }
        saveTokens({ accessToken, refreshToken: newRefreshToken });
        return true;
      } catch {
        clearTokens();
        window.dispatchEvent(new Event('auth:expired'));
        return false;
      } finally {
        refreshRequest = null;
      }
    })();
  }

  return refreshRequest;
}

export async function apiRequest<T>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  const token = getAccessToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (response.status === 401 && retry && (await refreshAccessToken())) {
    return apiRequest<T>(path, options, false);
  }

  let payload: { message?: string; error?: string } | null;
  try {
    payload = (await response.json()) as { message?: string; error?: string };
  } catch {
    if (response.ok) throw new ApiError('Invalid API response.', 502, 'INVALID_RESPONSE');
    payload = null;
  }
  if (!response.ok) {
    throw new ApiError(
      payload?.message || `Request failed (${response.status}).`,
      response.status,
      payload?.error || 'REQUEST_FAILED',
    );
  }
  return payload as T;
}

export function getErrorMessage(error: unknown, translate: (key: string) => string): string {
  if (error instanceof ApiError) {
    const key = `errors.${error.code.toLowerCase()}`;
    const localized = translate(key);
    return localized === key ? translate('errors.requestFailed') : localized;
  }
  return translate('errors.requestFailed');
}

export function storeLoginTokens(tokens: { accessToken: string; refreshToken: string }): void {
  saveTokens(tokens);
}
