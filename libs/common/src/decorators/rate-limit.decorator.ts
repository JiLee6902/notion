import { SetMetadata } from '@nestjs/common';

// Metadata key for rate limiting
export const RATE_LIMIT_KEY = 'rateLimit';

// Rate limit configuration interface
export interface RateLimitConfig {
  name: string;
  limit: number;
  windowSeconds: number;
}

// Decorator for setting rate limits
export const RateLimit = (name: string, limit: number, windowSeconds: number) =>
  SetMetadata(RATE_LIMIT_KEY, { name, limit, windowSeconds });
