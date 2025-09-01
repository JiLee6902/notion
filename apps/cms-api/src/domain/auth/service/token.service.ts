import { HttpException, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TokenRepository } from '../repository';
import * as process from 'node:process';
import { QueryRunner } from 'typeorm/query-runner/QueryRunner';
import { Admin } from '@watch/database';
import {
  ErrorHandlerService,
  InternalServerErrorException,
  TokenError,
} from '@watch/error';
import { v4 as uuidv4 } from 'uuid';
import { AppLoggerService } from '@watch/logger';

@Injectable()
export class TokenService {
  constructor(
    readonly jwtService: JwtService,
    private readonly tokenRepository: TokenRepository,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(TokenService.name);
    this.logger.log('Token Service initialized');
  }

  async generateAccessToken(admin: Admin): Promise<string> {
    try {
      this.logger.log(`Generating access token for admin: ${admin.id}`);
      const payload = {
        sub: admin.id,
        email: admin.email,
        role: admin.role,
      };
      const token = this.jwtService.sign(payload, {
        secret: process.env.JWT_SECRET,
        expiresIn: process.env.JWT_ACCESS_EXPIRATION_MILLISECONDS,
      });
      this.logger.log(
        `Access token generated successfully for admin: ${admin.id}`,
      );
      return token;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TokenError.ERROR_WHILE_GENERATE_ACCESS_TOKEN,
        error,
        { adminId: admin.id },
      );
    }
  }

  async generateRefreshToken(
    admin: Admin,
    queryRunner: QueryRunner | null = null,
  ): Promise<string> {
    try {
      this.logger.log(`Generating refresh token for admin: ${admin.id}`);

      // Create a refresh token
      let token: string;
      const jti = uuidv4();
      try {
        token = this.jwtService.sign(
          {
            adminId: admin.id,
            jti: jti,
          },
          {
            secret: process.env.JWT_REFRESH_SECRET,
            expiresIn: process.env.JWT_REFRESH_EXPIRATION_MILLISECONDS,
          },
        );
        this.logger.log(`JWT refresh token signed for admin: ${admin.id}`);
      } catch (jwtError) {
        this.logger.error(
          `JWT signing error: ${jwtError.message}`,
          jwtError.stack,
        );
        throw new InternalServerErrorException(TokenError.CAN_NOT_GENERATE);
      }

      // Calculate expiration date
      const expiresIn = parseInt(
        process.env.JWT_REFRESH_EXPIRATION_MILLISECONDS || '604800000',
        10,
      ); // Default to 7 days
      const expiresAt = new Date();
      expiresAt.setTime(expiresAt.getTime() + expiresIn);
      this.logger.debug(
        `Refresh token expiration set to: ${expiresAt.toISOString()}`,
      );

      // Save the refresh token in the database
      this.logger.debug(
        `Saving refresh token to database for admin: ${admin.id}`,
      );
      await this.tokenRepository.saveRefreshToken(
        {
          jti: jti,
          admin: admin,
          expiresAt,
        },
        queryRunner,
      );
      this.logger.debug(
        `Refresh token saved successfully for admin: ${admin.id}`,
      );

      return token;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TokenError.ERROR_WHILE_GENERATE_REFRESH_TOKEN,
        error,
        { adminId: admin.id },
      );
    }
  }

  // async findRefreshToken(token: string) {
  //   try {
  //     this.logger.debug(`Finding refresh token: ${token.substring(0, 10)}...`);
  //     const refreshToken = await this.tokenRepository.findRefreshToken(token);
  //     if (refreshToken) {
  //       this.logger.debug(
  //         `Refresh token found for admin: ${refreshToken.adminId}`,
  //       );
  //     } else {
  //       this.logger.debug(`Refresh token not found`);
  //     }
  //     return refreshToken;
  //   } catch (error) {
  //     this.logger.error(
  //       `Error finding refresh token: ${error.message}`,
  //       error.stack,
  //     );
  //     if (error instanceof HttpException) {
  //       throw error;
  //     } else {
  //       throw new InternalServerErrorException(
  //         TokenError.ERROR_WHILE_FIND_TOKEN,
  //       );
  //     }
  //   }
  // }

  async revokeRefreshToken(token: string, queryRunner = null) {
    try {
      this.logger.debug(`Revoking refresh token: ${token.substring(0, 10)}...`);
      await this.tokenRepository.revokeRefreshToken(token, queryRunner);
      this.logger.debug(`Refresh token revoked successfully`);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TokenError.ERROR_WHILE_REVOKE_TOKEN,
        error,
        { token: token.substring(0, 10) + '...' },
      );
    }
  }

  async revokeAllAdminRefreshTokens(
    adminId: string,
    queryRunner: QueryRunner | null,
  ) {
    try {
      this.logger.debug(`Revoking all refresh tokens for admin: ${adminId}`);
      await this.tokenRepository.revokeAllAdminRefreshTokens(
        adminId,
        queryRunner,
      );
      this.logger.debug(
        `All refresh tokens revoked successfully for admin: ${adminId}`,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        TokenError.ERROR_WHILE_REVOKE_TOKEN,
        error,
        { adminId },
      );
    }
  }

  async findRefreshTokenByJti(jti: string, queryRunner: QueryRunner | null) {
    try {
      this.logger.debug(`Finding refresh token by jti`, { jti });
      const refreshToken = await this.tokenRepository.findRefreshTokenByJti(
        jti,
        queryRunner,
      );
      if (refreshToken) {
        this.logger.debug(`Refresh token found for customer`, { jti });
      } else {
        this.logger.debug(`Refresh token not found`);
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
