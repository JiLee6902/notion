import {
  ApiStringProperty,
  generateExampleForTranslations,
  IsNumberCustom,
  IsStringCustom,
  RequestPaging,
} from '@watch/common';
import { ApiHideProperty, ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { Profile } from '@watch/database';
import { Transform } from 'class-transformer';
import { ProfileTranslation } from '@watch/database/entities/profile-translation.entity';
import { IsOptional } from 'class-validator';

export class ProfileTranslationPublicDto {
  @ApiProperty({ description: 'Profile Name' })
  name: string;

  @ApiProperty({ description: 'Profile Content', minLength: 3 })
  content: string;

  @ApiProperty({ description: 'Profile Price' })
  price: number;

  @ApiProperty({ description: 'Profile Price Currency' })
  priceCurrency?: string;

  @ApiProperty({ description: 'location_of_headquarters', required: false })
  @IsStringCustom({ required: false, maxLength: 500 })
  @IsOptional()
  locationOfHeadquarters?: string;

  @ApiProperty({ description: 'year', required: false })
  @IsStringCustom({ required: false })
  @IsOptional()
  year?: string;

  @ApiProperty({ description: 'parent_company', required: false })
  @IsStringCustom({ required: false })
  @IsOptional()
  parentCompany?: string;

  @ApiProperty({ description: 'thumbnail_caption', required: false })
  @IsStringCustom({ required: false })
  @IsOptional()
  thumbnailCaption?: string;
  @ApiProperty({ description: 'Company Name' })
  companyName: string;

  @ApiProperty({ description: 'Company Pronunciation', required: false })
  companyPhoneticPronunciation?: string;

  @ApiProperty({
    description: 'Company IPA Phonetic Pronunciation',
    required: false,
  })
  companyIpaPronunciation?: string;

  @ApiProperty({ description: 'Company What The Name Means', required: false })
  companyWhatTheNameMeans?: string;

  @ApiProperty({ description: 'Company Also Known As', required: false })
  companyAlsoKnownAs?: string;

  @ApiProperty({ description: 'Company Founders', required: false })
  companyFounders?: string;

  @ApiProperty({ description: 'Company Founded', required: false })
  companyFounded?: string;

  @ApiProperty({ description: 'Company Currently Based In', required: false })
  companyCurrentlyBasedIn?: string;

  @ApiProperty({ description: 'Company Years Of Existence', required: false })
  companyYearsOfExistence?: string;

  @ApiProperty({ description: 'Company Watches Made In', required: false })
  companyWatchesMadeIn?: string;

  @ApiProperty({ description: 'Company Status', required: false })
  companyStatus?: string;

  @ApiProperty({
    description: 'Company Owner Or Parent Company',
    required: false,
  })
  companyOwnerOrParentCompany?: string;

  @ApiProperty({
    description: 'Company Previous Owner',
    required: false,
  })
  companyPreviousOwner?: string;

  static fromEntity(entity: ProfileTranslation): ProfileTranslationPublicDto {
    const dto = new ProfileTranslationPublicDto();
    dto.name = entity.name;
    dto.price = entity.price;
    dto.priceCurrency = entity.priceCurrency;
    dto.locationOfHeadquarters = entity.locationOfHeadquarters;
    dto.year = entity.year;
    dto.parentCompany = entity.parentCompany;
    dto.thumbnailCaption = entity.thumbnailCaption;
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
    this.thumbnailUrl = entity.thumbnailUrl;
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
    translationDto.price = translation.price;
    translationDto.priceCurrency = translation.priceCurrency;
    translationDto.locationOfHeadquarters = translation.locationOfHeadquarters;
    translationDto.year = translation.year;
    translationDto.parentCompany = translation.parentCompany;
    translationDto.thumbnailCaption = translation.thumbnailCaption;

    return translationDto;
  }

  static fromEntity(entity: Profile, isPurchased: boolean): ProfilePublicDto {
    // Create a new ProfileDto instance with the entity
    const dto = new ProfilePublicDto(entity);

    // Set the isBookmarked property if provided
    if (isPurchased !== undefined) {
      dto.isPurchased = isPurchased;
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

export class FilterProfileRequest extends RequestPaging {
  @ApiProperty({
    description: 'Search keyword',
    required: false,
  })
  @IsStringCustom({
    required: false,
  })
  @Transform(({ value }) => (value ? value.trim() : value))
  keyword: string | null = null;

  @ApiHideProperty()
  currentUserId?: string;
}
