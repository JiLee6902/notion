import { Inject, Injectable, Scope } from '@nestjs/common';
import { REQUEST } from '@nestjs/core';
import { Request } from 'express';
import { getRequestContext } from '@watch/common/context/request-context';

/**
 * Interface for the user object attached to the request by Passport.js
 */
interface RequestUser {
  id: string;
  email: string;
  role?: string;
}

/**
 * Service for providing audit information for entities
 *
 * This service is responsible for providing the current user ID
 * for automatic population of the createdBy and updatedBy fields.
 *
 * It is scoped to the request to ensure that the user ID is
 * available for each request.
 */
@Injectable({ scope: Scope.REQUEST })
export class AuditService {
  constructor(@Inject(REQUEST) private readonly request: Request) {}

  /**
   * Get the current user ID from the request
   *
   * @returns The ID of the current user, or null if not available
   */
  getCurrentUserId(): string | null {
    // The user object is attached to the request by the JwtStrategy
    // Type assertion is needed because Express.Request doesn't include user property by default
    const user = this.request.user as RequestUser | undefined;

    if (user && 'id' in user) {
      return user.id;
    }

    // Try to get the user ID from the request context
    const context = getRequestContext();

    if (context.userId) {
      return context.userId;
    }

    // If the request context has a request object, try to get the user ID from it
    if (context.request && context.request.user && 'id' in context.request.user) {
      return context.request.user.id;
    }

    // If no user is found, return null
    return null;
  }
}
