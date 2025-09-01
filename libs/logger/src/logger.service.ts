import { Injectable, LoggerService, LogLevel, Optional } from '@nestjs/common';
import * as winston from 'winston';
import { createWinstonLoggerOptions } from './logger.config';
import { getTraceId } from './trace.middleware';

/**
 * List of sensitive fields that should be masked in log output
 */
const SENSITIVE_FIELDS = ['password', 'token', 'accessToken', 'refreshToken'];

/**
 * Replacement for masked fields
 */
const MASK_VALUE = '***';

/**
 * AppLoggerService implements NestJS LoggerService with Winston
 * Features:
 * - Trace ID integration
 * - Sensitive data masking
 * - Configurable log levels
 * - Context support
 */
@Injectable()
export class AppLoggerService implements LoggerService {
  private logger: winston.Logger;
  private context?: string;
  private enabledLevels: LogLevel[] = [
    'log',
    'error',
    'warn',
    'debug',
    'verbose',
  ];

  /**
   * Create a new AppLoggerService instance
   * @param context Optional context name (typically the class/service name)
   */
  constructor(@Optional() context?: string) {
    this.logger = winston.createLogger(createWinstonLoggerOptions());
    this.context = context;
  }

  /**
   * Set the context for this logger instance
   * @param context The context name
   */
  setContext(context: string): void {
    this.context = context;
  }

  /**
   * Mask sensitive data in log payload
   * @param data Data to mask
   * @param processedObjects WeakSet to track processed objects (prevents circular references)
   */
  private maskSensitiveData<T>(data: T, processedObjects = new WeakSet()): T {
    if (!data || typeof data !== 'object') {
      return data;
    }

    // Handle circular references
    if (processedObjects.has(data as object)) {
      return '[Circular Reference]' as any;
    }

    // Add current object to processed set
    processedObjects.add(data as object);

    const result = { ...data } as any;

    for (const key in result) {
      if (SENSITIVE_FIELDS.includes(key.toLowerCase())) {
        result[key] = MASK_VALUE;
      } else if (typeof result[key] === 'object' && result[key] !== null) {
        result[key] = this.maskSensitiveData(result[key], processedObjects);
      }
    }

    return result;
  }

  /**
   * Format log metadata with trace ID and context
   * @param message Message to log
   * @param context Optional context override
   * @param meta Additional metadata
   */
  private formatLogEntry(
    message: any,
    context?: string | null,
    meta: Record<string, any> = {},
  ): { message: any; meta: Record<string, any> } {
    // Clean and prepare message
    const formattedMessage =
      typeof message === 'object'
        ? JSON.stringify(this.maskSensitiveData(message))
        : message;

    // Get trace ID
    const traceId = getTraceId();
    const logMeta = { ...meta };

    // Add trace ID if available
    if (traceId) {
      logMeta.traceId = traceId;
    }

    // Set context (override takes precedence over instance context)
    const contextToUse = context || this.context;
    if (contextToUse) {
      logMeta.context = contextToUse;
    }

    return {
      message: formattedMessage,
      meta: this.maskSensitiveData(logMeta),
    };
  }

  /**
   * Check if a specific log level is enabled
   * @param level Log level to check
   */
  private isLevelEnabled(level: LogLevel): boolean {
    return this.enabledLevels.includes(level);
  }

  /**
   * Set enabled log levels
   * @param levels Array of log levels to enable
   */
  setLogLevels(levels: LogLevel[]): void {
    this.enabledLevels = levels;
  }

  /**
   * Log a debug message
   * @param message Log message
   * @param context Optional context override
   * @param meta Additional metadata
   */
  debug(message: any, meta?: Record<string, any>, context?: string): void {
    if (!this.isLevelEnabled('debug')) {
      return;
    }

    const { message: formattedMessage, meta: formattedMeta } =
      this.formatLogEntry(message, context, meta);
    this.logger.debug(formattedMessage, formattedMeta);
  }

  /**
   * Log a verbose message
   * @param message Log message
   * @param context Optional context override
   * @param meta Additional metadata
   */
  verbose(message: any, context?: string, meta?: Record<string, any>): void {
    if (!this.isLevelEnabled('verbose')) {
      return;
    }

    const { message: formattedMessage, meta: formattedMeta } =
      this.formatLogEntry(message, context, meta);
    this.logger.verbose(formattedMessage, formattedMeta);
  }

  /**
   * Log an info message (alias for 'log')
   * @param message Log message
   * @param context Optional context override
   * @param meta Additional metadata
   */
  log(message: any, meta?: Record<string, any>, context?: string | null): void {
    if (!this.isLevelEnabled('log')) {
      return;
    }

    const { message: formattedMessage, meta: formattedMeta } =
      this.formatLogEntry(message, context, meta);
    this.logger.info(formattedMessage, formattedMeta);
  }

  /**
   * Log a warning message
   * @param message Log message
   * @param context Optional context override
   * @param meta Additional metadata
   */
  warn(message: any, meta?: Record<string, any>, context?: string): void {
    if (!this.isLevelEnabled('warn')) {
      return;
    }

    const { message: formattedMessage, meta: formattedMeta } =
      this.formatLogEntry(message, context, meta);
    this.logger.warn(formattedMessage, formattedMeta);
  }

  /**
   * Log an error message
   * @param message Log message
   * @param trace Optional stack trace
   * @param context Optional context override
   * @param meta Additional metadata
   */
  error(
    message: any,
    meta?: Record<string, any>,
    trace?: string,
    context?: string,
  ): void {
    if (!this.isLevelEnabled('error')) {
      return;
    }

    const { message: formattedMessage, meta: formattedMeta } =
      this.formatLogEntry(message, context, meta);

    // Add trace if available
    const errorMeta = trace ? { ...formattedMeta, trace } : formattedMeta;

    this.logger.error(formattedMessage, errorMeta);
  }

  /**
   * Log a fatal error message
   * @param message Log message
   * @param context Optional context override
   * @param meta Additional metadata
   */
  fatal(message: any, context?: string, meta?: Record<string, any>): void {
    const { message: formattedMessage, meta: formattedMeta } =
      this.formatLogEntry(message, context, meta);

    // Mark as fatal
    const fatalMeta = { ...formattedMeta, isFatal: true };

    this.logger.error(formattedMessage, fatalMeta);
  }
}
