import { Module } from '@nestjs/common';
import { AuditService } from './audit.service';
import { AuditSubscriber } from './audit.subscriber';

/**
 * Module for providing audit functionality
 *
 * This module provides the AuditService and AuditSubscriber
 * for automatic population of audit fields in entities.
 */
@Module({
  providers: [AuditService, AuditSubscriber],
  exports: [AuditService],
})
export class AuditModule {}
