import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { IsArray, IsEnum, IsOptional, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { CartItemDto } from './cart.dto';
import { generateExampleForTranslations, Language } from '@watch/common';
import { Frame, Product, ProductTranslation } from '@watch/database';

export class PreviewOrderRequestDto {
  @ApiProperty({
    description: 'List of cart items to preview',
    type: [CartItemDto],
    example: [
      {
        id: '12345',
        quantity: 2,
        frame: false,
      },
      {
        id: '67890',
        quantity: 1,
        frame: true,
      },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CartItemDto)
  items: CartItemDto[];

  @ApiProperty({
    description: 'Preferred language for the preview (default: en)',
    enum: Language,
    example: Language.EN,
    required: false,
  })
  @IsOptional()
  @IsEnum(Language)
  language: Language = Language.EN;
}

export class ProductTranslationDto {
  @ApiProperty({
    description: 'Name of the product in this language',
  })
  name: string;

  @ApiProperty({
    description: 'Language of the product translation',
  })
  language: Language;

  @ApiProperty({
    description: 'Price of the product',
  })
  price?: number;

  @ApiProperty({
    description: 'Price currency of the product',
  })
  priceCurrency?: string;

  @ApiProperty({
    description: 'Price of the frame if applicable',
    example: 100.0,
    required: false,
  })
  @IsOptional()
  framePrice: number = 0;

  @ApiProperty({
    description: 'Total price for this translation (price * quantity)',
    example: 3000.0,
  })
  totalPrice: number;

  @ApiProperty({
    description: 'Currency of the total price (same as priceCurrency)',
    example: 'USD',
  })
  totalPriceCurrency: string;

  @ApiProperty({
    description: 'Check if the product translation is active',
  })
  active: boolean;

  static fromEntityWithQuantity(
    entity: ProductTranslation,
    quantity: number,
    isFrame: boolean = false,
    frame: Frame | null = null,
  ): ProductTranslationDto {
    const dto = new ProductTranslationDto();
    dto.name = entity.name;
    dto.language = entity.language;
    dto.price = entity.price;
    dto.priceCurrency = entity.priceCurrency;
    dto.active = entity.active;

    if (isFrame) {
      dto.framePrice =
        frame?.translations?.filter((t) => t.language === entity.language)[0]
          ?.price || 0;
    }

    // Calculate total price with quantity
    dto.totalPrice = (entity.price + dto.framePrice || 0) * quantity;
    dto.totalPriceCurrency = entity.priceCurrency || 'USD';

    return dto;
  }
}

export class OrderTranslationDto {
  @ApiProperty({
    description: 'Language of the order translation',
    example: 'en',
  })
  language: Language;

  @ApiProperty({
    description: 'Total amount in this language context',
    example: 4500.0,
  })
  totalAmount: number;

  @ApiProperty({
    description: 'Currency for this translation',
    example: 'USD',
  })
  currency: string;

  static create(
    language: Language,
    totalAmount: number,
    currency: string,
  ): OrderTranslationDto {
    const dto = new OrderTranslationDto();
    dto.language = language;
    dto.totalAmount = totalAmount;
    dto.currency = currency;
    return dto;
  }

  private static formatTotal(
    amount: number,
    currency: string,
    language: Language,
  ): string {
    const formatter = new Intl.NumberFormat(
      language === Language.KO ? 'ko-KR' : 'en-US',
      {
        style: 'currency',
        currency: currency,
        minimumFractionDigits: 2,
      },
    );

    if (language === Language.KO) {
      return `합계: ${formatter.format(amount)}`;
    } else {
      return `Total: ${formatter.format(amount)}`;
    }
  }

  private static createOrderSummary(
    itemCount: number,
    availableCount: number,
    language: Language,
  ): string {
    if (language === Language.KO) {
      if (availableCount === itemCount) {
        return `장바구니에 ${itemCount}개 상품`;
      } else {
        return `장바구니에 ${itemCount}개 상품 (${availableCount}개 구매 가능)`;
      }
    } else {
      if (availableCount === itemCount) {
        return `${itemCount} items in your cart`;
      } else {
        return `${itemCount} items in your cart (${availableCount} available)`;
      }
    }
  }
}

export class PreviewOrderItemDto {
  @ApiProperty({
    description: 'Product ID',
    example: '12345',
  })
  id: string;

  @ApiProperty({
    description: 'Quantity requested',
    example: 2,
  })
  quantity: number;

  @ApiProperty({
    description: 'Whether product is available',
    example: true,
  })
  active: boolean;

  @ApiProperty({
    description: 'Whether the product requires a frame',
    example: false,
    required: false,
  })
  @IsOptional()
  isFrame: boolean = false;

  @ApiProperty({
    description: 'Product translations with calculated total prices',
    type: 'object',
    additionalProperties: { $ref: getSchemaPath(ProductTranslationDto) },
    example: generateExampleForTranslations(ProductTranslationDto),
  })
  translations: Record<string, ProductTranslationDto>;

  @ApiProperty({
    description: 'Product image URLs',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        url: { type: 'string' },
      },
    },
    required: false,
  })
  productImageUrls?: { url: string }[];

  @ApiProperty({
    description: 'Specification view URLs',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        url: { type: 'string' },
      },
    },
    required: false,
  })
  specificationViewUrls?: { url: string }[];

  /**
   * Create PreviewOrderItemDto from Product entity and cart item
   */
  static fromProductEntity(
    product: Product,
    cartItem: CartItemDto,
    isAvailable: boolean,
    isFrame: boolean = false,
    frame: Frame | null = null,
  ): PreviewOrderItemDto {
    const dto = new PreviewOrderItemDto();
    dto.id = product.id;
    dto.quantity = cartItem.quantity;
    dto.active = isAvailable;
    dto.productImageUrls = product.productImageUrls;
    dto.specificationViewUrls = product.specificationViewUrls;
    dto.isFrame = isFrame;

    // Create translations object with calculated totals
    dto.translations = {};
    if (product.translations && Array.isArray(product.translations)) {
      for (const translation of product.translations) {
        dto.translations[translation.language] =
          ProductTranslationDto.fromEntityWithQuantity(
            translation,
            cartItem.quantity,
            isFrame,
            frame,
          );
      }
    }

    return dto;
  }

  /**
   * Create PreviewOrderItemDto for unavailable/not found product
   */
  static createUnavailableItem(cartItem: CartItemDto): PreviewOrderItemDto {
    const dto = new PreviewOrderItemDto();
    dto.id = cartItem.id;
    dto.quantity = cartItem.quantity;
    dto.active = false;
    dto.translations = {};
    return dto;
  }
}

export class PreviewOrderResponseDto {
  @ApiProperty({
    description: 'List of order items with latest prices',
    type: [PreviewOrderItemDto],
  })
  items: PreviewOrderItemDto[];

  @ApiProperty({
    description: 'Order translations with total amounts in different languages',
    type: 'object',
    additionalProperties: { $ref: getSchemaPath(OrderTranslationDto) },
    example: generateExampleForTranslations(OrderTranslationDto),
  })
  translations: Record<string, OrderTranslationDto>;

  @ApiProperty({
    description: 'Number of available items',
    example: 2,
  })
  availableItemsCount: number;

  @ApiProperty({
    description: 'Number of unavailable items',
    example: 0,
  })
  unavailableItemsCount: number;

  @ApiProperty({
    description: 'Whether all items are available',
    example: true,
  })
  allItemsAvailable: boolean;

  @ApiProperty({
    description: 'Preview timestamp',
    example: '2024-08-18T10:30:00Z',
  })
  previewedAt: Date;

  /**
   * Process cart items and products to create preview response
   */
  static fromCartAndProducts(
    cartItems: CartItemDto[],
    products: Product[],
    frame?: Frame | null,
  ): PreviewOrderResponseDto {
    // Create product lookup map
    const productMap = new Map<string, Product>();
    products.forEach((product) => {
      productMap.set(product.id, product);
    });

    // Process each cart item
    const previewItems: PreviewOrderItemDto[] = [];
    let availableCount = 0;
    let unavailableCount = 0;
    let currencySet = false;

    // Track totals per language
    const languageTotals = new Map<
      Language,
      { total: number; currency: string }
    >();

    for (const cartItem of cartItems) {
      const product = productMap.get(cartItem.id);

      if (!product) {
        // Product not found
        previewItems.push(PreviewOrderItemDto.createUnavailableItem(cartItem));
        unavailableCount++;
        continue;
      }

      // Check if product and at least one translation is active
      const activeTranslations =
        product.translations?.filter((t) => t.active) || [];
      const isAvailable = product.active && activeTranslations.length > 0;

      const previewItem = PreviewOrderItemDto.fromProductEntity(
        product,
        cartItem,
        isAvailable,
        cartItem.isFrame,
        frame,
      );

      if (!isAvailable) {
        unavailableCount++;
      } else {
        availableCount++;

        // Calculate totals for each language translation
        for (const [lang, translation] of Object.entries(
          previewItem.translations,
        )) {
          if (translation.active) {
            const language = lang as Language;
            const itemTotal = translation.totalPrice;
            const itemCurrency = translation.totalPriceCurrency;

            // Update language-specific totals
            const currentTotal = languageTotals.get(language) || {
              total: 0,
              currency: itemCurrency,
            };
            currentTotal.total += itemTotal;
            languageTotals.set(language, currentTotal);

            // Set primary currency from first available item (for backward compatibility)
            if (!currencySet) {
              currencySet = true;
            }
          }
        }
      }

      previewItems.push(previewItem);
    }

    // Create order translations for each language with correct totals
    const orderTranslations: Record<string, OrderTranslationDto> = {};
    const totalItemCount = cartItems.length;

    for (const [language, { total, currency }] of languageTotals.entries()) {
      orderTranslations[language] = OrderTranslationDto.create(
        language,
        total,
        currency,
      );
    }

    // Ensure we have at least EN and KO translations with proper totals
    if (!orderTranslations[Language.EN] && languageTotals.size > 0) {
      // Use first available language's total as fallback
      const fallbackTotal = Array.from(languageTotals.values())[0];
      orderTranslations[Language.EN] = OrderTranslationDto.create(
        Language.EN,
        fallbackTotal.total,
        fallbackTotal.currency,
      );
    }
    if (!orderTranslations[Language.KO] && languageTotals.size > 0) {
      // Use first available language's total as fallback
      const fallbackTotal = Array.from(languageTotals.values())[0];
      orderTranslations[Language.KO] = OrderTranslationDto.create(
        Language.KO,
        fallbackTotal.total,
        fallbackTotal.currency,
      );
    }

    const response = new PreviewOrderResponseDto();
    response.items = previewItems;
    response.translations = orderTranslations;
    response.availableItemsCount = availableCount;
    response.unavailableItemsCount = unavailableCount;
    response.allItemsAvailable = unavailableCount === 0;
    response.previewedAt = new Date();

    return response;
  }
}
