import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import {
  generateExampleForTranslations,
  Language,
  OrderStatus,
  PaymentStatus,
  RequestPaging,
} from '@watch/common';
import {
  Order,
  OrderDetail,
  OrderDetailTranslation,
  OrderTranslation,
  OrderCustomerContactInfo,
  OrderCustomerShippingInfo,
} from '@watch/database';

export class OrderDetailTranslationDto {
  @ApiProperty({
    description: 'Language of the translation',
    enum: Language,
  })
  language: Language;

  @ApiProperty({
    description: 'Translated item name',
  })
  itemName: string;

  @ApiProperty({
    description: 'Translated item description',
    required: false,
  })
  itemDescription?: string;

  static fromEntity(entity: OrderDetailTranslation): OrderDetailTranslationDto {
    const dto = new OrderDetailTranslationDto();
    dto.language = entity.language;
    dto.itemName = entity.itemName;
    dto.itemDescription = entity.itemDescription;
    return dto;
  }
}

export class OrderDetailDto {
  @ApiProperty({
    description: 'ID of the order detail',
  })
  id: string;

  @ApiProperty({
    description: 'Item ID',
  })
  itemId?: string;

  @ApiProperty({
    description: 'Product name',
  })
  itemName?: string;

  @ApiProperty({
    description: 'Quantity ordered',
  })
  quantity: number;

  @ApiProperty({
    description: 'Item price',
  })
  itemPrice: number;

  @ApiProperty({
    description: 'Item price currency',
  })
  itemPriceCurrency: string;

  @ApiProperty({
    description: 'Item total price',
  })
  itemTotalPrice: number;

  @ApiProperty({
    description: 'Item total price currency',
  })
  itemTotalPriceCurrency: string;

  @ApiProperty({
    description: 'Item image URLs',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        url: { type: 'string' },
      },
    },
    required: false,
  })
  itemThumbnailUrl?: { url: string }[];

  @ApiProperty({
    description: 'Translations for this order detail',
    type: 'object',
    additionalProperties: { $ref: getSchemaPath(OrderDetailTranslationDto) },
    example: generateExampleForTranslations(OrderDetailTranslationDto),
  })
  translations: Record<string, OrderDetailTranslationDto>;

  static fromEntity(entity: OrderDetail): OrderDetailDto {
    const dto = new OrderDetailDto();
    dto.id = entity.id;
    dto.itemId = entity.product?.id || entity.profile?.id;
    dto.quantity = entity.quantity;
    dto.itemPrice = entity.itemPrice;
    dto.itemPriceCurrency = entity.itemPriceCurrency;
    dto.itemTotalPrice = entity.itemTotalPrice;
    dto.itemTotalPriceCurrency = entity.itemTotalPriceCurrency;
    dto.itemThumbnailUrl = entity.itemThumbnailUrl;

    dto.translations = {};
    // Process translations if they exist
    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        dto.translations[t.language] = OrderDetailTranslationDto.fromEntity(t);
      }
    }

    return dto;
  }
}

export class OrderCustomerContactInfoDto {
  @ApiProperty({
    description: 'Customer given name',
    required: false,
  })
  givenName?: string;

  @ApiProperty({
    description: 'Customer family name',
    required: false,
  })
  familyName?: string;

  @ApiProperty({
    description: 'Customer email',
    required: false,
  })
  email?: string;

  @ApiProperty({
    description: 'Customer phone',
    required: false,
  })
  phone?: string;

  static fromEntity(
    entity: OrderCustomerContactInfo,
  ): OrderCustomerContactInfoDto {
    const dto = new OrderCustomerContactInfoDto();
    dto.givenName = entity.givenName;
    dto.familyName = entity.familyName;
    dto.email = entity.email;
    dto.phone = entity.phone;
    return dto;
  }
}

export class OrderCustomerShippingInfoDto {
  @ApiProperty({
    description: 'Recipient given name',
    required: false,
  })
  givenName?: string;

  @ApiProperty({
    description: 'Recipient family name',
    required: false,
  })
  familyName?: string;

  @ApiProperty({
    description: 'Recipient email',
    required: false,
  })
  email?: string;

  @ApiProperty({
    description: 'Recipient phone',
    required: false,
  })
  phone?: string;

  @ApiProperty({
    description: 'Is autofill',
    required: false,
  })
  isAutofill?: boolean;

  @ApiProperty({
    description: 'Delivery address',
    required: false,
  })
  deliveryAddress?: string;

  @ApiProperty({
    description: 'Postal code',
    required: false,
  })
  postalCode?: string;

  @ApiProperty({
    description: 'Note',
    required: false,
  })
  note?: string;

  static fromEntity(
    entity: OrderCustomerShippingInfo,
  ): OrderCustomerShippingInfoDto {
    const dto = new OrderCustomerShippingInfoDto();
    dto.givenName = entity.givenName;
    dto.familyName = entity.familyName;
    dto.email = entity.email;
    dto.phone = entity.phone;
    dto.isAutofill = entity.isAutofill;
    dto.deliveryAddress = entity.deliveryAddress;
    dto.postalCode = entity.postalCode;
    dto.note = entity.note;
    return dto;
  }
}

export class OrderDto {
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
    description: 'Shipped date',
    required: false,
  })
  shippedDate?: Date;

  @ApiProperty({
    description: 'Delivered date',
    required: false,
  })
  deliveredDate?: Date;

  @ApiProperty({
    description: 'Customer ID',
  })
  customerId: string;

  @ApiProperty({
    description: 'Card information',
    required: false,
  })
  cardInfo?: string;

  @ApiProperty({
    description: 'Courier name',
    required: false,
  })
  courierName?: string;

  @ApiProperty({
    description: 'Language',
    enum: Language,
  })
  language: Language;

  @ApiProperty({
    description: 'Subtotal amount',
  })
  subTotal: number;

  @ApiProperty({
    description: 'Subtotal currency',
  })
  subTotalCurrency: string;

  @ApiProperty({
    description: 'Shipping fee',
    required: false,
  })
  shippingFee?: number;

  @ApiProperty({
    description: 'Shipping fee currency',
    required: false,
  })
  shippingFeeCurrency?: string;

  @ApiProperty({
    description: 'VAT amount',
    required: false,
  })
  vat?: number;

  @ApiProperty({
    description: 'VAT currency',
    required: false,
  })
  vatCurrency?: string;

  @ApiProperty({
    description: 'Import duty amount',
    required: false,
  })
  importDuty?: number;

  @ApiProperty({
    description: 'Import duty currency',
    required: false,
  })
  importDutyCurrency?: string;

  @ApiProperty({
    description: 'Other duties and taxes amount',
    required: false,
  })
  otherDutiesAndTaxes?: number;

  @ApiProperty({
    description: 'Other duties and taxes currency',
    required: false,
  })
  otherDutiesAndTaxesCurrency?: string;

  @ApiProperty({
    description: 'Total amount',
  })
  total: number;

  @ApiProperty({
    description: 'Total currency',
  })
  totalCurrency: string;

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
    description: 'Order details',
    type: [OrderDetailDto],
    required: false,
  })
  orderDetails?: OrderDetailDto[];

  @ApiProperty({
    description: 'Customer contact information',
    type: OrderCustomerContactInfoDto,
    required: false,
  })
  customerContactInfo?: OrderCustomerContactInfoDto;

  @ApiProperty({
    description: 'Customer shipping information',
    type: OrderCustomerShippingInfoDto,
    required: false,
  })
  customerShippingInfo?: OrderCustomerShippingInfoDto;

  @ApiProperty({
    description: 'Creation date',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date',
  })
  updatedAt: Date;

  static fromEntity(entity: Order): OrderDto {
    const dto = new OrderDto();
    dto.id = entity.id;
    dto.orderNumber = entity.orderNumber;
    dto.status = entity.status || OrderStatus.TO_SHIP;
    dto.paymentStatus = entity.paymentStatus || PaymentStatus.PENDING;
    dto.orderDate = entity.orderDate;
    dto.shippedDate = entity.shippedDate;
    dto.deliveredDate = entity.deliveredDate;
    dto.customerId = entity.customer?.id;
    dto.cardInfo = entity.cardInfo;
    dto.courierName = entity.courierName;
    dto.language = entity.language;
    dto.subTotal = entity.subTotal;
    dto.subTotalCurrency = entity.subTotalCurrency;
    dto.shippingFee = entity.shippingFee;
    dto.shippingFeeCurrency = entity.shippingFeeCurrency;
    dto.vat = entity.vat;
    dto.vatCurrency = entity.vatCurrency;
    dto.importDuty = entity.importDuty;
    dto.importDutyCurrency = entity.importDutyCurrency;
    dto.otherDutiesAndTaxes = entity.otherDutiesAndTaxes;
    dto.otherDutiesAndTaxesCurrency = entity.otherDutiesAndTaxesCurrency;
    dto.total = entity.total;
    dto.totalCurrency = entity.totalCurrency;
    dto.createdAt = entity.createdAt;
    dto.updatedAt = entity.updatedAt;

    // Map customer contact info if available
    if (entity.customerContactInfo) {
      dto.customerContactInfo = OrderCustomerContactInfoDto.fromEntity(
        entity.customerContactInfo,
      );
    }

    // Map customer shipping info if available
    if (entity.customerShippingInfo) {
      dto.customerShippingInfo = OrderCustomerShippingInfoDto.fromEntity(
        entity.customerShippingInfo,
      );
    }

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

    if (entity.orderDetails) {
      dto.orderDetails = entity.orderDetails.map((detail) =>
        OrderDetailDto.fromEntity(detail),
      );
    }

    return dto;
  }
}
