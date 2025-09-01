import { HttpException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QueryRunner } from 'typeorm/query-runner/QueryRunner';
import {
  ErrorHandlerService,
  InternalServerErrorException,
  TokenError,
} from '@watch/error';
import { AdminRefreshToken } from '@watch/database';
import { AppLoggerService } from '@watch/logger';

@Injectable()
export class TokenRepository {
  constructor (
    @InjectRepository(AdminRefreshToken)
    private readonly refreshTokenRepository: Repository<AdminRefreshToken>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(TokenRepository.name);
    this.logger.setContext(TokenRepository.name);
    this.logger.log('Token Repository initialized');
  }

  async saveRefreshToken (
    refreshToken: Partial<AdminRefreshToken>,
    queryRunner: QueryRunner | null = null,
  ): Promise<AdminRefreshToken> {
    try {
      this.logger.log(`Saving refresh token for admin`, {
        adminId: refreshToken.admin?.id,
      });

      let savedToken: AdminRefreshToken | PromiseLike<AdminRefreshToken>;
      if (queryRunner) {
        savedToken = await queryRunner.manager.save(
          AdminRefreshToken,
          refreshToken,
        );
      } else {
        savedToken = await this.refreshTokenRepository.save(refreshToken);
      }

      if (savedToken) {
        this.logger.debug(
          `Refresh token saved with ID: ${savedToken.id} for admin: ${savedToken.admin.id}`,
        );
      } else {
        this.logger.warn(
          `No refresh token saved for admin: ${refreshToken.admin?.id}`,
        );
      }
      return savedToken;
    } catch (error) {
      this.errorHandlerService.handleError(TokenError.ERROR_WHILE_GENERATE_REFRESH_TOKEN, error, { adminId: refreshToken.admin?.id });
    }
  }

  async findRefreshToken (jti: string): Promise<AdminRefreshToken | null> {
    try {
      this.logger.debug(`Finding refresh token with jti: ${jti}`);
      const refreshToken = await this.refreshTokenRepository.findOne({
        where: { jti: jti },
        relations: ['admin'],
      });

      if (refreshToken) {
        this.logger.debug(
          `Refresh token found with ID: ${refreshToken.id} for admin: ${refreshToken.admin.id}`,
        );
      } else {
        this.logger.debug(
          `No valid refresh token found for token with jti: ${jti}`,
        );
      }

      return refreshToken;
    } catch (error) {
      this.errorHandlerService.handleError(TokenError.ERROR_WHILE_FIND_TOKEN, error, { jti });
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
        result = await queryRunner.manager.delete(AdminRefreshToken, {
          jti,
        });
      } else {
        result = await this.refreshTokenRepository.delete({ jti });
      }

      this.logger.log(
        `Refresh token revocation affected ${result.affected} records`,
      );
    } catch (error) {
      this.errorHandlerService.handleError(TokenError.ERROR_WHILE_REVOKE_TOKEN, error, { jti });
    }
  }

  async revokeAllAdminRefreshTokens (
    adminId: string,
    queryRunner: QueryRunner | null = null,
  ): Promise<void> {
    try {
      this.logger.log(`Revoking all refresh tokens for admin`, {
        adminId,
      });

      let result;
      if (queryRunner) {
        result = await queryRunner.manager.delete(AdminRefreshToken, {
          admin: { id: adminId },
        });
      } else {
        result = await this.refreshTokenRepository.delete({
          admin: { id: adminId },
        });
      }

      this.logger.log(
        `Revoked ${result.affected} refresh tokens for admin: ${adminId}`,
      );
    } catch (error) {
      this.errorHandlerService.handleError(TokenError.ERROR_WHILE_REVOKE_TOKEN, error, { adminId });
    }
  }

  async findRefreshTokenByJti (jti: string, queryRunner: QueryRunner | null) {
    try {
      this.logger.debug(`Finding refresh token by jti: ${jti}`);
      if (queryRunner) {
        return await queryRunner.manager.findOne(AdminRefreshToken,
          { where: { jti: jti }, relations: ['admin'] });
      } else {
        return await this.refreshTokenRepository.findOne(
          { where: { jti: jti }, relations: ['admin'] });
      }
    } catch (error) {
      this.errorHandlerService.handleError(TokenError.ERROR_WHILE_FIND_TOKEN, error, { jti });
    }
  }

}
