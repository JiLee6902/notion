import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import {
  generateExampleForTranslations,
  Language,
  ValueLabelResponse,
} from '@watch/common';
import { CateProduct } from '@watch/common/enum/product.enum';

export class ProductTranslationPageDto {
  @ApiProperty({
    description: 'Name of the product in this language',
  })
  name: string;

  @ApiProperty({
    description: 'About this piece of the product',
    required: false,
  })
  aboutThisPiece?: string;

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
    description: 'Check if the product translation is active',
  })
  active: boolean;

  @ApiProperty({
    description: 'Creation date of the product translation',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date of the product translation',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'User who created the product translation',
  })
  createdBy: string;

  @ApiProperty({
    description: 'User who last updated the product translation',
  })
  updatedBy: string;

  static fromEntity(entity: any): ProductTranslationPageDto {
    const dto = new ProductTranslationPageDto();
    dto.name = entity.name;
    dto.aboutThisPiece = entity.aboutThisPiece;
    dto.language = entity.language;
    dto.price = entity.price;
    dto.priceCurrency = entity.priceCurrency;
    dto.active = entity.active;
    dto.createdAt = entity.createdAt;
    dto.updatedAt = entity.updatedAt;
    dto.createdBy = entity.createdBy;
    dto.updatedBy = entity.updatedBy;
    return dto;
  }
}

export class ProductPageDto {
  @ApiProperty({
    description: 'ID of the product',
  })
  id!: string;

  @ApiProperty({
    description: 'Product image URLs',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        url: { type: 'string' },
      },
    },
  })
  productImageUrls?: { url: string }[];

  @ApiProperty({
    description: 'Is product picked',
    type: 'boolean',
  })
  isPicked?: boolean;

  @ApiProperty({
    description: 'Cate product',
    example: {
      value: CateProduct.ART,
      label: CateProduct.ART,
    },
  })
  category?: ValueLabelResponse;

  @ApiProperty({
    description: 'Translations of the product',
    type: 'object',
    additionalProperties: {
      $ref: getSchemaPath(ProductTranslationPageDto),
    },
    example: generateExampleForTranslations(ProductTranslationPageDto),
  })
  translations: Record<string, ProductTranslationPageDto>;

  @ApiProperty({
    description: 'Check if the product is active',
  })
  active: boolean;

  @ApiProperty({
    description: 'Creation date of the product',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date of the product',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'User who created the product',
  })
  createdBy: string;

  @ApiProperty({
    description: 'User who last updated the product',
  })
  updatedBy: string;

  constructor(entity: any) {
    this.id = entity.id;
    this.productImageUrls = entity.productimageurls;
    this.category = ValueLabelResponse.from(entity.category, entity.category);
    this.isPicked = entity.ispicked;
    this.active = entity.active;
    this.createdAt = entity.createdat;
    this.updatedAt = entity.updatedat;

    this.translations = {};

    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        this.translations[t.language] = ProductTranslationPageDto.fromEntity(t);
      }
    }
  }

  static fromEntity(entity: any): ProductPageDto {
    return new ProductPageDto(entity);
  }
}
