import { HttpException, Injectable, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthRepository } from '../repository';
import {
  InternalServerErrorException,
  TokenError,
  UnauthorizedException,
} from '@watch/error';
import { RedisService } from '@watch/redis';

export interface JwtPayload {
  sub: string;
  email: string;
  role?: string;
  iat?: number;
  exp?: number;
  jti?: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(private readonly redisService: RedisService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: process.env.JWT_SECRET || '',
    });
    this.logger.log('JWT Strategy initialized');
  }

  async validate(payload: JwtPayload) {
    try {
      this.logger.debug(`Validating JWT payload for admin ID: ${payload.sub}`);

      // Check if the token is blacklisted
      if (payload.jti) {
        const isBlacklisted = await this.redisService.isAdminTokenBlacklisted(
          payload.sub,
          payload.jti,
        );
        if (isBlacklisted) {
          this.logger.debug(`Token is blacklisted for admin: ${payload.sub}`);
          throw new UnauthorizedException(TokenError.INVALID_ACCESS_TOKEN);
        }
      }

      // Check if a token was issued before the password change
      if (payload.iat) {
        const issuedBeforePasswordChange =
          await this.redisService.isIssuedBeforeLastValidTime(
            payload.sub,
            payload.iat,
          );
        if (issuedBeforePasswordChange) {
          this.logger.debug(
            `Token was issued before password change for admin: ${payload.sub}`,
          );
          throw new UnauthorizedException(TokenError.INVALID_ACCESS_TOKEN);
        }
      }

      this.logger.debug(`JWT validated successfully for admin: ${payload.sub}`);
      return {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        // Don't log stack trace for expected auth errors
        throw error;
      } else if (error instanceof HttpException) {
        this.logger.error(
          error.getResponse(),
          { adminId: payload.sub },
          error.stack,
        );
        throw error;
      } else {
        this.logger.error(
          TokenError.ERROR_WHILE_VALIDATE_TOKEN,
          { adminId: payload.sub },
          error.stack,
        );
        throw new InternalServerErrorException(
          TokenError.ERROR_WHILE_VALIDATE_TOKEN,
        );
      }
    }
  }
}
