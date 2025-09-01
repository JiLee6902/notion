import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppLoggerService } from '@watch/logger';

/**
 * Data structure for normalized payment callback payload
 */
export interface PaymentCallbackPayload {
  impUid: string;
  merchantUid: string;
  status: string;
  clientIp?: string;
  cancellationId?: string;
  rawPayload: string;
  paymentInfo?: any;
}

/**
 * Interface for payment status mapping
 */
export interface IPaymentStatusMapper {
  /**
   * Map raw status to standardized status
   * @param rawStatus The raw status from the webhook
   * @returns Standardized status
   */
  mapStatus(rawStatus: string): string;
}

/**
 * Service for mapping payment statuses from different formats to standardized values
 */
@Injectable()
export class PaymentStatusMappingService implements IPaymentStatusMapper {
  // Default status mappings
  private readonly defaultStatusMap = {
    ready: 'VIRTUAL_ACCOUNT_ISSUED',
    paid: 'PAID',
    cancelled: 'CANCELLED',
    failed: 'FAILED',
  };

  // Status mappings from configuration
  private readonly statusMap: Record<string, string>;

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(PaymentStatusMappingService.name);

    // Initialize status mappings from configuration or use defaults
    const configStatusMap = this.configService.get<Record<string, string>>(
      'PAYMENT_STATUS_MAPPINGS',
      {},
    );
    this.statusMap = { ...this.defaultStatusMap, ...configStatusMap };

    this.logger.log('PaymentStatusMappingService initialized successfully');
  }

  /**
   * Map raw status to standardized status
   * @param rawStatus The raw status from the webhook
   * @returns Standardized status
   */
  mapStatus(rawStatus: string): string {
    if (!rawStatus) return 'UNKNOWN';

    const key = rawStatus.toLowerCase();
    const mappedStatus = this.statusMap[key];

    if (!mappedStatus) {
      this.logger.warn(`Unknown payment status: ${rawStatus}`);
      return 'UNKNOWN';
    }

    return mappedStatus;
  }

  /**
   * Get all available status mappings
   * @returns Record of status mappings
   */
  getStatusMappings(): Record<string, string> {
    return { ...this.statusMap };
  }
}

/**
 * Service for processing webhook payloads from PortOne
 */
@Injectable()
export class WebhookProcessorService {
  constructor(
    private readonly logger: AppLoggerService,
    private readonly statusMapper: PaymentStatusMappingService,
  ) {
    this.logger.setContext(WebhookProcessorService.name);
  }

  /**
   * Parse and normalize webhook payload
   * @param rawPayload Raw webhook payload (string or object)
   * @returns Normalized payload
   */
  normalizePayload(rawPayload: any): PaymentCallbackPayload {
    // Parse string payload if needed
    let webhookData;
    if (typeof rawPayload === 'string') {
      try {
        webhookData = JSON.parse(rawPayload);
      } catch (error) {
        this.logger.error('Failed to parse webhook payload', {
          webhook: rawPayload,
        });
        throw new BadRequestException('Invalid webhook payload format');
      }
    } else {
      webhookData = rawPayload;
    }

    // All webhooks are processed as v1
    return this.normalizeV1Webhook(webhookData);
  }

  /**
   * Normalize V1 webhook format
   * @param webhookData The webhook data
   * @returns Normalized payload
   */
  private normalizeV1Webhook(webhookData: any): PaymentCallbackPayload {
    const status = this.statusMapper.mapStatus(webhookData.status || 'unknown');

    return {
      impUid: webhookData.imp_uid || webhookData.impUid || 'unknown',
      merchantUid:
        webhookData.merchant_uid || webhookData.merchantUid || 'unknown',
      status,
      clientIp: webhookData.client_ip || webhookData.clientIp,
      cancellationId:
        webhookData.cancel_id ||
        webhookData.cancellation_id ||
        webhookData.cancellationId,
      rawPayload: JSON.stringify(webhookData),
    };
  }
}
