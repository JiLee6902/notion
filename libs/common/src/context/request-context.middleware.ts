import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'crypto';
import { requestContext } from './request-context';

/**
 * Interface for the user object attached to the request by Passport.js
 */
interface RequestUser {
  id: string;
  email?: string;
  role?: string;
}

@Injectable()
export class RequestContextMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    // Create the context without trying to access req.user.id
    // The JwtAuthGuard will set the userId in the context when it runs
    const context = {
      requestId: req.headers['x-request-id']?.toString() || randomUUID(),
      request: req,
      // Don't try to access req.user.id here as it might be undefined
    };

    requestContext.run(context, () => next());
  }
}
