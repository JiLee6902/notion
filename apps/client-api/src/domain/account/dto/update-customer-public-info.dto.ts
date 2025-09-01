import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import {
  IsArray,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { FavoriteErasOfWatchMaking } from '@watch/database/entities/enums/favorite-eras-of-watchmaking.enum';
import { FavoriteStyles } from '@watch/database/entities/enums/favorite-styles.enum';
import { IsTranslationMap, Language } from '@watch/common';

export class UpdateCustomerPublicInfoTranslationRequest {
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
}

/**
 * DTO for preferred case size range
 */
export class PreferredCaseSizeDto {
  @ApiProperty({ description: 'Minimum case size in mm', example: 36 })
  @IsNumber()
  @IsOptional()
  from?: number;

  @ApiProperty({ description: 'Maximum case size in mm', example: 42 })
  @IsNumber()
  @IsOptional()
  to?: number;
}

/**
 * DTO for updating customer public information
 */
export class UpdateCustomerPublicInfoDto {
  @ApiProperty({
    description: 'Customer avatar URL',
    required: false,
    example: 'https://example.com/avatar.jpg',
  })
  @IsString()
  @IsOptional()
  avatarUrl?: string;

  @ApiProperty({
    description: 'Instagram profile URL',
    required: false,
    example: 'https://instagram.com/username',
  })
  @IsOptional()
  instagramUrl?: string;

  @ApiProperty({
    description: 'Wrist circumference in cm',
    required: false,
    example: 17.5,
  })
  @IsNumber()
  @IsOptional()
  wristCircumference?: number;

  @ApiProperty({
    description: 'Unit of wrist circumference measurement',
    example: 'cm',
    required: false,
  })
  @IsOptional()
  wristCircumferenceUnit?: string;

  @ApiProperty({
    description: 'Preferred watch case size range',
    required: false,
    type: PreferredCaseSizeDto,
    example: { from: 36, to: 42 },
  })
  @ValidateNested()
  @Type(() => PreferredCaseSizeDto)
  @IsOptional()
  preferredCaseSize?: PreferredCaseSizeDto;

  @ApiProperty({
    description: 'Favorite eras of watchmaking',
    required: false,
    enum: FavoriteErasOfWatchMaking,
    isArray: true,
  })
  @IsArray()
  @IsEnum(FavoriteErasOfWatchMaking, { each: true })
  @IsOptional()
  favoriteErasOfWatchMaking?: FavoriteErasOfWatchMaking[];

  @ApiProperty({
    description: 'Favorite watch styles',
    required: false,
    enum: FavoriteStyles,
    isArray: true,
  })
  @IsArray()
  @IsEnum(FavoriteStyles, { each: true })
  @IsOptional()
  favoriteStyles?: FavoriteStyles[];

  @IsString()
  @IsOptional()
  @ApiHideProperty()
  customerId?: string;

  @IsTranslationMap(UpdateCustomerPublicInfoTranslationRequest, {
    description:
      'Translations for different languages (patch update supported)',
    message: 'translations contains invalid data',
  })
  translations?: {
    [language in Language]?: UpdateCustomerPublicInfoTranslationRequest;
  };

  toPartial(): Record<string, any> {
    const partial = Object.fromEntries(
      Object.entries(this).filter(([_, value]) => value !== undefined),
    );
    if (this.customerId) {
      partial.customer = { id: this.customerId };
      delete partial.customerId; // Remove customerId from the partial object
    }

    return partial;
  }
}
