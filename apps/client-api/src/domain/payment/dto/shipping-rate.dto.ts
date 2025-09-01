import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { Language, LanguageCurrencyMap } from '@watch/common';

export class ShippingFeeItemDto {
  @ApiProperty({
    description: 'Service code',
    example: 'FF',
  })
  serviceCode?: string;

  @ApiProperty({
    description: 'Fee name',
    example: 'FUEL SURCHARGE',
  })
  name: string;

  @ApiProperty({
    description: 'Fee amount (0 if not charged)',
    example: 414408,
  })
  price: number;

  @ApiProperty({
    description: 'Currency',
    example: 'KRW',
  })
  currency: string;

  @ApiProperty({
    description: 'Fee category',
    enum: [
      'BASE',
      'FUEL',
      'SECURITY',
      'CUSTOMS',
      'DUTY_TAX',
      'VAT',
      'INSURANCE',
      'SURCHARGE',
      'OPTIONAL',
      'OTHER',
    ],
    example: 'FUEL',
  })
  category: string;

  @ApiProperty({
    description: 'Whether this fee is mandatory',
    example: true,
  })
  isMandatory: boolean;

  @ApiProperty({
    description: 'Whether this fee is currently charged (price > 0)',
    example: true,
  })
  isCharged: boolean;

  @ApiProperty({
    description: 'Availability status',
    enum: ['INCLUDED', 'AVAILABLE', 'NOT_AVAILABLE'],
    example: 'INCLUDED',
  })
  status: 'INCLUDED' | 'AVAILABLE' | 'NOT_AVAILABLE';

  @ApiProperty({
    description: 'Fee description',
    example: 'Additional fuel cost surcharge',
    required: false,
  })
  description?: string;
}

export class ShippingCostBreakdownDto {
  @ApiProperty({
    description: 'Base service price',
    example: 1306800,
  })
  basePrice: number;

  @ApiProperty({
    description: 'Currency for all amounts',
    example: 'KRW',
  })
  currency: string;

  @ApiProperty({
    description: 'Detailed list of all fees',
    type: [ShippingFeeItemDto],
  })
  fees: ShippingFeeItemDto[];

  @ApiProperty({
    description: 'Total of all fees (sum of basePrice + all fees)',
    example: 1776768,
  })
  totalAmount: number;

  @ApiProperty({
    description: 'Number of individual fees',
    example: 4,
  })
  feesCount: number;
}

export class ShippingServiceDto {
  @ApiProperty({
    description: 'Service code',
    example: 'Q',
  })
  serviceCode: string;

  @ApiProperty({
    description: 'Service name',
    example: 'MEDICAL EXPRESS',
  })
  serviceName: string;

  @ApiProperty({
    description: 'Total price (all fees included)',
    example: 1776768,
  })
  totalPrice: number;

  @ApiProperty({
    description: 'Currency code',
    example: 'KRW',
  })
  currency: string;

  @ApiHideProperty()
  @Exclude()
  costBreakdown?: ShippingCostBreakdownDto;

  @ApiProperty({
    description: 'Estimated delivery date (YYYY-MM-DD)',
    example: '2025-08-30',
    required: false,
  })
  deliveryDate?: string;

  @ApiProperty({
    description: 'Transit time in business days',
    example: 2,
    required: false,
  })
  transitTime?: number;

  @ApiProperty({
    description: 'Available value-added services',
    type: [String],
    example: ['INSURANCE', 'SIGNATURE_REQUIRED', 'SATURDAY_DELIVERY'],
    required: false,
  })
  valueAddedServices?: string[];
}

export class ShippingRateResponseDto {
  // @ApiProperty({
  //   description: 'Available shipping services with detailed fee breakdown',
  //   type: ShippingServiceDto,
  // })
  // service: ShippingServiceDto;

  @ApiProperty({
    description: 'Courier name',
    example: 'DHL',
    required: false,
  })
  courier?: string;

  @ApiProperty({
    description: 'Courier service code',
    example: 'EXPRESS WORLDWIDE',
    required: false,
  })
  courierServiceCode?: string;

  @ApiProperty({
    description: 'Total price of items in the cart',
    example: 2500000,
    required: false,
  })
  cartTotal?: number;

  @ApiProperty({
    description: 'Currency code for cart total',
    example: 'KRW',
    required: false,
  })
  cartTotalCurrency?: string;

  @ApiProperty({
    description: 'Calculated shipping fee',
    example: 1776768,
    required: false,
  })
  shippingFee?: number;

  @ApiProperty({
    description: 'Currency code for shipping fee',
    example: 'KRW',
    required: false,
  })
  shippingFeeCurrency?: string;

  @ApiProperty({
    description: 'Estimated taxes and duties',
    example: 200000,
    required: false,
  })
  taxesAndDuties?: number;

  @ApiProperty({
    description: 'Currency code for taxes and duties',
    example: 'KRW',
    required: false,
  })
  taxesAndDutiesCurrency?: string;

  static create(
    courier: string,
    services: ShippingServiceDto,
    cartTotal: number,
    language: Language,
  ): ShippingRateResponseDto {
    const response = new ShippingRateResponseDto();
    response.courier = courier;
    response.courierServiceCode = services.serviceName;
    response.cartTotal = cartTotal;
    response.cartTotalCurrency = LanguageCurrencyMap.getCurrency(language);
    response.shippingFee = services.costBreakdown?.basePrice;
    response.shippingFeeCurrency = services.currency;
    response.taxesAndDuties = services.costBreakdown?.fees
      .filter((fee) => fee.price > 0)
      .reduce((sum, fee) => sum + fee.price, 0);
    response.taxesAndDutiesCurrency = services.currency;
    return response;
  }
}
