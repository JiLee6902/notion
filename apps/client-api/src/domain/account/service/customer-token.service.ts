import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { QueryRunner } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { AppLoggerService } from '@watch/logger';
import {
  ErrorHandlerService,
  TokenError,
  InternalServerErrorException,
} from '@watch/error';
import { Customer, CustomerRefreshToken } from '@watch/database';
import { CustomerTokenRepository } from '../repository';

@Injectable()
export class CustomerTokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly customerTokenRepository: CustomerTokenRepository,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(CustomerTokenService.name);
    this.errorHandlerService.setContext(CustomerTokenService.name);
    this.logger.log('Customer Token Service initialized');
  }

  /**
   * Generate an access token for a customer
   * @param customer The customer to generate a token for
   * @returns The generated access token
   */
  async generateAccessToken(customer: Customer): Promise<string> {
    try {
      this.logger.log('Generating access token for customer', {
        customerId: customer.id,
      });

      // Create JWT payload with customer ID and JTI (JWT ID)
      const payload = {
        customerId: customer.id,
        jti: uuidv4(),
      };

      // Sign the token with JWT_SECRET and expiration time
      const token = this.jwtService.sign(payload, {
        secret: process.env.JWT_SECRET,
        expiresIn: process.env.JWT_ACCESS_EXPIRATION_MILLISECONDS,
      });

      this.logger.log('Access token generated successfully', {
        customerId: customer.id,
      });
      return token;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TokenError.ERROR_WHILE_GENERATE_ACCESS_TOKEN,
        error,
        { customerId: customer.id },
      );
    }
  }

  /**
   * Generate a refresh token for a customer
   * @param customer The customer to generate a token for
   * @param queryRunner Optional query runner for transaction support
   * @returns The generated refresh token
   */
  async generateRefreshToken(
    customer: Customer,
    queryRunner?: QueryRunner,
  ): Promise<string> {
    try {
      this.logger.log('Generating refresh token for customer', {
        customerId: customer.id,
      });

      // Generate a unique JWT ID
      const jti = uuidv4();

      // Create JWT payload
      const payload = {
        customerId: customer.id,
        jti: jti,
      };

      // Sign the token with JWT_REFRESH_SECRET and expiration time
      let token: string;
      try {
        token = this.jwtService.sign(payload, {
          secret: process.env.JWT_REFRESH_SECRET,
          expiresIn: process.env.JWT_REFRESH_EXPIRATION_MILLISECONDS,
        });
        this.logger.debug('JWT refresh token signed', {
          customerId: customer.id,
        });
      } catch (jwtError) {
        this.logger.error('JWT signing error', {
          error: jwtError.message,
          stack: jwtError.stack,
        });
        throw new InternalServerErrorException(TokenError.CAN_NOT_GENERATE);
      }

      // Calculate expiration date
      const expiresIn = parseInt(
        process.env.JWT_REFRESH_EXPIRATION_MILLISECONDS || '604800000', // Default to 7 days
        10,
      );
      const expiresAt = new Date();
      expiresAt.setTime(expiresAt.getTime() + expiresIn);

      // Save the refresh token in the database
      await this.customerTokenRepository.saveRefreshToken(
        {
          jti: jti,
          customer: customer,
          expiresAt,
        },
        queryRunner,
      );

      this.logger.log('Refresh token generated and saved successfully', {
        customerId: customer.id,
      });
      return token;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TokenError.ERROR_WHILE_GENERATE_REFRESH_TOKEN,
        error,
        { customerId: customer.id },
      );
    }
  }

  /**
   * Revoke a refresh token by its JTI
   * @param jti The JWT ID of the token to revoke
   * @param queryRunner Optional query runner for transaction support
   */
  async revokeRefreshToken(
    jti: string,
    queryRunner?: QueryRunner,
  ): Promise<void> {
    try {
      this.logger.log('Revoking refresh token', { jti });
      await this.customerTokenRepository.revokeRefreshToken(jti, queryRunner);
      this.logger.log('Refresh token revoked successfully', { jti });
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TokenError.ERROR_WHILE_REVOKE_TOKEN,
        error,
        { jti },
      );
    }
  }

  /**
   * Revoke all refresh tokens for a customer
   * @param customerId The ID of the customer
   * @param queryRunner Optional query runner for transaction support
   */
  async revokeAllCustomerRefreshTokens(
    customerId: string,
    queryRunner?: QueryRunner,
  ): Promise<void> {
    try {
      this.logger.log('Revoking all refresh tokens for customer', {
        customerId,
      });
      await this.customerTokenRepository.revokeAllCustomerRefreshTokens(
        customerId,
        queryRunner,
      );
      this.logger.log('All refresh tokens revoked successfully', {
        customerId,
      });
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TokenError.ERROR_WHILE_REVOKE_TOKEN,
        error,
        { customerId },
      );
    }
  }

  /**
   * Find a refresh token by its JTI
   * @param jti The JWT ID to search for
   * @param queryRunner Optional query runner for transaction support
   * @returns The refresh token or null if not found
   */
  async findRefreshTokenByJti(
    jti: string,
    queryRunner?: QueryRunner,
  ): Promise<CustomerRefreshToken | null> {
    try {
      this.logger.debug('Finding refresh token by JTI', { jti });
      const refreshToken =
        await this.customerTokenRepository.findRefreshTokenByJti(
          jti,
          queryRunner,
        );

      if (refreshToken) {
        this.logger.debug('Refresh token found', {
          jti,
          customerId: refreshToken.customer.id,
        });
      } else {
        this.logger.debug('Refresh token not found', { jti });
      }

      return refreshToken;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TokenError.ERROR_WHILE_FIND_TOKEN,
        error,
        { jti },
      );
    }
  }
}
