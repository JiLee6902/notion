import { ApiHideProperty, ApiProperty, getSchemaPath } from '@nestjs/swagger';
import {
  ApiStringProperty,
  generateExampleForTranslations,
  Language,
  RequestPaging,
  ValueLabelResponse,
} from '@watch/common';
import { CateProduct } from '@watch/common/enum/product.enum';
import { Product, ProductTranslation } from '@watch/database';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';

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

export class ProductTranslationDto {
  @ApiProperty({
    description: 'Name of the product in this language',
  })
  name: string;

  @ApiProperty({
    description: 'Manufacturer name of the product',
  })
  manufacturerName?: string;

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
    description: 'Specification of the product',
  })
  specification?: string;

  @ApiProperty({
    description: 'About this piece information',
  })
  aboutThisPiece?: string;

  @ApiProperty({
    description: 'Condition report of the product',
  })
  conditionReport?: string;

  @ApiProperty({
    description: 'Additional notes about the product',
  })
  additionalNotes?: string;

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

  static fromEntity(entity: ProductTranslation): ProductTranslationDto {
    const dto = new ProductTranslationDto();
    dto.name = entity.name;
    dto.manufacturerName = entity.manufacturerName;
    dto.language = entity.language;
    dto.price = entity.price;
    dto.priceCurrency = entity.priceCurrency;
    dto.specification = entity.specification;
    dto.aboutThisPiece = entity.aboutThisPiece;
    dto.conditionReport = entity.conditionReport;
    dto.additionalNotes = entity.additionalNotes;
    dto.active = entity.active;
    dto.createdAt = entity.createdAt;
    dto.updatedAt = entity.updatedAt;
    dto.createdBy = entity.createdBy;
    dto.updatedBy = entity.updatedBy;
    return dto;
  }
}

export class ProductDto {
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
    description: 'Specification view URLs',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        url: { type: 'string' },
      },
    },
  })
  specificationViewUrls?: { url: string }[];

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
    description: 'Article information',
    required: false,
    example: {
      value: 'Article ID',
      label: 'Article Name',
    },
  })
  @IsOptional()
  article?: ValueLabelResponse;

  @ApiProperty({
    description: 'Translations of the product',
    type: 'object',
    additionalProperties: {
      $ref: getSchemaPath(ProductTranslationDto),
    },
    example: generateExampleForTranslations(ProductTranslationDto),
  })
  translations: Record<string, ProductTranslationDto>;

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

  constructor(entity: Product) {
    this.id = entity.id;
    this.productImageUrls = entity.productImageUrls;
    this.specificationViewUrls = entity.specificationViewUrls;
    this.isPicked = entity.isPicked;
    this.category = ValueLabelResponse.from(entity.category, entity.category);
    this.active = entity.active;
    this.createdAt = entity.createdAt;
    this.updatedAt = entity.updatedAt;
    this.createdBy = entity.createdBy;
    this.updatedBy = entity.updatedBy;

    if (entity.article) {
      this.article = ValueLabelResponse.from(entity.article.id, '');
    }

    this.translations = {};

    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        this.translations[t.language] = ProductTranslationDto.fromEntity(t);
      }
    }
  }

  private static createTranslationDto(translation: any): ProductTranslationDto {
    if (translation instanceof ProductTranslation) {
      return ProductTranslationDto.fromEntity(translation);
    }

    const translationDto = new ProductTranslationDto();
    translationDto.name = translation.name;
    translationDto.manufacturerName = translation.manufacturerName;
    translationDto.language = translation.language;
    translationDto.price = translation.price;
    translationDto.priceCurrency = translation.priceCurrency;
    translationDto.specification = translation.specification;
    translationDto.aboutThisPiece = translation.aboutThisPiece;
    translationDto.conditionReport = translation.conditionReport;
    translationDto.additionalNotes = translation.additionalNotes;
    translationDto.active = translation.active;
    translationDto.createdAt = translation.createdAt;
    translationDto.updatedAt = translation.updatedAt;
    translationDto.createdBy = translation.createdBy;
    translationDto.updatedBy = translation.updatedBy;

    return translationDto;
  }

  static fromEntity(entity: Product): ProductDto {
    const dto = new ProductDto(entity);

    if (!entity.translations || Array.isArray(entity.translations)) {
      return dto;
    }

    dto.translations = {};
    const translationsObj = entity.translations as Record<string, any>;
    for (const lang in translationsObj) {
      if (Object.prototype.hasOwnProperty.call(translationsObj, lang)) {
        dto.translations[lang] = this.createTranslationDto(
          translationsObj[lang],
        );
      }
    }

    return dto;
  }
}

export enum FilterProductType {
  ALL = 'all',
  NEW = 'new',
  PICKED = 'picked',
}

export class FilterProductRequest extends RequestPaging {
  @ApiStringProperty({
    description: 'Search keyword',
    required: false,
  })
  @Transform(({ value }) => (value ? value.trim() : value))
  keyword?: string;

  @ApiProperty({
    description: 'Cate product',
    enum: CateProduct,
    example: CateProduct.ART,
    required: false,
  })
  @IsEnum(CateProduct)
  @IsOptional()
  category?: string;

  @ApiProperty({
    description: 'Filter type for products',
    enum: FilterProductType,
    required: false,
  })
  @IsEnum(FilterProductType)
  @IsOptional()
  filterType: FilterProductType = FilterProductType.ALL;

  @ApiProperty({
    description: 'Check if the product is picked',
    type: 'boolean',
    required: false,
  })
  @ApiHideProperty()
  isPicked?: boolean;
}
