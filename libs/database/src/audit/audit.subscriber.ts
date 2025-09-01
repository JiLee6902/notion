import { Inject, Injectable, Scope } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import {
  DataSource,
  EntitySubscriberInterface,
  EventSubscriber,
  InsertEvent,
  UpdateEvent,
} from 'typeorm';
import { AuditService } from './audit.service';
import { BaseEntity } from '@watch/database/entities';
import { ModuleRef } from '@nestjs/core';
import { getRequestContext } from '@watch/common/context/request-context';

/**
 * TypeORM subscriber for automatically setting audit fields
 *
 * This subscriber listens for entity insert and update events
 * and automatically sets the createdBy and updatedBy fields
 * based on the current user ID provided by the AuditService.
 */
@Injectable()
@EventSubscriber()
export class AuditSubscriber implements EntitySubscriberInterface<BaseEntity> {
  constructor(
    @InjectDataSource() readonly dataSource: DataSource,
    private readonly moduleRef: ModuleRef,
  ) {
    // With @EventSubscriber decorator, TypeORM should automatically register this subscriber
    // We don't need to manually register it here
    // The @EventSubscriber decorator will handle the registration during DataSource initialization
  }

  /**
   * Get the current user ID from various sources
   *
   * This method tries to get the user ID from:
   * 1. The request context
   * 2. The request object in the context
   * 3. The AuditService (if available in the current context)
   *
   * @returns The ID of the current user, or null if not available
   */
  private getCurrentUserId(): string | null {
    try {
      // First, try to get the user ID from the request context
      const context = getRequestContext();

      if (context.userId) {
        return context.userId;
      }

      // If the request context has a request object, try to get the user ID from it
      if (context.request && context.request.user && 'id' in context.request.user) {
        return context.request.user.id;
      }

      // As a last resort, try to get the AuditService from the current context
      try {
        const auditService = this.moduleRef.get(AuditService, { strict: false });
        if (auditService) {
          return auditService.getCurrentUserId();
        }
      } catch (error) {
        // If AuditService is not available, just continue
        console.debug('AuditService not available in the current context');
      }

      // If no user is found, return null
      return null;
    } catch (error) {
      console.error('Error getting current user ID:', error);
      return null;
    }
  }

  /**
   * Indicates that this subscriber only applies to entities
   * that extend the BaseEntity class
   */
  listenTo() {
    return BaseEntity;
  }

  /**
   * Called before entity insertion
   * Sets both createdBy and updatedBy fields
   */
  beforeInsert(event: InsertEvent<BaseEntity>) {
    try {
      const userId = this.getCurrentUserId();

      if (userId) {
        event.entity.createdBy = userId;
        event.entity.updatedBy = userId;
      }
    } catch (error) {
      // Error handling is done silently to avoid disrupting the main operation
      console.error('Error in beforeInsert:', error);
    }
  }

  /**
   * Called before entity update
   * Sets only the updatedBy field
   */
  beforeUpdate(event: UpdateEvent<BaseEntity>) {
    try {
      const userId = this.getCurrentUserId();

      if (userId && event.entity) {
        event.entity.updatedBy = userId;
      }
    } catch (error) {
      // Error handling is done silently to avoid disrupting the main operation
      console.error('Error in beforeUpdate:', error);
    }
  }
}
