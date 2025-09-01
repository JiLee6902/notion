import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import {
  Language,
  OrderStatus,
  OrderType,
  PaymentStatus,
  RequestPaging,
} from '@watch/common';
import { Order } from '@watch/database';

export class OrderFilterResponse {
  @ApiProperty({
    description: 'ID of the order',
  })
  id: string;

  @ApiProperty({
    description: 'Order number',
  })
  orderNumber: string;

  @ApiProperty({
    description: 'Order status',
    enum: OrderStatus,
  })
  status: OrderStatus;

  @ApiProperty({
    description: 'Payment status',
    enum: PaymentStatus,
  })
  paymentStatus: PaymentStatus;

  @ApiProperty({
    description: 'Order date',
  })
  orderDate: Date;

  @ApiProperty({
    description: 'Card information',
    required: false,
  })
  cardInfo?: string;

  @ApiProperty({
    description: 'Language',
    enum: Language,
  })
  language: Language;

  @ApiProperty({
    description: 'Total amount',
  })
  total: number;

  @ApiProperty({
    description: 'Total currency',
  })
  totalCurrency: string;

  @ApiProperty({
    description: 'Order type',
    enum: OrderType,
    required: false,
  })
  @IsOptional()
  @IsEnum(OrderType)
  type?: OrderType;

  @ApiProperty({
    description: 'Order translations',
    type: 'object',
    additionalProperties: {
      type: 'object',
      properties: {
        orderName: { type: 'string' },
      },
    },
    example: {
      en: { orderName: 'Rolex Watch Company' },
      vi: { orderName: 'Công ty Đồng hồ Rolex' },
      ja: { orderName: 'ロレックス時計会社' },
    },
  })
  translations: Record<string, { orderName: string }>;

  @ApiProperty({
    description: 'Creation date',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
  })
  updatedAt: Date;

  static fromEntity(entity: Order): OrderFilterResponse {
    const dto = new OrderFilterResponse();
    dto.id = entity.id;
    dto.orderNumber = entity.orderNumber;
    dto.status = entity.status || OrderStatus.TO_SHIP;
    dto.paymentStatus = entity.paymentStatus || PaymentStatus.PENDING;
    dto.orderDate = entity.orderDate;
    dto.cardInfo = entity.cardInfo;
    dto.language = entity.language;
    dto.total = entity.total;
    dto.totalCurrency = entity.totalCurrency;
    dto.createdAt = entity.createdAt;
    dto.updatedAt = entity.updatedAt;
    dto.type = entity.type;

    // Format translations as { [language]: { orderName } }
    dto.translations = {};
    if (entity.translations && entity.translations.length > 0) {
      entity.translations.forEach((translation) => {
        if (translation.language) {
          dto.translations[translation.language] = {
            orderName: translation.orderName,
          };
        }
      });
    }

    return dto;
  }
}

export class FilterOrderRequest extends RequestPaging {
  @ApiProperty({
    description: 'Filter by order status',
    enum: OrderStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: OrderStatus;

  @ApiProperty({
    description: 'Filter by payment status',
    enum: PaymentStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(PaymentStatus)
  paymentStatus?: PaymentStatus;

  @ApiProperty({
    description: 'Search by order number or receiver name',
    required: false,
  })
  @IsOptional()
  keyword?: string;

  @ApiProperty({
    description: 'Filter by order type',
    enum: OrderType,
    required: false,
  })
  @IsOptional()
  @IsEnum(OrderType)
  type?: OrderType;

  customerId?: string; // Will be set from JWT token
}
