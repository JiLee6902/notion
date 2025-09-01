import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import {
  generateExampleForTranslations,
  IsStringCustom,
  RequestPaging,
} from '@watch/common';
import { HandbookType } from '@watch/common/enum/handbook-type.enum';
import { HeaderItem } from '@watch/common/utils/payload/request';
import { Handbook } from '@watch/database';
import { HandbookTranslation } from '@watch/database/entities/handbook-translation.entity';
import { Transform } from 'class-transformer';
import { IsEnum } from 'class-validator';

export class HandbookFilterResponseWrapper {
  @ApiProperty({
    description: 'Response code',
    required: true,
    type: Number,
    example: 200,
  })
  code: number;

  @ApiProperty({
    description: 'Results containing handbook objects',
    required: true,
    type: Object,
  })
  results: {
    objects: Record<HandbookType, HandbookFilterResponse | null>;
  };

  constructor() {
    this.code = 200;
    this.results = {
      objects: {} as Record<HandbookType, HandbookFilterResponse | null>,
    };
  }

  static fromHandbooks(
    handbooks: HandbookFilterResponse[],
  ): HandbookFilterResponseWrapper {
    const response = new HandbookFilterResponseWrapper();

    // Initialize all handbook types with null
    Object.values(HandbookType).forEach((type) => {
      response.results.objects[type] = null;
    });

    // Populate with actual handbooks
    handbooks.forEach((handbook) => {
      if (handbook.type) {
        response.results.objects[handbook.type] = handbook;
      }
    });

    return response;
  }
}

export class HandbookTranslationFilterResponse {
  @ApiProperty({
    description: 'Title of the handbook',
    required: true,
    type: String,
  })
  title: string;

  @ApiProperty({
    description: 'Subtitle of the handbook',
    required: true,
    type: String,
  })
  subtitle: string;

  @ApiProperty({
    description: 'URL-friendly slug for the handbook translation',
    required: false,
    type: String,
  })
  slug?: string;

  static fromEntity(
    entity: HandbookTranslation,
  ): HandbookTranslationFilterResponse {
    const dto = new HandbookTranslationFilterResponse();
    dto.title = entity.title;
    dto.subtitle = entity.subtitle;
    dto.slug = entity.slug;
    return dto;
  }
}

export class HandbookFilterResponse {
  @ApiProperty({
    description: 'ID of the handbook',
    required: true,
    type: String,
  })
  id!: string;

  @ApiProperty({
    description: 'Thumbnail URL of the handbook',
    required: false,
  })
  thumbnailUrl?: string;

  @ApiProperty({
    description: 'Type of the handbook',
    required: false,
    enum: HandbookType,
  })
  @IsEnum(HandbookType)
  type?: HandbookType;

  @ApiProperty({
    description: 'Is product picked',
    type: 'boolean',
  })
  isPicked?: boolean;

  @ApiProperty({
    description: 'Translations of the handbook',
    type: 'object',
    additionalProperties: {
      $ref: getSchemaPath(HandbookTranslationFilterResponse),
    },
    example: generateExampleForTranslations(HandbookTranslationFilterResponse),
  })
  translations: Record<string, HandbookTranslationFilterResponse>;

  @ApiProperty({
    description: 'Active status of the handbook',
    required: false,
    type: 'boolean',
  })
  active: boolean;

  @ApiProperty({
    description: 'Created at timestamp',
    required: true,
    type: Date,
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Updated at timestamp',
    required: true,
    type: Date,
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'Created by user ID',
    required: true,
    type: String,
  })
  createdBy: string;

  @ApiProperty({
    description: 'Updated by user ID',
    required: true,
    type: String,
  })
  updatedBy: string;

  constructor(entity: Handbook) {
    this.id = entity.id;
    this.thumbnailUrl = entity.thumbnailUrl;
    this.type = entity.type;
    this.isPicked = entity.isPicked;
    this.active = entity.active;
    this.createdAt = entity.createdAt;
    this.updatedAt = entity.updatedAt;
    this.createdBy = entity.createdBy;
    this.updatedBy = entity.updatedBy;

    // Initialize translations object
    this.translations = {};

    // Process translations if they exist
    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        this.translations[t.language] =
          HandbookTranslationFilterResponse.fromEntity(t);
      }
    }
  }

  /**
   * Helper method to create a translation DTO from a translation object
   */
  private static createTranslationDto(
    translation: any,
  ): HandbookTranslationFilterResponse {
    if (translation instanceof HandbookTranslation) {
      return HandbookTranslationFilterResponse.fromEntity(translation);
    }

    // Create translation DTO directly for better performance
    const translationDto = new HandbookTranslationFilterResponse();
    translationDto.title = translation.title;
    translationDto.subtitle = translation.subtitle;
    translationDto.slug = translation.slug;

    return translationDto;
  }

  static fromEntity(entity: Handbook): HandbookFilterResponse {
    // Create a new HandbookDto instance with the entity
    const dto = new HandbookFilterResponse(entity);

    // If entity doesn't have translations or they're already in array format,
    // the constructor has already handled them correctly
    if (!entity.translations || Array.isArray(entity.translations)) {
      return dto;
    }

    // Handle case where translations are in object format
    dto.translations = {};

    // Use type assertion to tell TypeScript that entity.translations can be a Record<string, any>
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

export class HandbookTranslationDetailDto {
  @ApiProperty({
    description: 'Title of the handbook',
    required: true,
    type: String,
  })
  title: string;

  @ApiProperty({
    description: 'Subtitle of the handbook',
    required: true,
    type: String,
  })
  subtitle: string;

  @ApiProperty({
    description: 'Content of the handbook',
    required: true,
    type: String,
  })
  content: string;

  @ApiProperty({
    description: 'URL-friendly slug for the handbook translation',
    required: false,
    type: String,
  })
  slug?: string;

  @ApiProperty({
    description: 'Headers extracted from the content',
    required: false,
    type: 'array',
    items: {
      type: 'object',
      properties: {
        id: { type: 'string' },
        text: { type: 'string' },
        level: { type: 'number' },
        children: { type: 'array' },
      },
    },
  })
  headers?: HeaderItem[];

  static fromEntity(entity: HandbookTranslation): HandbookTranslationDetailDto {
    const dto = new HandbookTranslationDetailDto();
    dto.title = entity.title;
    dto.subtitle = entity.subtitle;
    dto.content = entity.content;
    dto.slug = entity.slug;
    dto.headers = entity.headers;
    return dto;
  }
}

export class HandbookDetailDto {
  @ApiProperty({
    description: 'ID of the handbook',
    required: true,
    type: String,
  })
  id!: string;

  @ApiProperty({
    description: 'Thumbnail URL of the handbook',
    required: false,
  })
  thumbnailUrl?: string;

  @ApiProperty({
    description: 'Type of the handbook',
    required: false,
    enum: HandbookType,
  })
  @IsEnum(HandbookType)
  type?: HandbookType;

  @ApiProperty({
    description: 'Translations of the handbook',
    type: 'object',
    additionalProperties: { $ref: getSchemaPath(HandbookTranslationDetailDto) },
    example: generateExampleForTranslations(HandbookTranslationDetailDto),
  })
  translations: Record<string, HandbookTranslationDetailDto>;

  @ApiProperty({
    description: 'Active status of the handbook',
    required: false,
    type: 'boolean',
  })
  active: boolean;

  @ApiProperty({
    description: 'Created at timestamp',
    required: true,
    type: Date,
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Updated at timestamp',
    required: true,
    type: Date,
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'Created by user ID',
    required: true,
    type: String,
  })
  createdBy: string;

  @ApiProperty({
    description: 'Updated by user ID',
    required: true,
    type: String,
  })
  updatedBy: string;

  constructor(entity: Handbook) {
    this.id = entity.id;
    this.thumbnailUrl = entity.thumbnailUrl;
    this.type = entity.type;
    this.active = entity.active;
    this.createdAt = entity.createdAt;
    this.updatedAt = entity.updatedAt;
    this.createdBy = entity.createdBy;
    this.updatedBy = entity.updatedBy;

    // Initialize translations object
    this.translations = {};

    // Process translations if they exist
    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        this.translations[t.language] =
          HandbookTranslationDetailDto.fromEntity(t);
      }
    }
  }

  /**
   * Helper method to create a translation DTO from a translation object
   */
  private static createTranslationDto(
    translation: any,
  ): HandbookTranslationDetailDto {
    if (translation instanceof HandbookTranslation) {
      return HandbookTranslationDetailDto.fromEntity(translation);
    }

    // Create translation DTO directly for better performance
    const translationDto = new HandbookTranslationDetailDto();
    translationDto.title = translation.title;
    translationDto.subtitle = translation.subtitle;
    translationDto.content = translation.content;
    translationDto.slug = translation.slug;
    translationDto.headers = translation.headers;

    return translationDto;
  }

  static fromEntity(entity: Handbook): HandbookDetailDto {
    // Create a new HandbookDto instance with the entity
    const dto = new HandbookDetailDto(entity);

    // If entity doesn't have translations or they're already in array format,
    // the constructor has already handled them correctly
    if (!entity.translations || Array.isArray(entity.translations)) {
      return dto;
    }

    // Handle case where translations are in object format
    dto.translations = {};

    // Use type assertion to tell TypeScript that entity.translations can be a Record<string, any>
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

export class FilterHandbookRequest extends RequestPaging {
  @ApiProperty({
    description: 'Search keyword',
    required: false,
  })
  @IsStringCustom({
    required: false,
  })
  @Transform(({ value }) => (value ? value.trim() : value))
  keyword?: string;
}
