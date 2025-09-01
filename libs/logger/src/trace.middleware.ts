import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';
import * as cls from 'cls-hooked';

/**
 * Namespace for storing trace context
 */
export const TraceNamespace = cls.createNamespace('trace');

/**
 * Key used to store trace ID in the CLS namespace
 */
export const TRACE_ID_KEY = 'traceId';

/**
 * Header name for trace ID
 */
export const TRACE_HEADER = 'X-Trace-Id';

/**
 * Gets the current trace ID from the CLS namespace
 */
export function getTraceId(): string | undefined {
  if (TraceNamespace.active) {
    return TraceNamespace.get(TRACE_ID_KEY);
  }
  return undefined;
}

/**
 * Middleware for adding trace IDs to requests and responses
 */
@Injectable()
export class TraceMiddleware implements NestMiddleware {
  /**
   * Middleware implementation
   * - Extracts or generates a trace ID for each request
   * - Stores it in CLS namespace for access throughout the request lifecycle
   * - Adds it to the response headers
   */
  use(req: Request, res: Response, next: NextFunction): void {
    // Extract trace ID from headers or generate a new one
    const traceId =
      (req.headers[TRACE_HEADER.toLowerCase()] as string) || uuidv4();

    // Add trace ID to CLS namespace
    TraceNamespace.run(() => {
      TraceNamespace.set(TRACE_ID_KEY, traceId);

      // Add trace ID to response headers
      res.setHeader(TRACE_HEADER, traceId);

      next();
    });
  }
}

/**
 * Run a function within the trace namespace and with the given trace ID
 * Useful for testing or manual context creation
 */
export function runWithTraceId<T>(traceId: string, fn: () => T): T {
  let result: T;
  TraceNamespace.run(() => {
    TraceNamespace.set(TRACE_ID_KEY, traceId);
    result = fn();
  });
  return result!;
}
