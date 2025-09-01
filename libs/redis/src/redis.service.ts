import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService {
  private readonly logger = new Logger(RedisService.name);
  private readonly redis: Redis;
  private clientInitialized = false;

  constructor(private configService: ConfigService) {
    const redisConfig = {
      host: this.configService.get('REDIS_HOST', 'localhost'),
      port: this.configService.get('REDIS_PORT', '6379'),
    };
    console.log('Redis config:', redisConfig);

    this.redis = new Redis(redisConfig);

    this.redis.on('connect', () => {
      console.log('Redis connected successfully');
    });

    this.redis.on('error', (error) => {
      console.error('Redis connection error:', error);
    });
  }

  private async getRedisClient(): Promise<Redis> {
    if (!this.clientInitialized) {
      try {
        this.clientInitialized = true;
        this.logger.log('Redis client initialized successfully');
      } catch (error) {
        this.logger.error(
          `Failed to initialize Redis client: ${error.message}`,
          error.stack,
        );
        throw error;
      }
    }
    return this.redis;
  }

  /**
   * Add a customer token to the blacklist
   * @param accountId The account ID
   * @param jti The JWT ID
   * @param expiresIn Time in seconds until the token expires
   */
  async addCustomerTokenToBlacklist(
    accountId: string,
    jti: string,
    expiresIn: number,
  ): Promise<void> {
    try {
      this.logger.debug(
        `Adding customer token to blacklist: ${jti} for account: ${accountId}`,
      );

      // Store the token in the blacklist with the account ID as a prefix
      const key = `blacklist:customer:${accountId}:${jti}`;
      const redis = await this.getRedisClient();
      await redis.set(key, '1', 'EX', expiresIn);

      this.logger.debug(
        `Token added to blacklist: ${jti} for account: ${accountId}`,
      );
    } catch (error) {
      this.logger.error(
        `Error adding token to blacklist: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Add an admin token to the blacklist
   * @param accountId The account ID
   * @param jti The JWT ID
   * @param expiresIn Time in seconds until the token expires
   */
  async addAdminTokenToBlacklist(
    accountId: string,
    jti: string,
    expiresIn: number,
  ): Promise<void> {
    try {
      this.logger.debug(
        `Adding admin token to blacklist: ${jti} for account: ${accountId}`,
      );

      // Store the token in the blacklist with the account ID as a prefix
      const key = `blacklist:admin:${accountId}:${jti}`;
      const redis = await this.getRedisClient();
      await redis.set(key, '1', 'EX', expiresIn);

      this.logger.debug(
        `Token added to blacklist: ${jti} for account: ${accountId}`,
      );
    } catch (error) {
      this.logger.error(
        `Error adding token to blacklist: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Check if a customer token is blacklisted
   * @param accountId The account ID
   * @param jti The JWT ID
   * @returns True if the token is blacklisted, false otherwise
   */
  async isCustomerTokenBlacklisted(
    accountId: string,
    jti: string,
  ): Promise<boolean> {
    try {
      this.logger.debug(
        `Checking if customer token is blacklisted: ${jti} for account: ${accountId}`,
      );

      const key = `blacklist:customer:${accountId}:${jti}`;
      const redis = await this.getRedisClient();
      const result = await redis.exists(key);

      const isBlacklisted = result === 1;
      this.logger.debug(
        `Token ${jti} for account ${accountId} is ${
          isBlacklisted ? 'blacklisted' : 'not blacklisted'
        }`,
      );

      return isBlacklisted;
    } catch (error) {
      this.logger.error(
        `Error checking if token is blacklisted: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Check if a admin token is blacklisted
   * @param accountId The account ID
   * @param jti The JWT ID
   * @returns True if the token is blacklisted, false otherwise
   */
  async isAdminTokenBlacklisted(
    accountId: string,
    jti: string,
  ): Promise<boolean> {
    try {
      this.logger.debug(
        `Checking if admin token is blacklisted: ${jti} for account: ${accountId}`,
      );

      const key = `blacklist:admin:${accountId}:${jti}`;
      const redis = await this.getRedisClient();
      const result = await redis.exists(key);

      const isBlacklisted = result === 1;
      this.logger.debug(
        `Token ${jti} for account ${accountId} is ${
          isBlacklisted ? 'blacklisted' : 'not blacklisted'
        }`,
      );

      return isBlacklisted;
    } catch (error) {
      this.logger.error(
        `Error checking if token is blacklisted: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Mark a payment event as processed
   * @param orderId The order ID
   */
  async markPaymentAsProcessed(orderId: string): Promise<void> {
    try {
      const key = `payment:processor:event:${orderId}`;
      // Store for 30 days to prevent duplicate processing
      const redis = await this.getRedisClient();
      await redis.set(key, 'processed', 'EX', 60 * 60 * 24 * 30);
    } catch (error) {
      this.logger.error(
        `Error marking payment as processed: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Check and increment retry count for a payment event
   * @param orderId The order ID
   * @param maxRetries The maximum number of retries allowed
   * @returns An object containing the retry count and whether it exceeds the max retries
   */
  async checkAndIncrementRetryCount(
    orderId: string,
    maxRetries: number = 3,
  ): Promise<{ retryCount: number; exceedsMaxRetries: boolean }> {
    try {
      const retryKey = `payment:retry:${orderId}`;
      const redis = await this.getRedisClient();

      // Increment retry count
      const retryCount = await redis.incr(retryKey);

      // Set expiration for retry key (24 hours)
      await redis.expire(retryKey, 60 * 60 * 24);

      this.logger.debug(`Retry count for ${orderId}: ${retryCount}`);

      return {
        retryCount,
        exceedsMaxRetries: retryCount > maxRetries,
      };
    } catch (error) {
      this.logger.error(
        `Error checking and incrementing retry count: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Reset retry count for a payment event
   * @param orderId The order ID
   */
  async resetRetryCount(orderId: string): Promise<void> {
    try {
      const retryKey = `payment:retry:${orderId}`;
      const redis = await this.getRedisClient();
      await redis.del(retryKey);
      this.logger.debug(`Reset retry count for ${orderId}`);
    } catch (error) {
      this.logger.error(
        `Error resetting retry count: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Set the last valid time for an account
   * @param accountId The account ID
   * @param timestamp The timestamp of the last valid time
   */
  async setLastValidTime(accountId: string, timestamp: number): Promise<void> {
    try {
      this.logger.debug(`Setting last valid time for account: ${accountId}`);

      const key = `last_valid_time:${accountId}`;
      const redis = await this.getRedisClient();
      await redis.set(key, timestamp.toString());

      this.logger.debug(`Last valid time set for account: ${accountId}`);
    } catch (error) {
      this.logger.error(
        `Error setting last valid time: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Check if a token was issued before the last valid time
   * @param accountId The account ID
   * @param iat The issued at time of the token
   * @returns True if the token was issued before the last valid time, false otherwise
   */
  async isIssuedBeforeLastValidTime(
    accountId: string,
    iat: number,
  ): Promise<boolean> {
    try {
      this.logger.debug(
        `Checking if token was issued before valid time for account: ${accountId}`,
      );

      const key = `last_valid_time:${accountId}`;
      const redis = await this.getRedisClient();
      const lastValidTime = await redis.get(key);

      if (!lastValidTime) {
        this.logger.debug(`No valid record found for account: ${accountId}`);
        return false;
      }

      const issuedBeforePasswordChange = iat < parseInt(lastValidTime, 10);
      this.logger.debug(
        `Token for account ${accountId} was ${
          issuedBeforePasswordChange ? 'issued before' : 'issued after'
        } valid`,
      );

      return issuedBeforePasswordChange;
    } catch (error) {
      this.logger.error(
        `Error checking if token was issued before valid time: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Check if a key exists in Redis
   * @param key The key to check
   * @returns 1 if the key exists, 0 otherwise
   */
  async exists(key: string): Promise<number> {
    try {
      this.logger.debug(`Checking if key exists: ${key}`);
      const redis = await this.getRedisClient();
      const result = await redis.exists(key);
      this.logger.debug(
        `Key ${key} ${result === 1 ? 'exists' : 'does not exist'}`,
      );
      return result;
    } catch (error) {
      this.logger.error(
        `Error checking if key exists: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  /**
   * Set a key in Redis with an optional expiration
   * @param key The key to set
   * @param value The value to set
   * @param expireMode The expiration mode (e.g., 'EX' for seconds, 'PX' for milliseconds)
   * @param expireTime The expiration time in the units specified by expireMode
   * @returns 'OK' if successful
   */
  async set(
    key: string,
    value: string,
    expireMode?: string,
    expireTime?: number,
  ): Promise<string> {
    try {
      this.logger.debug(`Setting key: ${key}`);
      const redis = await this.getRedisClient();

      if (expireMode && expireTime) {
        if (expireMode === 'EX') {
          // setex returns 'OK' | null, cast to string
          const result = (await redis.setex(key, expireTime, value)) as string;
          return result || 'OK';
        } else if (expireMode === 'PX') {
          // psetex returns 'OK' | null, cast to string
          const result = (await redis.psetex(key, expireTime, value)) as string;
          return result || 'OK';
        } else {
          // Fallback: set without expiration
          const result = await redis.set(key, value);
          return result;
        }
      } else {
        const result = await redis.set(key, value);
        return result;
      }
    } catch (error) {
      this.logger.error(`Error setting key: ${error.message}`, error.stack);
      throw error;
    } finally {
      this.logger.debug(`Key ${key} set successfully`);
    }
  }

  /**
   * Delete a key from Redis
   * @param key The key to delete
   * @returns The number of keys that were removed
   */
  async del(key: string): Promise<number> {
    try {
      this.logger.debug(`Deleting key: ${key}`);
      const redis = await this.getRedisClient();
      const result = await redis.del(key);
      this.logger.debug(`Key ${key} deleted successfully`);
      return result;
    } catch (error) {
      this.logger.error(`Error deleting key: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Get retry count for a payment event
   * @param orderId The order ID
   */
  async getRetryCount(orderId: string): Promise<number> {
    try {
      const retryKey = `payment:retry:${orderId}`;
      const redis = await this.getRedisClient();
      const count = await redis.get(retryKey);
      return count ? parseInt(count) : 0;
    } catch (error) {
      this.logger.error(
        `Error getting retry count: ${error.message}`,
        error.stack,
      );
      return 0;
    }
  }

  /**
   * Increment retry count for a payment event
   * @param orderId The order ID
   */
  async incrementRetryCount(orderId: string): Promise<number> {
    try {
      const retryKey = `payment:retry:${orderId}`;
      const redis = await this.getRedisClient();
      const newCount = await redis.incr(retryKey);

      // Set TTL of 1 hour if this is the first increment
      if (newCount === 1) {
        await redis.expire(retryKey, 3600);
      }

      this.logger.debug(`Incremented retry count for ${orderId}: ${newCount}`);
      return newCount;
    } catch (error) {
      this.logger.error(
        `Error incrementing retry count: ${error.message}`,
        error.stack,
      );
      return 1;
    }
  }

  /**
   * Get a key value from Redis
   */
  async get(key: string): Promise<string | null> {
    try {
      this.logger.debug(`Getting key: ${key}`);
      const redis = await this.getRedisClient();
      return await redis.get(key);
    } catch (error) {
      this.logger.error(`Error getting key: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Set a key with EX TTL using setex
   */
  async setex(
    key: string,
    ttlSeconds: number,
    value: string | number,
  ): Promise<string> {
    try {
      this.logger.debug(`Setting key with TTL: ${key}, ttl=${ttlSeconds}`);
      const redis = await this.getRedisClient();
      const result = (await redis.setex(key, ttlSeconds, value)) as string;
      return result || 'OK';
    } catch (error) {
      this.logger.error(`Error setex key: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Get TTL (Time To Live) for a Redis key
   * @param key The Redis key
   * @returns TTL in seconds, 0 if key has no expiry or doesn't exist
   */
  async getTTL(key: string): Promise<number> {
    try {
      this.logger.debug(`Getting TTL for key: ${key}`);
      const redis = await this.getRedisClient();
      const ttl = await redis.ttl(key);
      return ttl > 0 ? ttl : 0;
    } catch (error) {
      this.logger.error(
        `Error getting TTL for key: ${error.message}`,
        error.stack,
      );
      return 0;
    }
  }

  /**
   * Increment counter for rate limiting with TTL using pipeline
   * @param key The Redis key
   * @param ttlSeconds TTL in seconds
   * @returns New count value
   */
  async incrementRateLimitCounter(
    key: string,
    ttlSeconds: number,
  ): Promise<number> {
    try {
      this.logger.debug(
        `Incrementing rate limit counter: ${key}, ttl=${ttlSeconds}`,
      );
      const redis = await this.getRedisClient();

      // Use Redis pipeline for atomic operations
      const pipeline = redis.pipeline();
      pipeline.incr(key);
      pipeline.expire(key, ttlSeconds);

      const results = await pipeline.exec();

      if (!results || !results[0]) {
        throw new Error('Failed to increment counter');
      }

      const [incrError, incrResult] = results[0];
      if (incrError) {
        throw incrError;
      }

      const newCount = incrResult as number;
      this.logger.debug(
        `Rate limit counter incremented for ${key}: ${newCount}`,
      );
      return newCount;
    } catch (error) {
      this.logger.error(
        `Error incrementing rate limit counter: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async incr(key: string): Promise<number> {
    try {
      const redis = await this.getRedisClient();
      return await redis.incr(key);
    } catch (error) {
      this.logger.error(
        `Error incrementing key: ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  async incrWithExpire(key: string, ttlSeconds: number): Promise<number> {
    const redis = await this.getRedisClient();
    const count = await redis.incr(key);

    if (count === 1) {
      // nghĩa là key mới tạo, set TTL luôn
      await redis.expire(key, ttlSeconds);
    }

    return count;
  }
}
