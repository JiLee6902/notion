import { HttpException, Injectable, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { TokenRepository } from '../repository';
import * as process from 'node:process';
import { QueryRunner } from 'typeorm/query-runner/QueryRunner';
import { Customer } from '@watch/database';
import { InternalServerErrorException, TokenError } from '@watch/error';
import { v4 as uuidv4 } from 'uuid';
import { AppLoggerService } from '@watch/logger';

@Injectable()
export class TokenService {
  constructor(
    readonly jwtService: JwtService,
    private readonly tokenRepository: TokenRepository,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(TokenService.name);
    this.logger.log('Token Service initialized');
  }

  async generateAccessToken(customer: Customer): Promise<string> {
    try {
      this.logger.log(`Generating access token for customer: ${customer.id}`);
      const payload = {
        sub: customer.id,
        email: customer.email,
        username: customer.username,
        roles: customer.role,
      };
      const token = this.jwtService.sign(payload, {
        secret: process.env.JWT_SECRET,
        expiresIn: process.env.JWT_ACCESS_EXPIRATION_MILLISECONDS,
      });
      this.logger.log(
        `Access token generated successfully for customer: ${customer.id}`,
      );
      return token;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(
          error.getResponse(),
          { customerId: customer.id },
          error.stack,
        );
        throw error;
      } else {
        this.logger.error(
          TokenError.ERROR_WHILE_GENERATE_ACCESS_TOKEN,
          { customerId: customer.id },
          error.stack,
        );
        throw new InternalServerErrorException(
          TokenError.ERROR_WHILE_GENERATE_ACCESS_TOKEN,
        );
      }
    }
  }

  async generateRefreshToken(
    customer: Customer,
    queryRunner: QueryRunner | null = null,
  ): Promise<string> {
    try {
      this.logger.log(`Generating refresh token for customer: ${customer.id}`);

      // Create a refresh token
      let token: string;
      const jti = uuidv4();
      try {
        token = this.jwtService.sign(
          {
            customerId: customer.id,
            jti: jti,
          },
          {
            secret: process.env.JWT_REFRESH_SECRET,
            expiresIn: process.env.JWT_REFRESH_EXPIRATION_MILLISECONDS,
          },
        );
        this.logger.log(
          `JWT refresh token signed for customer: ${customer.id}`,
        );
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
        `Saving refresh token to database for customer: ${customer.id}`,
      );
      await this.tokenRepository.saveRefreshToken(
        {
          jti: jti,
          customer: customer,
          expiresAt,
        },
        queryRunner,
      );
      this.logger.debug(
        `Refresh token saved successfully for customer: ${customer.id}`,
      );

      return token;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(
          error.getResponse(),
          { customerId: customer.id },
          error.stack,
        );
        throw error;
      } else {
        this.logger.error(
          TokenError.ERROR_WHILE_GENERATE_REFRESH_TOKEN,
          { customerId: customer.id },
          error.stack,
        );
        throw new InternalServerErrorException(
          TokenError.ERROR_WHILE_GENERATE_REFRESH_TOKEN,
        );
      }
    }
  }

  // async findRefreshToken(token: string) {
  //   try {
  //     this.logger.debug(`Finding refresh token: ${token.substring(0, 10)}...`);
  //     const refreshToken = await this.tokenRepository.findRefreshToken(token);
  //     if (refreshToken) {
  //       this.logger.debug(
  //         `Refresh token found for customer: ${refreshToken.customerId}`,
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
      if (error instanceof HttpException) {
        this.logger.error(
          error.getResponse(),
          { token: token.substring(0, 10) + '...' },
          error.stack,
        );
        throw error;
      } else {
        this.logger.error(
          TokenError.ERROR_WHILE_REVOKE_TOKEN,
          { token: token.substring(0, 10) + '...' },
          error.stack,
        );
        throw new InternalServerErrorException(
          TokenError.ERROR_WHILE_REVOKE_TOKEN,
        );
      }
    }
  }

  async revokeAllCustomerRefreshTokens(
    customerId: string,
    queryRunner: QueryRunner | null,
  ) {
    try {
      this.logger.debug(
        `Revoking all refresh tokens for customer: ${customerId}`,
      );
      await this.tokenRepository.revokeAllCustomerRefreshTokens(
        customerId,
        queryRunner,
      );
      this.logger.debug(
        `All refresh tokens revoked successfully for customer: ${customerId}`,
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
}
