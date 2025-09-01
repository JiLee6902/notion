import {
  generateExampleForTranslations,
  IsStringCustom,
  RequestPaging,
} from '@watch/common';
import { ApiHideProperty, ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { Profile } from '@watch/database';
import { Transform } from 'class-transformer';
import { ProfileTranslation } from '@watch/database/entities/profile-translation.entity';

export class ProfileTranslationPublicDto {
  @ApiProperty({ description: 'Profile Name' })
  name: string;

  @ApiProperty({ description: 'Profile Description' })
  description: string;

  @ApiProperty({ description: 'Profile Content', minLength: 3 })
  content: string;

  @ApiProperty({ description: 'Profile Price' })
  price: number;

  @ApiProperty({ description: 'Profile Price Currency' })
  priceCurrency?: string;

  static fromEntity(entity: ProfileTranslation): ProfileTranslationPublicDto {
    const dto = new ProfileTranslationPublicDto();
    dto.name = entity.name;
    dto.price = entity.price;
    dto.priceCurrency = entity.priceCurrency;
    return dto;
  }
}

export class ProfilePublicDto {
  @ApiProperty({ description: 'Profile ID' })
  id: string;

  @ApiProperty({
    description: 'Translations of the profile',
    type: 'object',
    additionalProperties: { $ref: getSchemaPath(ProfileTranslationPublicDto) },
    example: generateExampleForTranslations(ProfileTranslationPublicDto),
  })
  translations: Record<string, ProfileTranslationPublicDto>;

  @ApiProperty({ description: 'Thumbnail URL', required: false })
  thumbnailUrl?: string;

  @ApiProperty({ description: 'Is Purchased', required: false })
  isPurchased?: boolean = false;

  @ApiProperty({ description: 'Is Active', default: true })
  active: boolean;

  @ApiProperty({ description: 'Created At' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated At' })
  updatedAt: Date;

  @ApiProperty({ description: 'Created By' })
  createdBy: string;

  @ApiProperty({ description: 'Updated By' })
  updatedBy: string;

  constructor(entity: any) {
    this.id = entity.id;
    this.active = entity.active;
    this.thumbnailUrl = entity.thumbnailurl;
    this.createdAt = entity.createdat;
    this.updatedAt = entity.updatedat;

    // Initialize translations object
    this.translations = {};

    // Process translations if they exist
    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        this.translations[t.language] =
          ProfileTranslationPublicDto.fromEntity(t);
      }
    }
  }

  /**
   * Helper method to create a translation DTO from a translation object
   */
  private static createTranslationDto(
    translation: any,
  ): ProfileTranslationPublicDto {
    if (translation instanceof ProfileTranslation) {
      return ProfileTranslationPublicDto.fromEntity(translation);
    }

    // Create translation DTO directly for better performance
    const translationDto = new ProfileTranslationPublicDto();
    translationDto.name = translation.name;
    translationDto.description = translation.description;
    translationDto.content = translation.content;
    translationDto.price = translation.price;
    translationDto.priceCurrency = translation.pricecurrency;

    return translationDto;
  }

  static fromRawEntity(entity: any): ProfilePublicDto {
    // Create a new ProfileDto instance with the entity
    const dto = new ProfilePublicDto(entity);

    // Set the isBookmarked property if provided
    if (entity.isPurchased !== undefined) {
      dto.isPurchased = entity.isPurchased;
    }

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
