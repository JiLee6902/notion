import { ApiHideProperty, ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { Glossary, GlossaryTranslation } from '@watch/database';
import {
  ApiStringProperty,
  generateExampleForTranslations,
  RequestPaging,
} from '@watch/common';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';

export class GlossaryTranslationDto {
  @ApiProperty({
    description: 'Title of the glossary term in this language',
    required: true,
    maxLength: 500,
  })
  title: string;

  @ApiProperty({
    description: 'Description of the glossary term in this language',
    required: true,
  })
  description: string;

  @ApiProperty({
    description: 'Check if the glossary is active',
    required: true,
  })
  active: boolean;

  @ApiProperty({
    description: 'Creation date of the glossary',
    required: true,
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date of the glossary',
    required: true,
  })
  updatedAt: Date;

  @ApiProperty({
    description: 'User who created the glossary',
    required: true,
  })
  createdBy: string;

  @ApiProperty({
    description: 'User who last updated the glossary',
    required: true,
  })
  updatedBy: string;

  static fromEntity(entity: GlossaryTranslation): GlossaryTranslationDto {
    // Use direct property assignment instead of Object.assign for better performance
    const dto = new GlossaryTranslationDto();
    dto.title = entity.title;
    dto.description = entity.description;
    dto.active = entity.active;
    dto.createdAt = entity.createdAt;
    dto.updatedAt = entity.updatedAt;
    dto.createdBy = entity.createdBy;
    dto.updatedBy = entity.updatedBy;
    return dto;
  }
}

export class GlossaryDto {
  @ApiProperty({
    description: 'ID of the glossary',
    required: true,
    type: String,
  })
  id!: string;

  @ApiProperty({
    description: 'Translations of the glossary',
    type: 'object',
    additionalProperties: { $ref: getSchemaPath(GlossaryTranslationDto) },
    example: generateExampleForTranslations(GlossaryTranslationDto),
  })
  translations: Record<string, GlossaryTranslationDto>;

  @ApiProperty({
    description: 'Check if the term is a word of the day',
    required: true,
  })
  isWordOfTheDay: boolean = false;

  @ApiProperty({
    description: 'Whether the glossary is bookmarked by the current user',
    required: false,
  })
  isBookmarked?: boolean;

  @ApiProperty({
    description: 'Check if the glossary is active',
    required: true,
  })
  active: boolean;

  @ApiProperty({
    description: 'Creation date of the glossary',
    required: true,
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Last update date of the glossary',
    required: true,
  })
  updatedAt: Date;

  constructor(entity: Glossary) {
    // Direct property assignment for better performance
    this.id = entity.id;
    this.isWordOfTheDay = entity.isWordOfTheDay;
    this.active = entity.active;
    this.createdAt = entity.createdAt;
    this.updatedAt = entity.updatedAt;

    // Initialize translations object
    this.translations = {};

    // Process translations if they exist
    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        this.translations[t.language] = GlossaryTranslationDto.fromEntity(t);
      }
    }
  }

  /**
   * Helper method to create a translation DTO from a translation object
   */
  private static createTranslationDto(
    translation: any,
  ): GlossaryTranslationDto {
    if (translation instanceof GlossaryTranslation) {
      return GlossaryTranslationDto.fromEntity(translation);
    }

    // Create translation DTO directly for better performance
    const translationDto = new GlossaryTranslationDto();
    translationDto.title = translation.title;
    translationDto.description = translation.description;
    translationDto.active = translation.active;
    translationDto.createdAt = translation.createdAt;
    translationDto.updatedAt = translation.updatedAt;
    translationDto.createdBy = translation.createdBy;
    translationDto.updatedBy = translation.updatedBy;

    return translationDto;
  }

  static fromEntity(entity: Glossary, isBookmarked: boolean): GlossaryDto {
    // Create a new GlossaryDto instance with the entity
    // The constructor will handle basic property assignment and array translations
    const dto = new GlossaryDto(entity);
    // Set the isBookmarked property if provided
    if (isBookmarked !== undefined) {
      dto.isBookmarked = isBookmarked;
    }

    // If entity doesn't have translations or they're already in array format,
    // the constructor has already handled them correctly
    if (!entity.translations || Array.isArray(entity.translations)) {
      return dto;
    }

    // Handle case where translations are in object format (from flattenDeepTranslations)
    // This is a fallback for backward compatibility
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

export class BookmarkGlossaryDto {
  @ApiProperty({ description: 'The ID of the glossary to bookmark' })
  glossaryId: string;
}

export class GlossaryBookmarkResponseDto {
  @ApiProperty({ description: 'Whether the operation was successful' })
  success: boolean;

  @ApiProperty({ description: 'The ID of the glossary' })
  glossaryId: string;

  @ApiProperty({ description: 'Whether the glossary is now bookmarked' })
  isBookmarked: boolean;

  static create(
    glossaryId: string,
    isBookmarked: boolean,
  ): GlossaryBookmarkResponseDto {
    const dto = new GlossaryBookmarkResponseDto();
    dto.success = true;
    dto.glossaryId = glossaryId;
    dto.isBookmarked = isBookmarked;
    return dto;
  }
}

export class FilterGlossaryRequest extends RequestPaging {
  @ApiStringProperty({
    description: 'Search keyword',
    required: false,
  })
  @Transform(({ value }) => (value ? value.trim() : value))
  keyword?: string;

  @ApiHideProperty()
  currentUserId?: string;

  @ApiProperty({
    description: 'Filter type for the search',
    required: false,
    enum: ['prefix', 'default'],
    default: 'default',
    example: 'default',
  })
  @IsEnum(['prefix', 'default'])
  @IsOptional()
  filterType?: 'prefix' | 'default' = 'default';
}
