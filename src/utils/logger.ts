/**
 * Logger Utility
 *
 * Centralized logging service with:
 * - Environment-aware logging
 * - No console.log in production
 * - Structured logging
 * - Error tracking integration ready
 */

import { ENVIRONMENT, IS_PRODUCTION } from '@constants';

export type LogLevel = 'error' | 'warn' | 'info' | 'debug' | 'trace';

interface LogContext {
  timestamp: string;
  level: LogLevel;
  message: string;
  data?: unknown;
  error?: Error;
  stackTrace?: string;
}

const LOG_LEVELS = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3,
  trace: 4,
} as const;

const COLORS = {
  error: '\x1b[31m', // Red
  warn: '\x1b[33m', // Yellow
  info: '\x1b[36m', // Cyan
  debug: '\x1b[35m', // Magenta
  trace: '\x1b[37m', // White
  reset: '\x1b[0m',
} as const;

class Logger {
  private currentLevel: LogLevel = IS_PRODUCTION ? 'warn' : 'debug';

  constructor() {
    // In production, only log errors and warnings
    if (IS_PRODUCTION) {
      this.currentLevel = 'warn';
    }
  }

  /**
   * Set the logging level
   */
  setLevel(level: LogLevel): void {
    this.currentLevel = level;
  }

  /**
   * Get current logging level
   */
  getLevel(): LogLevel {
    return this.currentLevel;
  }

  /**
   * Check if a log level should be logged
   */
  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] <= LOG_LEVELS[this.currentLevel];
  }

  /**
   * Format log context
   */
  private formatContext(context: LogContext): string {
    const prefix = `[${context.timestamp}] [${context.level.toUpperCase()}]`;
    const data = context.data ? ` ${JSON.stringify(context.data)}` : '';
    const error = context.error ? `\n${context.error.stack}` : '';

    return `${prefix} ${context.message}${data}${error}`;
  }

  /**
   * Internal log method
   */
  private log(level: LogLevel, message: string, data?: unknown, error?: Error): void {
    if (!this.shouldLog(level)) {
      return;
    }

    const context: LogContext = {
      timestamp: new Date().toISOString(),
      level,
      message,
      data,
      error,
      stackTrace: error?.stack,
    };

    const formatted = this.formatContext(context);

    // Use console methods appropriate to the level
    switch (level) {
      case 'error':
        console.error(`${COLORS.error}${formatted}${COLORS.reset}`, error);
        // Could send to error tracking service (Sentry, etc.)
        break;
      case 'warn':
        console.warn(`${COLORS.warn}${formatted}${COLORS.reset}`);
        break;
      case 'info':
        console.info(`${COLORS.info}${formatted}${COLORS.reset}`);
        break;
      case 'debug':
        console.debug(`${COLORS.debug}${formatted}${COLORS.reset}`);
        break;
      case 'trace':
        console.trace(`${COLORS.trace}${formatted}${COLORS.reset}`);
        break;
    }

    // Could also send to centralized logging service
    this.sendToAnalytics(context);
  }

  /**
   * Send log to analytics/monitoring service
   */
  private sendToAnalytics(context: LogContext): void {
    // Implement integration with Sentry, DataDog, etc.
    if (IS_PRODUCTION && context.level === 'error') {
      // sendToErrorTrackingService(context);
    }
  }

  /**
   * Log error message
   */
  error(message: string, error?: Error | unknown, data?: unknown): void {
    const err = error instanceof Error ? error : new Error(String(error));
    this.log('error', message, data, err);
  }

  /**
   * Log warning message
   */
  warn(message: string, data?: unknown): void {
    this.log('warn', message, data);
  }

  /**
   * Log info message
   */
  info(message: string, data?: unknown): void {
    this.log('info', message, data);
  }

  /**
   * Log debug message
   */
  debug(message: string, data?: unknown): void {
    this.log('debug', message, data);
  }

  /**
   * Log trace message
   */
  trace(message: string, data?: unknown): void {
    this.log('trace', message, data);
  }

  /**
   * Create a scoped logger for a specific module
   */
  scope(moduleName: string): ScopedLogger {
    return new ScopedLogger(this, moduleName);
  }
}

/**
 * Scoped Logger for module-specific logging
 */
class ScopedLogger {
  constructor(
    private logger: Logger,
    private moduleName: string,
  ) {}

  private formatMessage(message: string): string {
    return `[${this.moduleName}] ${message}`;
  }

  error(message: string, error?: Error | unknown, data?: unknown): void {
    this.logger.error(this.formatMessage(message), error, data);
  }

  warn(message: string, data?: unknown): void {
    this.logger.warn(this.formatMessage(message), data);
  }

  info(message: string, data?: unknown): void {
    this.logger.info(this.formatMessage(message), data);
  }

  debug(message: string, data?: unknown): void {
    this.logger.debug(this.formatMessage(message), data);
  }

  trace(message: string, data?: unknown): void {
    this.logger.trace(this.formatMessage(message), data);
  }
}

// Export singleton instance
export const logger = new Logger();

// Re-export for convenience
export default logger;
