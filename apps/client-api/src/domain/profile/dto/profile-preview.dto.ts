import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { generateExample, generateExampleForTranslations } from '@watch/common';
import { ProfileTranslation } from '@watch/database';
import { ProfileTranslationWappen } from '@watch/database/entities/profile-translation-wappen.entity';
import { Type } from 'class-transformer';
import { IsString, ValidateNested } from 'class-validator';

export class ProfileTranslationPreviewWappenDto {
  @ApiProperty({ description: 'ID', maxLength: 500, example: 'ID' })
  @IsString()
  id: string;

  @ApiProperty({ description: 'Action', maxLength: 500, example: 'Action' })
  @IsString()
  action: string;

  @ApiProperty({
    description: 'City Name',
    maxLength: 500,
    example: 'City Name',
  })
  @IsString()
  cityName: string;

  @ApiProperty({
    description: 'Thumbnail URL',
    required: false,
    maxLength: 255,
    example: 'https://example.com/image.jpg',
  })
  @IsString()
  thumbnailUrl?: string;

  static fromEntity(
    entity: ProfileTranslationWappen,
  ): ProfileTranslationPreviewWappenDto {
    const dto = new ProfileTranslationPreviewWappenDto();
    dto.id = entity.id;
    dto.action = entity.action;
    dto.cityName = entity.cityName;
    dto.thumbnailUrl = entity.thumbnailUrl;
    return dto;
  }
}

export class ProfileTranslationPreviewDto {
  @ApiProperty({ description: 'ID', maxLength: 500, example: 'ID' })
  @IsString()
  id: string;

  @ApiProperty({ description: 'Profile Name' })
  name: string;

  @ApiProperty({ description: 'Profile Price' })
  price: number;

  @ApiProperty({ description: 'Profile Price Currency' })
  priceCurrency?: string;

  @ApiProperty({ description: 'location_of_headquarters' })
  locationOfHeadquarters?: string;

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

  @ApiProperty({
    description: 'Wappen items (1-3 items)',
    required: true,
    type: [ProfileTranslationPreviewWappenDto],
    example: [generateExample(ProfileTranslationPreviewWappenDto)],
  })
  @Type(() => ProfileTranslationPreviewWappenDto)
  @ValidateNested({ each: true })
  wappen: ProfileTranslationPreviewWappenDto[];

  static fromEntity(entity: ProfileTranslation): ProfileTranslationPreviewDto {
    const dto = new ProfileTranslationPreviewDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.price = entity.price;
    dto.priceCurrency = entity.priceCurrency;
    dto.locationOfHeadquarters = entity.locationOfHeadquarters;

    // Map company fields
    dto.companyName = entity.companyName;
    dto.companyPhoneticPronunciation = entity.companyPhoneticPronunciation;
    dto.companyIpaPronunciation = entity.companyIpaPronunciation;
    dto.companyWhatTheNameMeans = entity.companyWhatTheNameMeans;
    dto.companyAlsoKnownAs = entity.companyAlsoKnownAs;
    dto.companyFounders = entity.companyFounders;
    dto.companyFounded = entity.companyFounded;
    dto.companyCurrentlyBasedIn = entity.companyCurrentlyBasedIn;
    dto.companyYearsOfExistence = entity.companyYearsOfExistence;
    dto.companyWatchesMadeIn = entity.companyWatchesMadeIn;
    dto.companyStatus = entity.companyStatus;
    dto.companyOwnerOrParentCompany = entity.companyOwnerOrParentCompany;
    dto.companyPreviousOwner = entity.companyPreviousOwner;

    // Map child entities
    dto.wappen = Array.isArray(entity.wappen)
      ? entity.wappen.map((item) =>
          ProfileTranslationPreviewWappenDto.fromEntity(item),
        )
      : [];

    return dto;
  }
}

export class ProfilePreviewResponse {
  @ApiProperty({ description: 'Profile ID' })
  id: string;

  @ApiProperty({
    description: 'Translations of the profile',
    type: 'object',
    additionalProperties: { $ref: getSchemaPath(ProfileTranslationPreviewDto) },
    example: generateExampleForTranslations(ProfileTranslationPreviewDto),
  })
  translations: Record<string, ProfileTranslationPreviewDto>;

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
    this.createdBy = entity.createdby;
    this.updatedBy = entity.updatedby;
    this.isPurchased = entity.ispurchased || false;

    // Initialize translations object
    this.translations = {};

    // Process translations if they exist
    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        this.translations[t.language] =
          ProfileTranslationPreviewDto.fromEntity(t);
      }
    }
  }

  /**
   * Helper method to create a translation DTO from a translation object
   */
  private static createTranslationDto(
    translation: any,
  ): ProfileTranslationPreviewDto {
    if (translation instanceof ProfileTranslation) {
      return ProfileTranslationPreviewDto.fromEntity(translation);
    }

    // Create translation DTO directly for better performance
    const translationDto = new ProfileTranslationPreviewDto();
    translationDto.id = translation.id;
    translationDto.name = translation.name;
    translationDto.price = translation.price;
    translationDto.priceCurrency = translation.priceCurrency;
    translationDto.locationOfHeadquarters = translation.locationOfHeadquarters;

    // Map company fields
    translationDto.companyName = translation.companyName;
    translationDto.companyPhoneticPronunciation =
      translation.companyPhoneticPronunciation;
    translationDto.companyIpaPronunciation =
      translation.companyIpaPronunciation;
    translationDto.companyWhatTheNameMeans =
      translation.companyWhatTheNameMeans;
    translationDto.companyAlsoKnownAs = translation.companyAlsoKnownAs;
    translationDto.companyFounders = translation.companyFounders;
    translationDto.companyFounded = translation.companyFounded;
    translationDto.companyCurrentlyBasedIn =
      translation.companyCurrentlyBasedIn;
    translationDto.companyYearsOfExistence =
      translation.companyYearsOfExistence;
    translationDto.companyWatchesMadeIn = translation.companyWatchesMadeIn;
    translationDto.companyStatus = translation.companyStatus;
    translationDto.companyOwnerOrParentCompany =
      translation.companyOwnerOrParentCompany;
    translationDto.companyPreviousOwner = translation.companyPreviousOwner;

    return translationDto;
  }

  static fromRawEntity(entity: any): ProfilePreviewResponse {
    // Create a new ProfileDto instance with the entity
    const dto = new ProfilePreviewResponse(entity);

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
