/**
 * Feature Flags Types
 *
 * Feature flags allow controlling features at runtime without redeployment
 */

export type FeatureFlagValue = boolean | string | number | object;

export interface FeatureFlagConfig {
  enabled: boolean;
  value?: FeatureFlagValue;
  description?: string;
  rolloutPercentage?: number; // 0-100
  targetUserIds?: string[];
  targetRoles?: string[];
}

export interface FeatureFlags {
  [key: string]: FeatureFlagConfig;
}

export interface FeatureFlagsResponse {
  flags: FeatureFlags;
  timestamp: string;
  version: string;
}

/**
 * Feature flag keys for type safety
 */
export enum FeatureFlagKey {
  AUTHENTICATION = 'AUTHENTICATION',
  DASHBOARD = 'DASHBOARD',
  USER_MANAGEMENT = 'USER_MANAGEMENT',
  ADVANCED_SEARCH = 'ADVANCED_SEARCH',
  EXPORT_DATA = 'EXPORT_DATA',
  ANALYTICS = 'ANALYTICS',
  DARK_MODE = 'DARK_MODE',
  BETA_FEATURES = 'BETA_FEATURES',
}
