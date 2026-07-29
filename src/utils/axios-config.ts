/**
 * Axios Configuration and Interceptors
 *
 * Enterprise-grade HTTP client with:
 * - Request/response interceptors
 * - Automatic token refresh
 * - Retry logic
 * - Error handling
 * - Type safety
 */

import axios, { AxiosInstance, AxiosError, AxiosResponse } from 'axios';

import { API_BASE_URL, API_TIMEOUT, JWT_STORAGE_KEY, REFRESH_TOKEN_KEY } from '@constants';
import type { ApiResponse, ApiError } from '@types';
import { logger } from './logger';

const apiLogger = logger.scope('API');

/**
 * Create axios instance with default config
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Send cookies with requests
});

/**
 * Request Interceptor
 * Adds authentication token and prepares request
 */
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(JWT_STORAGE_KEY);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    apiLogger.debug('API Request', {
      method: config.method?.toUpperCase(),
      url: config.url,
      params: config.params,
    });

    return config;
  },
  (error) => {
    apiLogger.error('Request interceptor error', error);
    return Promise.reject(error);
  },
);

/**
 * Response Interceptor
 * Handles token refresh and error responses
 */
apiClient.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    apiLogger.debug('API Response', {
      status: response.status,
      url: response.config.url,
    });

    return response;
  },
  async (error: AxiosError<ApiError>) => {
    const originalRequest = error.config;

    // Don't retry if no config or already retried
    if (!originalRequest || originalRequest.retry) {
      return Promise.reject(error);
    }

    apiLogger.warn('API Error Response', {
      status: error.response?.status,
      message: error.response?.data?.message,
      url: error.config?.url,
    });

    // Handle 401 Unauthorized - Try to refresh token
    if (error.response?.status === 401) {
      originalRequest.retry = true;

      try {
        const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);

        if (!refreshToken) {
          // No refresh token available, redirect to login
          window.location.href = '/auth/login';
          return Promise.reject(error);
        }

        // Attempt to refresh the access token
        const response = await axios.post(`${API_BASE_URL}/auth/refresh`, {
          refreshToken,
        });

        const { accessToken } = response.data.data;

        // Store new token
        localStorage.setItem(JWT_STORAGE_KEY, accessToken);

        // Update authorization header
        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        // Retry original request
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem(JWT_STORAGE_KEY);
        localStorage.removeItem(REFRESH_TOKEN_KEY);
        window.location.href = '/auth/login';
        return Promise.reject(refreshError);
      }
    }

    // Handle 403 Forbidden
    if (error.response?.status === 403) {
      apiLogger.warn('Access forbidden', { url: error.config?.url });
      // Could redirect to unauthorized page
    }

    // Handle 404 Not Found
    if (error.response?.status === 404) {
      apiLogger.warn('Resource not found', { url: error.config?.url });
    }

    // Handle 500+ Server errors
    if (error.response?.status && error.response.status >= 500) {
      apiLogger.error('Server error', {
        status: error.response.status,
        message: error.response.data?.message,
      });
    }

    // Network error or timeout
    if (!error.response) {
      apiLogger.error('Network error', {
        message: error.message,
      });
    }

    return Promise.reject(error);
  },
);

/**
 * Type-safe API wrapper
 */
export const createApiCall = async <T = unknown>(
  method: 'get' | 'post' | 'put' | 'patch' | 'delete',
  url: string,
  config?: {
    data?: unknown;
    params?: Record<string, unknown>;
    headers?: Record<string, string>;
  },
): Promise<T> => {
  try {
    const response = await apiClient[method]<ApiResponse<T>>(url, config?.data, {
      params: config?.params,
      headers: config?.headers,
    });

    return response.data.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      throw {
        status: error.response?.status,
        message: error.response?.data?.message || error.message,
        data: error.response?.data,
      };
    }

    throw error;
  }
};

export default apiClient;
