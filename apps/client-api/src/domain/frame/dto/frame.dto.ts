import { ApiHideProperty, ApiProperty, getSchemaPath } from '@nestjs/swagger';
import {
  ApiStringProperty,
  generateExampleForTranslations,
  Language,
  RequestPaging,
  ValueLabelResponse,
} from '@watch/common';
import { Frame, FrameTranslation } from '@watch/database';
import { Transform } from 'class-transformer';
import { IsOptional } from 'class-validator';

export class FrameTranslationPageDto {
  @ApiProperty({
    description: 'Name of the frame in this language',
  })
  name: string;

  @ApiProperty({
    description: 'Description of the frame',
    required: false,
  })
  description: string;

  @ApiProperty({
    description: 'Language of the frame translation',
  })
  language: Language;

  @ApiProperty({
    description: 'Price of the frame',
  })
  price?: number;

  @ApiProperty({
    description: 'Price currency of the frame',
  })
  priceCurrency?: string;

  @ApiProperty({
    description: 'Check if the frame translation is active',
  })
  active: boolean;

  @ApiProperty({
    description: 'Creation date of the frame translation',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date of the frame translation',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'User who created the frame translation',
  })
  createdBy: string;

  @ApiProperty({
    description: 'User who last updated the frame translation',
  })
  updatedBy: string;

  static fromEntity(entity: any): FrameTranslationPageDto {
    const dto = new FrameTranslationPageDto();
    dto.name = entity.name;
    dto.description = entity.description;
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

export class FramePageDto {
  @ApiProperty({
    description: 'ID of the frame',
  })
  id!: string;

  @ApiProperty({
    description: 'Frame image URLs',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        url: { type: 'string' },
      },
    },
  })
  frameImageUrls?: { url: string }[];

  @ApiProperty({
    description: 'Unit price of the frame',
    type: 'number',
  })
  unitPrice: number;

  @ApiProperty({
    description: 'Translations of the frame',
    type: 'object',
    additionalProperties: {
      $ref: getSchemaPath(FrameTranslationPageDto),
    },
    example: generateExampleForTranslations(FrameTranslationPageDto),
  })
  translations: Record<string, FrameTranslationPageDto>;

  @ApiProperty({
    description: 'Check if the frame is active',
  })
  active: boolean;

  @ApiProperty({
    description: 'Creation date of the frame',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date of the frame',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'User who created the frame',
  })
  createdBy: string;

  @ApiProperty({
    description: 'User who last updated the frame',
  })
  updatedBy: string;

  constructor(entity: any) {
    this.id = entity.id;
    this.frameImageUrls = entity.frame_image_urls;
    this.unitPrice = entity.unit_price;
    this.active = entity.active;
    this.createdAt = entity.created_at;
    this.updatedAt = entity.updated_at;
    this.createdBy = entity.created_by;
    this.updatedBy = entity.updated_by;

    this.translations = {};

    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        this.translations[t.language] = FrameTranslationPageDto.fromEntity(t);
      }
    }
  }

  static fromEntity(entity: any): FramePageDto {
    return new FramePageDto(entity);
  }
}

export class FrameTranslationDto {
  @ApiProperty({
    description: 'Name of the frame in this language',
  })
  name: string;

  @ApiProperty({
    description: 'Language of the frame translation',
  })
  language: Language;

  @ApiProperty({
    description: 'Price of the frame',
  })
  price?: number;

  @ApiProperty({
    description: 'Price currency of the frame',
  })
  priceCurrency?: string;

  @ApiProperty({
    description: 'Description of the frame',
  })
  description?: string;

  @ApiProperty({
    description: 'Check if the frame translation is active',
  })
  active: boolean;

  @ApiProperty({
    description: 'Creation date of the frame translation',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date of the frame translation',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'User who created the frame translation',
  })
  createdBy: string;

  @ApiProperty({
    description: 'User who last updated the frame translation',
  })
  updatedBy: string;

  static fromEntity(entity: FrameTranslation): FrameTranslationDto {
    const dto = new FrameTranslationDto();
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

export class FrameDto {
  @ApiProperty({
    description: 'ID of the frame',
  })
  id!: string;

  @ApiProperty({
    description: 'Frame image URLs',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        url: { type: 'string' },
      },
    },
  })
  frameImageUrls?: { url: string }[];

  @ApiProperty({
    description: 'Unit price of the frame',
    type: 'number',
  })
  unitPrice: number;

  @ApiProperty({
    description: 'Translations of the frame',
    type: 'object',
    additionalProperties: {
      $ref: getSchemaPath(FrameTranslationDto),
    },
    example: generateExampleForTranslations(FrameTranslationDto),
  })
  translations: Record<string, FrameTranslationDto>;

  @ApiProperty({
    description: 'Check if the frame is active',
  })
  active: boolean;

  @ApiProperty({
    description: 'Creation date of the frame',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date of the frame',
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'User who created the frame',
  })
  createdBy: string;

  @ApiProperty({
    description: 'User who last updated the frame',
  })
  updatedBy: string;

  constructor(entity: Frame) {
    this.id = entity.id;
    this.active = entity.active;
    this.createdAt = entity.createdAt;
    this.updatedAt = entity.updatedAt;
    this.createdBy = entity.createdBy;
    this.updatedBy = entity.updatedBy;

    this.translations = {};

    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        this.translations[t.language] = FrameTranslationDto.fromEntity(t);
      }
    }
  }

  private static createTranslationDto(translation: any): FrameTranslationDto {
    if (translation instanceof FrameTranslation) {
      return FrameTranslationDto.fromEntity(translation);
    }

    const translationDto = new FrameTranslationDto();
    translationDto.name = translation.name;
    translationDto.language = translation.language;
    translationDto.price = translation.price;
    translationDto.priceCurrency = translation.priceCurrency;
    translationDto.description = translation.description;
    translationDto.active = translation.active;
    translationDto.createdAt = translation.createdAt;
    translationDto.updatedAt = translation.updatedAt;
    translationDto.createdBy = translation.createdBy;
    translationDto.updatedBy = translation.updatedBy;

    return translationDto;
  }

  static fromEntity(entity: Frame): FrameDto {
    const dto = new FrameDto(entity);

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

export class FilterFrameRequest extends RequestPaging {
  @ApiStringProperty({
    description: 'Search keyword',
    required: false,
  })
  @Transform(({ value }) => (value ? value.trim() : value))
  keyword?: string;
}
