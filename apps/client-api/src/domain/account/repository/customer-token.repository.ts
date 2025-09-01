import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, QueryRunner } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import { CustomerRefreshToken } from '@watch/database';
import { ErrorHandlerService, TokenError } from '@watch/error';

@Injectable()
export class CustomerTokenRepository {
  constructor(
    @InjectRepository(CustomerRefreshToken)
    private readonly customerRefreshTokenRepository: Repository<CustomerRefreshToken>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(CustomerTokenRepository.name);
    this.errorHandlerService.setContext(CustomerTokenRepository.name);
    this.logger.log('Customer Token Repository initialized');
  }

  /**
   * Save a refresh token to the database
   * @param refreshToken The refresh token data to save
   * @param queryRunner Optional query runner for transaction support
   * @returns The saved refresh token
   */
  async saveRefreshToken(
    refreshToken: Partial<CustomerRefreshToken>,
    queryRunner?: QueryRunner,
  ): Promise<CustomerRefreshToken> {
    try {
      this.logger.log('Saving refresh token for customer', {
        customerId: refreshToken.customer?.id,
      });

      let savedToken: CustomerRefreshToken;
      if (queryRunner) {
        savedToken = await queryRunner.manager.save(
          CustomerRefreshToken,
          refreshToken,
        );
      } else {
        savedToken =
          await this.customerRefreshTokenRepository.save(refreshToken);
      }

      this.logger.debug(
        `Refresh token saved with ID: ${savedToken.id} for customer: ${savedToken.customer.id}`,
      );
      return savedToken;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TokenError.ERROR_WHILE_GENERATE_REFRESH_TOKEN,
        error,
        { customerId: refreshToken.customer?.id },
      );
    }
  }

  /**
   * Find a refresh token by its JTI (JWT ID)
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

      if (queryRunner) {
        return await queryRunner.manager.findOne(CustomerRefreshToken, {
          where: { jti },
          relations: ['customer'],
        });
      } else {
        return await this.customerRefreshTokenRepository.findOne({
          where: { jti },
          relations: ['customer'],
        });
      }
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TokenError.ERROR_WHILE_FIND_TOKEN,
        error,
        { jti },
      );
    }
  }

  /**
   * Revoke (delete) a refresh token by its JTI
   * @param jti The JWT ID of the token to revoke
   * @param queryRunner Optional query runner for transaction support
   */
  async revokeRefreshToken(
    jti: string,
    queryRunner?: QueryRunner,
  ): Promise<void> {
    try {
      this.logger.log('Revoking refresh token', { jti });

      let result;
      if (queryRunner) {
        result = await queryRunner.manager.delete(CustomerRefreshToken, {
          jti,
        });
      } else {
        result = await this.customerRefreshTokenRepository.delete({ jti });
      }

      this.logger.log(
        `Refresh token revocation affected ${result.affected} records`,
      );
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

      let result;
      if (queryRunner) {
        result = await queryRunner.manager.delete(CustomerRefreshToken, {
          customer: { id: customerId },
        });
      } else {
        result = await this.customerRefreshTokenRepository.delete({
          customer: { id: customerId },
        });
      }

      this.logger.log(
        `Revoked ${result.affected || 0} refresh tokens for customer: ${customerId}`,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TokenError.ERROR_WHILE_REVOKE_TOKEN,
        error,
        { customerId },
      );
    }
  }
}
