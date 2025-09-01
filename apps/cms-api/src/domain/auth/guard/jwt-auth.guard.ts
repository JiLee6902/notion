import { HttpException, Injectable, Logger } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  InternalServerErrorException,
  TokenError,
  UnauthorizedException,
} from '@watch/error';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import { requestContext } from '@watch/common';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  private readonly logger = new Logger(JwtAuthGuard.name);

  constructor() {
    super();
    this.logger.log('JWT Auth Guard initialized');
  }

  handleRequest(err: any, admin: any, info: any) {
    try {
      this.logger.log('Handling JWT authentication request');

      if (err) {
        throw err;
      }

      if (!admin) {
        if (info instanceof TokenExpiredError) {
          throw new UnauthorizedException(TokenError.EXPIRED_ACCESS_TOKEN);
        } else if (info instanceof JsonWebTokenError) {
          throw new UnauthorizedException(TokenError.INVALID_ACCESS_TOKEN);
        } else {
          throw new UnauthorizedException(TokenError.ACCESS_TOKEN_REQUIRED);
        }
      }

      const store = requestContext.getStore();
      if (store) {
        store.userId = admin.id;
      }

      this.logger.debug(
        `JWT authentication successful for Admin: ${admin.id}`,
      );
      return admin;
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(
          error.getResponse(),
          { adminId: admin?.id },
          error.stack,
        );
        throw error;
      } else {
        this.logger.error(
          TokenError.ERROR_WHILE_CHECKING_TOKEN,
          { adminId: admin?.id },
          error.stack,
        );
        throw new InternalServerErrorException(
          TokenError.ERROR_WHILE_CHECKING_TOKEN,
        );
      }
    }
  }
}
