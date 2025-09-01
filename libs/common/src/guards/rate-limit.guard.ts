import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RedisService } from '@watch/redis';
import { AppLoggerService } from '@watch/logger';
import { Request, Response } from 'express';
import {
  RateLimit,
  RATE_LIMIT_KEY,
  RateLimitConfig,
} from '@watch/common/index';

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly redisService: RedisService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(RateLimitGuard.name);
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Get rate limit configuration from metadata
    const rateLimitConfig = this.reflector.get<RateLimitConfig>(
      RATE_LIMIT_KEY,
      context.getHandler(),
    );

    if (!rateLimitConfig) {
      // No rate limiting configured for this endpoint
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();

    // Get client IP address
    const clientIp = this.getClientIp(request);

    // Create Redis key for rate limiting
    const redisKey = `rate_limit:${rateLimitConfig.name}:${clientIp}`;

    this.logger.log('Checking rate limit', {
      endpoint: rateLimitConfig.name,
      clientIp,
      limit: rateLimitConfig.limit,
      window: rateLimitConfig.windowSeconds,
    });

    try {
      // Get current count from Redis
      const currentCountStr = await this.redisService.get(redisKey);
      const currentCount = currentCountStr ? parseInt(currentCountStr, 10) : 0;

      // Check if limit is exceeded
      if (currentCount >= rateLimitConfig.limit) {
        // Get TTL for retry-after header
        const ttl = await this.getTTL(redisKey);
        const retryAfter = Math.max(ttl, 1);

        // Set rate limit headers
        this.setRateLimitHeaders(response, {
          limit: rateLimitConfig.limit,
          remaining: 0,
          reset: new Date(Date.now() + retryAfter * 1000),
          retryAfter,
        });

        this.logger.warn('Rate limit exceeded', {
          endpoint: rateLimitConfig.name,
          clientIp,
          currentCount,
          limit: rateLimitConfig.limit,
          retryAfter,
        });

        throw new HttpException(
          {
            statusCode: HttpStatus.TOO_MANY_REQUESTS,
            message: 'Too many requests',
            error: 'Rate limit exceeded',
            retryAfter,
            limit: rateLimitConfig.limit,
            remaining: 0,
          },
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }

      // Increment counter
      const newCount = await this.incrementCounter(
        redisKey,
        rateLimitConfig.windowSeconds,
      );

      // Calculate remaining requests
      const remaining = Math.max(rateLimitConfig.limit - newCount, 0);

      // Set rate limit headers
      this.setRateLimitHeaders(response, {
        limit: rateLimitConfig.limit,
        remaining,
        reset: new Date(Date.now() + rateLimitConfig.windowSeconds * 1000),
      });

      this.logger.log('Rate limit check passed', {
        endpoint: rateLimitConfig.name,
        clientIp,
        currentCount: newCount,
        remaining,
        limit: rateLimitConfig.limit,
      });

      return true;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      this.logger.error(
        'Error checking rate limit',
        {
          endpoint: rateLimitConfig.name,
          clientIp,
        },
        error,
      );

      // If Redis is down, allow the request but log the error
      return true;
    }
  }

  /**
   * Extract client IP address from request
   * @param request Express request object
   * @returns Client IP address
   */
  private getClientIp(request: Request): string {
    // Check for forwarded IPs first (common in production behind proxy/load balancer)
    const forwarded = request.headers['x-forwarded-for'];
    if (forwarded && typeof forwarded === 'string') {
      // Take the first IP if there are multiple
      return forwarded.split(',')[0].trim();
    }

    // Check for real IP header
    const realIp = request.headers['x-real-ip'];
    if (realIp && typeof realIp === 'string') {
      return realIp;
    }

    // Fall back to connection remote address
    return (
      request.connection?.remoteAddress ||
      request.socket?.remoteAddress ||
      request.ip ||
      'unknown'
    );
  }

  /**
   * Get TTL (Time To Live) for a Redis key
   * @param key Redis key
   * @returns TTL in seconds
   */
  private async getTTL(key: string): Promise<number> {
    try {
      return await this.redisService.getTTL(key);
    } catch (error) {
      this.logger.error('Failed to get TTL from Redis', { key }, error);
      return 0;
    }
  }

  /**
   * Increment counter in Redis with TTL
   * @param key Redis key
   * @param ttlSeconds TTL in seconds
   * @returns New count value
   */
  private async incrementCounter(
    key: string,
    ttlSeconds: number,
  ): Promise<number> {
    try {
      return await this.redisService.incrementRateLimitCounter(key, ttlSeconds);
    } catch (error) {
      this.logger.error('Failed to increment counter in Redis', { key }, error);
      throw error;
    }
  }

  /**
   * Set rate limit headers on response
   * @param response Express response object
   * @param headers Rate limit header values
   */
  private setRateLimitHeaders(
    response: Response,
    headers: {
      limit: number;
      remaining: number;
      reset: Date;
      retryAfter?: number;
    },
  ): void {
    response.setHeader('X-RateLimit-Limit', headers.limit);
    response.setHeader('X-RateLimit-Remaining', headers.remaining);
    response.setHeader(
      'X-RateLimit-Reset',
      Math.floor(headers.reset.getTime() / 1000),
    );

    if (headers.retryAfter !== undefined) {
      response.setHeader('Retry-After', headers.retryAfter);
    }
  }
}
