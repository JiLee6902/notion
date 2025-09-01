import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { QueryRunner } from 'typeorm/query-runner/QueryRunner';
import { InternalServerErrorException, TokenError } from '@watch/error';
import { CustomerRefreshToken } from '@watch/database';
import { AppLoggerService } from '@watch/logger';

@Injectable()
export class TokenRepository {
  constructor (
    @InjectRepository(CustomerRefreshToken)
    private readonly refreshTokenRepository: Repository<CustomerRefreshToken>,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(TokenRepository.name);
    this.logger.log('Token Repository initialized');
  }

  async saveRefreshToken (
    refreshToken: Partial<CustomerRefreshToken>,
    queryRunner: QueryRunner | null = null,
  ): Promise<CustomerRefreshToken> {
    try {
      this.logger.log(`Saving refresh token for customer`, {
        customerId: refreshToken.customer?.id,
      });

      let savedToken: CustomerRefreshToken | PromiseLike<CustomerRefreshToken>;
      if (queryRunner) {
        savedToken = await queryRunner.manager.save(
          CustomerRefreshToken,
          refreshToken,
        );
      } else {
        savedToken = await this.refreshTokenRepository.save(refreshToken);
      }

      if (savedToken) {
        this.logger.debug(
          `Refresh token saved with ID: ${savedToken.id} for customer: ${savedToken.customer.id}`,
        );
      } else {
        this.logger.warn(
          `No refresh token saved for customer: ${refreshToken.customer?.id}`,
        );
      }
      return savedToken;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(
          error.getResponse(),
          { customerId: refreshToken.customer?.id },
          error.stack,
        );
        throw error;
      } else {
        this.logger.error(
          TokenError.ERROR_WHILE_GENERATE_REFRESH_TOKEN,
          { customerId: refreshToken.customer?.id },
          error.stack,
        );
        throw new InternalServerErrorException(
          TokenError.ERROR_WHILE_GENERATE_REFRESH_TOKEN,
        );
      }
    }
  }

  async findRefreshToken (jti: string): Promise<CustomerRefreshToken | null> {
    try {
      this.logger.debug(`Finding refresh token with jti: ${jti}`);
      const refreshToken = await this.refreshTokenRepository.findOne({
        where: { jti: jti },
        relations: ['customer'],
      });

      if (refreshToken) {
        this.logger.debug(
          `Refresh token found with ID: ${refreshToken.id} for customer: ${refreshToken.customer.id}`,
        );
      } else {
        this.logger.debug(
          `No valid refresh token found for token with jti: ${jti}`,
        );
      }

      return refreshToken;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(error.getResponse(), { jti }, error.stack);
        throw error;
      } else {
        this.logger.error(
          TokenError.ERROR_WHILE_FIND_TOKEN,
          { jti },
          error.stack,
        );
        throw new InternalServerErrorException(
          TokenError.ERROR_WHILE_FIND_TOKEN,
        );
      }
    }
  }

  async revokeRefreshToken (
    jti: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<void> {
    try {
      this.logger.log(`Revoking refresh token with jti`, { jti });

      let result;
      if (queryRunner) {
        result = await queryRunner.manager.delete(CustomerRefreshToken, {
          jti,
        });
      } else {
        result = await this.refreshTokenRepository.delete({ jti });
      }

      this.logger.log(
        `Refresh token revocation affected ${result.affected} records`,
      );
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(error.getResponse(), { jti }, error.stack);
        throw error;
      } else {
        this.logger.error(
          TokenError.ERROR_WHILE_REVOKE_TOKEN,
          { jti },
          error.stack,
        );
        throw new InternalServerErrorException(
          TokenError.ERROR_WHILE_REVOKE_TOKEN,
        );
      }
    }
  }

  async revokeAllCustomerRefreshTokens (
    customerId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<void> {
    try {
      this.logger.log(`Revoking all refresh tokens for customer`, {
        customerId,
      });

      let result;
      if (queryRunner) {
        result = await queryRunner.manager.delete(CustomerRefreshToken, {
          customer: { id: customerId },
        });
      } else {
        result = await this.refreshTokenRepository.delete({
          customer: { id: customerId },
        });
      }

      this.logger.log(
        `Revoked ${result.affected} refresh tokens for customer: ${customerId}`,
      );
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(error.getResponse(), { customerId }, error.stack);
        throw error;
      } else {
        this.logger.error(
          TokenError.ERROR_WHILE_REVOKE_TOKEN,
          { customerId },
          error.stack,
        );
        throw new InternalServerErrorException(
          TokenError.ERROR_WHILE_REVOKE_TOKEN,
        );
      }
    }
  }

  async findRefreshTokenByJti (jti: string, queryRunner: QueryRunner | null) {
    try {
      this.logger.debug(`Finding refresh token by jti: ${jti}`);
      if (queryRunner) {
        return await queryRunner.manager.findOne(CustomerRefreshToken,
          { where: { jti: jti }, relations: ['customer'] });
      } else {
        return await this.refreshTokenRepository.findOne(
          { where: { jti: jti }, relations: ['customer'] });
      }
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(error.getResponse(), { jti }, error.stack);
        throw error;
      } else {
        this.logger.error(TokenError.ERROR_WHILE_FIND_TOKEN, { jti },
          error.stack);
        throw new InternalServerErrorException(
          TokenError.ERROR_WHILE_FIND_TOKEN);
      }
    }
  }
}
