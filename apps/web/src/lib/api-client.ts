import { ApiResponse, ApiSuccessResponse } from '@istm-bukavu/api-contracts';

export class ApiError extends Error {
  constructor(
    message: string,
    public code: string = 'UNKNOWN_ERROR',
    public fields?: Record<string, string[]>,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function apiClient<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const baseUrl = '/api/v1';
  const url = `${baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  const headers = new Headers(options.headers || {});
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data: ApiResponse<T> = await response.json().catch(() => ({
    success: false,
    error: {
      code: 'INVALID_JSON',
      message: 'Réponse serveur invalide.',
    },
    meta: {
      requestId: 'N/A',
      timestamp: new Date().toISOString(),
    },
  }));

  if (!data.success) {
    throw new ApiError(data.error.message, data.error.code, data.error.fields);
  }

  return (data as ApiSuccessResponse<T>).data;
}
