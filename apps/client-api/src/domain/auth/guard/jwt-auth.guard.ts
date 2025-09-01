import { ExecutionContext, Injectable, Logger } from '@nestjs/common';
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

  constructor () {
    super();
    this.logger.log('JWT Auth Guard initialized');
  }

  canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    request._urlPath = request.url;

    return super.canActivate(context) as Promise<boolean>;
  }

  handleRequest (err: any, customer: any, info: any, context: any) {
    const request = context.switchToHttp().getRequest();
    const url = request._urlPath ?? request.url;
    const hasAuthHeader = Boolean(request.headers.authorization);

    // Nếu là route public và KHÔNG có token → cho phép
    if (url.startsWith('/api/public/') && !hasAuthHeader) {
      this.logger.debug(`Allowing public access to ${url} (no token)`);
      return null;
    }

    try {
      if (err) throw err;

      if (!customer) {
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
        store.userId = customer.id;
      }

      return customer;
    } catch (error) {
      this.logger.error(
        error instanceof Error ? error.message : String(error),
        { customerId: customer?.id },
        error.stack,
      );

      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new InternalServerErrorException(
        TokenError.ERROR_WHILE_CHECKING_TOKEN,
      );
    }
  }
}
