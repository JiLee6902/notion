import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Language } from '@watch/common';
import { CartItemDto, ReceiverDto } from './cart.dto';
import { AddressDto } from '@watch/dhl-express';
import {
  OrderCustomerContactInfo,
  OrderCustomerShippingInfo,
  Order,
} from '@watch/database';

export class CustomerContactInfoDto {
  @ApiProperty({
    description: 'Customer given name',
    example: 'Jane',
    required: false,
  })
  @IsString()
  givenName: string;

  @ApiProperty({
    description: 'Customer family name',
    example: 'Smith',
    required: false,
  })
  @IsString()
  familyName: string;

  @ApiProperty({
    description: 'Customer email',
    example: 'Customer@example.com',
    required: false,
  })
  @IsString()
  email: string;

  @ApiProperty({
    description: 'Customer phone number (international or national)',
    example: '+1234567890',
    required: false,
  })
  @IsString()
  phone: string;

  /**
   * Convert DTO to OrderCustomerContactInfo entity
   * @param order The order to associate with
   * @returns OrderCustomerContactInfo entity
   */
  toEntity(order: Order): OrderCustomerContactInfo {
    const contactInfo = new OrderCustomerContactInfo();

    contactInfo.order = order;
    contactInfo.givenName = this.givenName;
    contactInfo.familyName = this.familyName;
    contactInfo.email = this.email;
    contactInfo.phone = this.phone;

    return contactInfo;
  }
}

export class CustomerShippingInfoDto {
  @ApiProperty({
    description: 'Recipient given name',
    example: 'Jane',
    required: false,
  })
  @IsString()
  givenName: string;

  @ApiProperty({
    description: 'Recipient family name',
    example: 'Smith',
    required: false,
  })
  @IsString()
  familyName: string;

  @ApiProperty({
    description: 'Recipient email',
    example: 'recipient@example.com',
    required: false,
  })
  @IsString()
  email: string;

  @ApiProperty({
    description: 'Recipient phone number (international or national)',
    example: '+1234567890',
    required: false,
  })
  @IsString()
  phone: string;

  @ApiProperty({
    description: 'Delivery address',
    example: '39 Baker Street, London, UK',
    required: false,
  })
  @IsString()
  deliveryAddress: string;

  @ApiProperty({
    description: 'Postal/ZIP code',
    example: '10001',
    required: false,
  })
  @IsString()
  postalCode: string;

  @ApiProperty({
    description: 'Checkout note from customer',
    example: 'Please deliver after 5 PM',
    required: false,
  })
  @IsString()
  note: string;

  /**
   * Convert DTO to OrderCustomerShippingInfo entity
   * @param order The order to associate with
   * @returns OrderCustomerShippingInfo entity
   */
  toEntity(order: Order): OrderCustomerShippingInfo {
    const shippingInfo = new OrderCustomerShippingInfo();

    shippingInfo.order = order;
    shippingInfo.givenName = this.givenName;
    shippingInfo.familyName = this.familyName;
    shippingInfo.email = this.email;
    shippingInfo.phone = this.phone;
    shippingInfo.deliveryAddress = this.deliveryAddress;
    shippingInfo.postalCode = this.postalCode;
    shippingInfo.note = this.note;

    return shippingInfo;
  }
}

export class CartPreviewRequestDto {
  @ApiProperty({
    description: 'Items to preview',
    type: [CartItemDto],
  })
  @ValidateNested({ each: true })
  @Type(() => CartItemDto)
  items!: CartItemDto[];

  @ApiProperty({
    description: 'Shipping address',
    type: AddressDto,
  })
  @ValidateNested()
  @Type(() => AddressDto)
  shippingAddress!: AddressDto;

  @ApiProperty({
    description: 'Language preference',
    example: Language.EN,
    enum: Language,
  })
  @IsEnum(Language)
  language!: Language;
}

export class CartPreviewResponseDto {
  @ApiProperty({
    description: 'Cart items',
    type: [CartItemDto],
  })
  items!: CartItemDto[];

  @ApiProperty({
    description: 'Items subtotal',
    example: 199.98,
  })
  itemsTotal!: number;

  @ApiProperty({
    description: 'Total tax (VAT + Import Duty)',
    example: 36.0,
  })
  taxTotal!: number;

  @ApiProperty({
    description: 'VAT amount',
    example: 20.0,
  })
  vat!: number;

  @ApiProperty({
    description: 'Import duty amount',
    example: 16.0,
  })
  importDuty!: number;

  @ApiProperty({
    description: 'Shipping fee',
    example: 15.0,
  })
  shippingFee!: number;

  @ApiProperty({
    description: 'Grand total',
    example: 230.98,
  })
  grandTotal!: number;

  @ApiProperty({
    description: 'Currency',
    example: 'USD',
  })
  currency!: string;
}

export class CartPaymentRequestDto {
  @ApiProperty({
    description: 'Items to preview',
    type: [CartItemDto],
  })
  @ValidateNested({ each: true })
  @Type(() => CartItemDto)
  items!: CartItemDto[];

  @ApiProperty({
    description: 'Customer contact information',
    type: CustomerContactInfoDto,
  })
  @ValidateNested()
  @Type(() => CustomerContactInfoDto)
  @IsObject()
  customerContactInfo: CustomerContactInfoDto;

  @ApiProperty({
    description: 'Customer shipping information',
    type: CustomerShippingInfoDto,
  })
  @ValidateNested()
  @Type(() => CustomerShippingInfoDto)
  @IsObject()
  customerShippingInfo: CustomerShippingInfoDto;

  @ApiProperty({
    description: 'Language preference',
    example: Language.EN,
    enum: Language,
  })
  @IsEnum(Language)
  language!: Language;

  @ApiProperty({
    description: 'Courier preference',
    example: 'DHL',
    enum: ['DHL', 'CJ'],
    required: false,
  })
  @IsOptional()
  courierName?: string;
}

export class CartCheckoutResponseDto {
  @ApiProperty({
    description: 'Payment link URL',
    example: 'https://payment.example.com/pay/abc123',
  })
  paymentLink!: string;

  @ApiProperty({
    description: 'Order ID (order number)',
    example: 'ORD-PRD-202408-123456',
  })
  orderId!: string;

  @ApiProperty({
    description: 'Payment link expiration datetime',
    example: '2024-08-11T15:40:00.000Z',
  })
  expiresAt!: string;

  /**
   * Create a CartCheckoutResponseDto
   * @param paymentLink Payment link URL
   * @param orderId Order ID
   * @param expiresAt Expiration date
   * @returns CartCheckoutResponseDto instance
   */
  static create(
    paymentLink: string,
    orderId: string,
    expiresAt: Date,
  ): CartCheckoutResponseDto {
    const response = new CartCheckoutResponseDto();
    response.paymentLink = paymentLink;
    response.orderId = orderId;
    response.expiresAt = expiresAt.toISOString();
    return response;
  }
}

export class TaxFeeQuoteRequestDto {
  @ApiProperty({
    description: 'Items to calculate fees for',
    type: [CartItemDto],
  })
  @ValidateNested({ each: true })
  @Type(() => CartItemDto)
  items!: CartItemDto[];

  @ApiProperty({
    description: 'Shipping address',
    type: AddressDto,
  })
  @ValidateNested()
  @Type(() => AddressDto)
  shippingAddress!: AddressDto;

  @ApiProperty({
    description: 'Preferred currency',
    example: 'USD',
    required: false,
  })
  @IsOptional()
  @IsString()
  currency?: string;
}

export class TaxFeeQuoteResponseDto {
  @ApiProperty({
    description: 'Item breakdown',
    type: [CartItemDto],
  })
  items!: CartItemDto[];

  @ApiProperty({
    description: 'Items total',
    example: 199.98,
  })
  itemsTotal!: number;

  @ApiProperty({
    description: 'Shipping fee',
    example: 15.0,
  })
  shippingFee!: number;

  @ApiProperty({
    description: 'Shipping fee currency',
    example: 'USD',
  })
  shippingFeeCurrency!: string;

  @ApiProperty({
    description: 'VAT amount',
    example: 20.0,
  })
  vat!: number;

  @ApiProperty({
    description: 'VAT currency',
    example: 'USD',
  })
  vatCurrency!: string;

  @ApiProperty({
    description: 'Import duty amount',
    example: 16.0,
  })
  importDuty!: number;

  @ApiProperty({
    description: 'Import duty currency',
    example: 'USD',
  })
  importDutyCurrency!: string;

  @ApiProperty({
    description: 'Grand total',
    example: 230.98,
  })
  grandTotal!: number;

  @ApiProperty({
    description: 'Currency',
    example: 'USD',
  })
  currency!: string;

  @ApiProperty({
    description: 'Additional notes',
    example: 'Tax rates are estimates',
    required: false,
  })
  notes?: string;
}

export class OrderDto {
  @ApiProperty({
    description: 'Order ID',
    example: 'ORD-PRD-202408-123456',
  })
  id!: string;

  @ApiProperty({
    description: 'Order number',
    example: 'ORD-PRD-202408-123456',
  })
  orderNumber!: string;

  @ApiProperty({
    description: 'Order status',
    example: 'TO_SHIP',
  })
  status!: string;

  @ApiProperty({
    description: 'Payment status',
    example: 'PAID',
  })
  paymentStatus!: string;

  @ApiProperty({
    description: 'Order items',
    type: [CartItemDto],
  })
  items!: CartItemDto[];

  @ApiProperty({
    description: 'Shipping address',
    type: AddressDto,
  })
  shippingAddress!: AddressDto;

  @ApiProperty({
    description: 'Receiver information',
    type: ReceiverDto,
  })
  receiver!: ReceiverDto;

  @ApiProperty({
    description: 'Customer contact information',
    type: CustomerContactInfoDto,
  })
  customerContactInfo?: CustomerContactInfoDto;

  @ApiProperty({
    description: 'Customer shipping information',
    type: CustomerShippingInfoDto,
  })
  customerShippingInfo?: CustomerShippingInfoDto;

  @ApiProperty({
    description: 'Subtotal',
    example: 199.98,
  })
  subTotal!: number;

  @ApiProperty({
    description: 'VAT amount',
    example: 20.0,
  })
  vat!: number;

  @ApiProperty({
    description: 'Import duty',
    example: 16.0,
  })
  importDuty!: number;

  @ApiProperty({
    description: 'Other duties and taxes',
    example: 5.0,
    required: false,
  })
  otherDutiesAndTaxes?: number;

  @ApiProperty({
    description: 'Other duties and taxes currency',
    example: 'USD',
    required: false,
  })
  otherDutiesAndTaxesCurrency?: string;

  @ApiProperty({
    description: 'Shipping fee',
    example: 15.0,
  })
  shippingFee!: number;

  @ApiProperty({
    description: 'Grand total',
    example: 250.98,
  })
  grandTotal!: number;

  @ApiProperty({
    description: 'Currency',
    example: 'USD',
  })
  currency!: string;

  @ApiProperty({
    description: 'Tracking number',
    example: 'DHL1234567890',
    required: false,
  })
  trackingNumber?: string;

  @ApiProperty({
    description: 'Courier name',
    example: 'DHL',
    required: false,
  })
  courierName?: string;

  @ApiProperty({
    description: 'Created date',
    example: '2024-08-11T14:40:00.000Z',
  })
  createdAt!: string;

  @ApiProperty({
    description: 'Updated date',
    example: '2024-08-11T14:40:00.000Z',
  })
  updatedAt!: string;

  /**
   * Create OrderDto from entity
   * @param order Order entity
   * @returns OrderDto instance
   */
  static fromEntity(order: any): OrderDto {
    const dto = new OrderDto();

    dto.id = order.id;
    dto.orderNumber = order.orderNumber;
    dto.status = order.status;
    dto.paymentStatus = order.paymentStatus;
    dto.items =
      order.orderDetails?.map((detail: any) => ({
        id: detail.product?.id,
        quantity: detail.quantity,
      })) || [];
    dto.shippingAddress = order.deliveryAddress
      ? JSON.parse(order.deliveryAddress)
      : {};
    dto.receiver = {
      name: order.receiverName,
      phone: order.receiverPhone,
      email: order.receiverEmail,
    };

    // Map customer contact info if available - create proper DTO instance
    if (order.customerContactInfo) {
      const contactInfoDto = new CustomerContactInfoDto();
      contactInfoDto.givenName = order.customerContactInfo.givenName;
      contactInfoDto.familyName = order.customerContactInfo.familyName;
      contactInfoDto.email = order.customerContactInfo.email;
      contactInfoDto.phone = order.customerContactInfo.phone;
      dto.customerContactInfo = contactInfoDto;
    }

    // Map customer shipping info if available - create proper DTO instance
    if (order.customerShippingInfo) {
      const shippingInfoDto = new CustomerShippingInfoDto();
      shippingInfoDto.givenName = order.customerShippingInfo.givenName;
      shippingInfoDto.familyName = order.customerShippingInfo.familyName;
      shippingInfoDto.email = order.customerShippingInfo.email;
      shippingInfoDto.phone = order.customerShippingInfo.phone;
      shippingInfoDto.deliveryAddress =
        order.customerShippingInfo.deliveryAddress;
      shippingInfoDto.postalCode = order.customerShippingInfo.postalCode;
      shippingInfoDto.note = order.customerShippingInfo.note;
      dto.customerShippingInfo = shippingInfoDto;
    }

    dto.subTotal = order.subTotal;
    dto.vat = order.vat;
    dto.importDuty = order.importDuty;
    dto.otherDutiesAndTaxes = order.otherDutiesAndTaxes;
    dto.otherDutiesAndTaxesCurrency = order.otherDutiesAndTaxesCurrency;
    dto.shippingFee = order.shippingFee;
    dto.grandTotal = order.total;
    dto.currency = order.totalCurrency;
    dto.trackingNumber = order.trackingNumber;
    dto.courierName = order.courierName;
    dto.createdAt = order.createdAt?.toISOString();
    dto.updatedAt = order.updatedAt?.toISOString();

    return dto;
  }
}
