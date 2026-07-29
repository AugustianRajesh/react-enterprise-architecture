/**
 * Global Constants
 *
 * Centralized constants to avoid magic strings and numbers
 * Organized by feature/domain
 */

// Application Constants
export const APP_NAME = process.env.VITE_APP_NAME ?? 'Enterprise React App';
export const APP_VERSION = process.env.VITE_APP_VERSION ?? '1.0.0';
export const ENVIRONMENT = process.env.VITE_ENVIRONMENT ?? 'development';
export const IS_PRODUCTION = ENVIRONMENT === 'production';
export const IS_DEVELOPMENT = ENVIRONMENT === 'development';
export const IS_TEST = ENVIRONMENT === 'test';

// API Configuration
export const API_BASE_URL = process.env.VITE_API_URL ?? 'http://localhost:3000';
export const API_AUTH_URL = process.env.VITE_AUTH_API_URL ?? `${API_BASE_URL}/auth`;
export const API_TIMEOUT = parseInt(process.env.VITE_API_TIMEOUT ?? '30000', 10);

// Authentication
export const JWT_STORAGE_KEY = process.env.VITE_JWT_STORAGE_KEY ?? 'auth_token';
export const REFRESH_TOKEN_KEY = 'refresh_token';
export const TOKEN_EXPIRY_BUFFER = 5 * 60 * 1000; // 5 minutes before expiry
export const MAX_LOGIN_ATTEMPTS = 5;
export const LOGIN_LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes

// Validation
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const USERNAME_PATTERN = /^[a-zA-Z0-9_-]{3,20}$/;

// Pagination
export const DEFAULT_PAGE = 1;
export const DEFAULT_LIMIT = 10;
export const DEFAULT_SORT_BY = 'createdAt';
export const DEFAULT_SORT_ORDER = 'desc' as const;
export const MAX_LIMIT = 100;

// Debounce & Throttle
export const DEBOUNCE_DELAY = 300; // ms
export const SEARCH_DEBOUNCE_DELAY = 500; // ms
export const THROTTLE_DELAY = 100; // ms

// Timeouts & Delays
export const TOAST_DURATION = 3000; // ms
export const MODAL_ANIMATION_DURATION = 300; // ms
export const ROUTE_TRANSITION_DURATION = 200; // ms
export const AUTO_SAVE_DELAY = 2000; // ms

// Cache
export const QUERY_CACHE_TIME = 5 * 60 * 1000; // 5 minutes
export const STALE_TIME = 1 * 60 * 1000; // 1 minute
export const GC_TIME = 10 * 60 * 1000; // 10 minutes (garbage collection)

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  SERVER_ERROR: 'Server error. Please try again later.',
  UNAUTHORIZED: 'Unauthorized. Please log in.',
  FORBIDDEN: 'Access denied. You do not have permission.',
  NOT_FOUND: 'Resource not found.',
  VALIDATION_ERROR: 'Validation failed. Please check your input.',
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
  SESSION_EXPIRED: 'Your session has expired. Please log in again.',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Logged in successfully!',
  LOGOUT_SUCCESS: 'Logged out successfully!',
  CREATE_SUCCESS: 'Created successfully!',
  UPDATE_SUCCESS: 'Updated successfully!',
  DELETE_SUCCESS: 'Deleted successfully!',
  SAVE_SUCCESS: 'Saved successfully!',
} as const;

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: JWT_STORAGE_KEY,
  REFRESH_TOKEN: REFRESH_TOKEN_KEY,
  USER_PREFERENCE_THEME: 'user_preference_theme',
  USER_PREFERENCE_LANGUAGE: 'user_preference_language',
  RECENT_SEARCHES: 'recent_searches',
  SAVED_FILTERS: 'saved_filters',
} as const;

// Feature Flags
export const FEATURE_FLAGS_DEFAULT = {
  AUTHENTICATION: true,
  DASHBOARD: true,
  USER_MANAGEMENT: false,
  ADVANCED_SEARCH: false,
  EXPORT_DATA: false,
  ANALYTICS: false,
  DARK_MODE: true,
  BETA_FEATURES: false,
} as const;

// Regular Expressions
export const REGEX = {
  EMAIL: EMAIL_PATTERN,
  PASSWORD: PASSWORD_PATTERN,
  USERNAME: USERNAME_PATTERN,
  URL: /^(https?:\/\/)?(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&/=]*)$/,
  PHONE: /^[+]?[(]?[0-9]{3}[)]?[-\s.]?[0-9]{3}[-\s.]?[0-9]{4,6}$/,
  UUID: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
} as const;

// Routes
export const ROUTES = {
  HOME: '/',
  LOGIN: '/auth/login',
  SIGNUP: '/auth/signup',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password/:token',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  SETTINGS: '/settings',
  USERS: '/users',
  NOT_FOUND: '/404',
  UNAUTHORIZED: '/401',
  SERVER_ERROR: '/500',
} as const;

// Roles & Permissions
export const ROLE_PERMISSIONS = {
  ADMIN: ['*'], // All permissions
  MODERATOR: ['READ_USER', 'UPDATE_USER', 'CREATE_POST', 'DELETE_POST'],
  USER: ['READ_USER', 'CREATE_POST'],
  GUEST: [],
} as const;

// Breakpoints (matching MUI defaults)
export const BREAKPOINTS = {
  XS: 0,
  SM: 600,
  MD: 960,
  LG: 1264,
  XL: 1904,
} as const;

// Logging Levels
export const LOG_LEVEL = {
  ERROR: 'error',
  WARN: 'warn',
  INFO: 'info',
  DEBUG: 'debug',
  TRACE: 'trace',
} as const;

// Date Formats
export const DATE_FORMATS = {
  ISO: 'YYYY-MM-DD',
  US: 'MM/DD/YYYY',
  EU: 'DD/MM/YYYY',
  ISO_DATETIME: "YYYY-MM-DD'T'HH:mm:ss'Z'",
  DISPLAY_DATE: 'MMM DD, YYYY',
  DISPLAY_DATETIME: 'MMM DD, YYYY HH:mm',
} as const;
