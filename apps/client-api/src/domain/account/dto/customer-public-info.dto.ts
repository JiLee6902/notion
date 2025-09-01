import { ApiProperty } from '@nestjs/swagger';
import { FavoriteErasOfWatchMaking } from '@watch/database/entities/enums/favorite-eras-of-watchmaking.enum';
import { FavoriteStyles } from '@watch/database/entities/enums/favorite-styles.enum';
import { IsTranslationMap, Language } from '@watch/common';
import { CustomerPublicInfo } from '@watch/database';
import { CustomerPublicInfoTranlation } from '@watch/database/entities/customer-public-info-tranlation.entity';
import { IsArray, IsOptional, IsString } from 'class-validator';

export class CustomerPublicInfoTranslationDto {
  @ApiProperty({
    description: 'Locations (localized) as value-label list',
    required: false,
    isArray: true,
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  locations?: string[];

  @ApiProperty({ description: 'Occupation (localized)', required: false })
  occupation?: string;

  @ApiProperty({
    description: 'Pastimes and passions (localized)',
    required: false,
    isArray: true,
  })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  pastimeAndPassion?: string[];

  @ApiProperty({ description: 'Favorite Era', required: false })
  favoriteEra?: string;

  @ApiProperty({ description: 'The Grail?', required: false })
  grail?: string;

  @ApiProperty({
    description: 'One Pick from the Collection',
    required: false,
  })
  onePickFromTheCollection?: string;

  @ApiProperty({ description: 'Horological hot take', required: false })
  horologicalHotTake?: string;

  static fromEntity(
    t: CustomerPublicInfoTranlation,
  ): CustomerPublicInfoTranslationDto {
    const dto = new CustomerPublicInfoTranslationDto();
    dto.locations = t.locations;
    dto.occupation = t.occupation;
    dto.pastimeAndPassion = t.pastimeAndPassion;
    dto.favoriteEra = t.favoriteEra;
    dto.grail = t.grail;
    dto.onePickFromTheCollection = t.onePickFromTheCollection;
    dto.horologicalHotTake = t.horologicalHotTake;
    return dto;
  }
}

/**
 * DTO for customer public information response
 */
export class CustomerPublicInfoDto {
  @ApiProperty({
    description: 'Customer ID',
    example: '123e4567-e89b-12d3-a456-426614174001',
  })
  customerId: string;

  @ApiProperty({
    description: 'Instagram profile URL',
    example: 'https://instagram.com/username',
    required: false,
  })
  instagramUrl?: string;

  @ApiProperty({
    description: 'Avatar URL',
    example: 'https://example.com/avatar.jpg',
    required: false,
  })
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @ApiProperty({
    description: 'Wrist circumference in cm',
    example: 17.5,
    required: false,
  })
  wristCircumference?: number;

  @ApiProperty({
    description: 'Unit of wrist circumference measurement',
    example: 'cm',
    required: false,
  })
  wristCircumferenceUnit: string;

  @ApiProperty({
    description: 'Preferred watch case size range',
    example: { from: 36, to: 42 },
    required: false,
  })
  preferredCaseSize?: { from: number; to: number };

  @ApiProperty({
    description: 'Favorite eras of watchmaking',
    enum: FavoriteErasOfWatchMaking,
    isArray: true,
    example: [
      FavoriteErasOfWatchMaking.Y2020s,
      FavoriteErasOfWatchMaking.Y1990s,
    ],
    required: false,
  })
  favoriteErasOfWatchMaking?: FavoriteErasOfWatchMaking[];

  @ApiProperty({
    description: 'Favorite watch styles',
    enum: FavoriteStyles,
    isArray: true,
    example: ['Diver', 'Sports'],
    required: false,
  })
  favoriteStyles?: FavoriteStyles[];

  @IsTranslationMap(CustomerPublicInfoTranslationDto, {
    description:
      'Translations for different languages (patch update supported)',
    message: 'translations contains invalid data',
  })
  translations?: { [language in Language]?: CustomerPublicInfoTranslationDto };

  static fromEntity(entity: CustomerPublicInfo): CustomerPublicInfoDto {
    const dto = new CustomerPublicInfoDto();
    dto.instagramUrl = entity.instagramUrl;
    dto.avatarUrl = entity.avatarUrl;
    dto.wristCircumference = entity.wristCircumference;
    dto.wristCircumferenceUnit = entity.wristCircumferenceUnit;
    dto.preferredCaseSize = entity.preferredCaseSize;
    dto.favoriteErasOfWatchMaking = entity.favoriteErasOfWatchMaking;
    dto.favoriteStyles = entity.favoriteStyles;

    // Handle translations
    if (entity.translations) {
      dto.translations = {};
      for (const translation of entity.translations) {
        const lang = translation.language as Language;
        if (!dto.translations[lang]) {
          dto.translations[lang] = new CustomerPublicInfoTranslationDto();
        }
        Object.assign(dto.translations[lang], translation);
      }
    }

    return dto;
  }
}
