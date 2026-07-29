/**
 * API-related types
 */

export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
  timestamp: string;
}

export interface ApiListResponse<T = unknown> {
  success: boolean;
  data: T[];
  meta: ApiPaginationMeta;
  message?: string;
  timestamp: string;
}

export interface ApiPaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, string | string[]>;
  timestamp: string;
  path?: string;
  method?: string;
}

export interface RequestConfig {
  headers?: Record<string, string>;
  params?: Record<string, unknown>;
  timeout?: number;
  withCredentials?: boolean;
  cancelToken?: { token: string };
}

/**
 * HTTP Error Response
 * Structured error response from the API
 */
export interface HttpErrorResponse {
  status: number;
  statusText: string;
  data: ApiError;
}

/**
 * Pagination Request Parameters
 */
export interface PaginationParams {
  page: number;
  limit: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Filter and search parameters
 */
export interface FilterParams {
  search?: string;
  filters?: Record<string, string | number | boolean>;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
