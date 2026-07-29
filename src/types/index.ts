/**
 * Global Types and Interfaces
 *
 * Re-export all types from this file for convenient imports:
 * import type { User, ApiResponse } from '@types'
 */

export type { User, UserRole, UserPermission } from './user.types';
export type { ApiResponse, ApiError, ApiPaginationMeta } from './api.types';
export type { RequestConfig } from './api.types';
export type { AuthState, AuthContextType } from './auth.types';
export type { FeatureFlagConfig } from './feature-flags.types';

// Common utility types
export type Nullable<T> = T | null;
export type Optional<T> = T | undefined;
export type AsyncFunction<T> = () => Promise<T>;
export type VoidFunction = () => void;

export type DeepPartial<T> = T extends object
  ? {
      [P in keyof T]?: DeepPartial<T[P]>;
    }
  : T;

export type DeepReadonly<T> = T extends object
  ? {
      readonly [P in keyof T]: DeepReadonly<T[P]>;
    }
  : T;

// Callback types
export type SuccessCallback<T> = (data: T) => void;
export type ErrorCallback = (error: Error) => void;
export type ChangeCallback<T> = (value: T) => void;
