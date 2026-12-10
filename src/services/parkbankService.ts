import { apiRequest, ApiError, type Bench, type Photo, type Review } from './api';

interface BenchDto extends Omit<Bench, 'latitude' | 'longitude'> {
  latitude: number | string;
  longitude: number | string;
}

function normalizeBench(bench: BenchDto): Bench {
  const latitude = Number(bench.latitude);
  const longitude = Number(bench.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new ApiError('Invalid bench coordinates.', 502, 'INVALID_BENCH_COORDINATES');
  }
  return { ...bench, latitude, longitude };
}

export interface BenchListResponse {
  benches: Bench[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface BenchReviewsResponse {
  reviews: Review[];
  summary: {
    totalReviews: number;
    averageCleanliness: number | null;
    averageView: number | null;
    averageCondition: number | null;
    overallRating: number | null;
  };
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface BenchPhotosResponse {
  photos: Photo[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export interface FavoriteListResponse {
  favorites: { benchId: string; bench: Bench }[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export function listBenches(params: URLSearchParams, signal?: AbortSignal): Promise<BenchListResponse> {
  return apiRequest<{ benches: BenchDto[]; pagination: BenchListResponse['pagination'] }>(`/benches?${params}`, {
    signal,
  }).then((result) => ({ ...result, benches: result.benches.map(normalizeBench) }));
}

export function getBench(benchId: string): Promise<{ bench: Bench }> {
  return apiRequest<{ bench: BenchDto }>(`/benches/${benchId}`).then((result) => ({
    bench: normalizeBench(result.bench),
  }));
}

export function getBenchReviews(benchId: string): Promise<BenchReviewsResponse> {
  return apiRequest(`/benches/${benchId}/reviews`);
}

export function getBenchPhotos(benchId: string): Promise<BenchPhotosResponse> {
  return apiRequest(`/benches/${benchId}/photos`);
}

export function listFavorites(): Promise<FavoriteListResponse> {
  return apiRequest<{
    favorites: { benchId: string; bench: BenchDto }[];
    pagination: FavoriteListResponse['pagination'];
  }>('/users/me/favorites?limit=100').then((result) => ({
    ...result,
    favorites: result.favorites.map((favorite) => ({
      ...favorite,
      bench: normalizeBench(favorite.bench),
    })),
  }));
}

export function setFavorite(benchId: string, favorite: boolean): Promise<unknown> {
  return apiRequest(`/benches/${benchId}/favorite`, { method: favorite ? 'POST' : 'DELETE' });
}

export function submitBenchReview(
  benchId: string,
  review: {
    ratingCleanliness: number;
    ratingView: number;
    ratingCondition: number;
    comment: string | null;
  },
): Promise<{ review: Review }> {
  return apiRequest(`/benches/${benchId}/reviews`, {
    method: 'POST',
    body: JSON.stringify(review),
  });
}

export function uploadBenchPhoto(benchId: string, file: File): Promise<{ photo: Photo }> {
  const body = new FormData();
  body.append('photo', file);
  return apiRequest(`/benches/${benchId}/photos`, { method: 'POST', body });
}

export function createBench(bench: {
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  hasTrashBin: boolean;
  hasNearbyToilet: boolean;
}): Promise<{ bench: Bench }> {
  return apiRequest<{ bench: BenchDto }>('/benches', {
    method: 'POST',
    body: JSON.stringify(bench),
  }).then((result) => ({ bench: normalizeBench(result.bench) }));
}

export async function deleteBench(benchId: string): Promise<unknown> {
  try {
    return await apiRequest(`/benches/${benchId}`, { method: 'DELETE' });
  } catch (error) {
    if (error instanceof ApiError) {
      const codeByStatus: Record<number, string> = {
        401: 'UNAUTHORIZED',
        403: 'FORBIDDEN',
        404: 'BENCH_NOT_FOUND',
      };
      const code = codeByStatus[error.status];
      if (code) throw new ApiError(error.message, error.status, code);
    }
    throw error;
  }
}
