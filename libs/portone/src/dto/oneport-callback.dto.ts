import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';
import { PortOneCallback } from '@watch/database';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for PortOne payment callback
 * Based on the PortOneCallback entity
 */
export class PortOneCallbackDto {
  @ApiProperty({
    description: 'PortOne unique ID for the payment',
    example: 'imp_123456789',
  })
  @IsNotEmpty()
  @IsString()
  impUid: string;

  @ApiProperty({
    description: 'Merchant-defined unique ID for the order',
    example: 'order_123456789',
  })
  @IsNotEmpty()
  @IsString()
  merchantUid: string;

  @ApiProperty({
    description: 'Payment status',
    example: 'paid',
  })
  @IsNotEmpty()
  @IsString()
  status: string;

  @ApiProperty({
    description: 'Client IP address',
    example: '192.168.1.1',
    required: false,
  })
  @IsOptional()
  @IsString()
  clientIp?: string;

  @ApiProperty({
    description: 'Cancellation ID (if payment was cancelled)',
    example: 'cancel_123456789',
    required: false,
  })
  @IsOptional()
  @IsString()
  cancellationId?: string;

  @ApiProperty({
    description: 'Raw webhook payload as JSON string',
    example: '{"imp_uid":"imp_123456789","merchant_uid":"order_123456789"}',
  })
  @IsNotEmpty()
  @IsString()
  rawPayload: string;

  @ApiProperty({
    description: 'Order ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  orderId?: string;

  /**
   * Create a PortOneCallbackDto instance from any payload
   * @param payload The raw payload to convert
   * @returns A new PortOneCallbackDto instance
   */
  static fromPayload(payload: any): PortOneCallbackDto {
    const dto = new PortOneCallbackDto();

    // Map properties from payload to DTO based on PortOne webhook structure
    // The payload structure may vary depending on the PortOne API version
    dto.impUid = payload.imp_uid || payload.impUid;
    dto.merchantUid = payload.merchant_uid || payload.merchantUid;
    dto.status = payload.status;
    dto.clientIp = payload.client_ip || payload.clientIp;
    dto.cancellationId = payload.cancellation_id || payload.cancellationId;

    // Store the raw payload as a JSON string
    dto.rawPayload =
      typeof payload === 'string' ? payload : JSON.stringify(payload);

    // If order ID is provided in the payload
    if (payload.order_id || payload.orderId) {
      dto.orderId = payload.order_id || payload.orderId;
    }

    return dto;
  }

  /**
   * Convert DTO to entity
   * @returns PortOneCallback entity
   */
  toEntity(): PortOneCallback {
    const portOneCallback = new PortOneCallback();

    // Map DTO fields to entity fields
    portOneCallback.impUid = this.impUid;
    portOneCallback.merchantUid = this.merchantUid;
    portOneCallback.status = this.status;
    portOneCallback.clientIp = this.clientIp;
    portOneCallback.cancellationId = this.cancellationId;
    portOneCallback.rawPayload = this.rawPayload;

    // If order ID is provided, create a reference to the order
    if (this.orderId) {
      portOneCallback.order = { id: this.orderId } as any;
    }

    return portOneCallback;
  }
}

/**
 * Interface for payment status changed event
 */
export class PaymentStatusChangedEvent {
  impUid: string;
  merchantUid: string;
  status: string;
  timestamp: string;
  cardInfo?: string;

  static fromRawPayload(payload: any): PaymentStatusChangedEvent {
    const event = new PaymentStatusChangedEvent();
    event.impUid = payload.impUid || payload.imp_uid;
    event.merchantUid = payload.merchantUid || payload.merchant_uid;
    event.status = payload.status;
    event.timestamp = new Date().toISOString();

    // Optional card info if available
    if (payload.cardInfo) {
      event.cardInfo = payload.cardInfo;
    }

    return event;
  }
}

// Alias for backward compatibility
export class OnePortCallbackDto extends PortOneCallbackDto {}
