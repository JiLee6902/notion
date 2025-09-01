import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO for the response to a profile payment initiation request
 */
export class ProfilePaymentResponseDto {
  @ApiProperty({
    description: 'The payment link to redirect the user to',
    example: 'https://oneport.com/payment/123456',
  })
  paymentLink: string;

  @ApiProperty({
    description: 'The order ID for this payment',
    example: 'ORD-123456',
  })
  orderId: string;

  @ApiProperty({
    description: 'The expiration time of the payment link (ISO 8601)',
    example: '2023-01-01T00:00:00.000Z',
  })
  expiresAt: string;

  constructor(paymentLink: string, orderId: string, expiresAt: Date) {
    this.paymentLink = paymentLink;
    this.orderId = orderId;
    this.expiresAt = expiresAt.toISOString();
  }

  static create(
    paymentLink: string,
    orderId: string,
    expiresAt: Date,
  ): ProfilePaymentResponseDto {
    return new ProfilePaymentResponseDto(paymentLink, orderId, expiresAt);
  }
}
