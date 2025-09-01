import { generateExample, generateExampleForTranslations } from '@watch/common';
import { ApiProperty, getSchemaPath } from '@nestjs/swagger';
import { Profile, ProfileTranslation } from '@watch/database';
import { IsString, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { ProfileTranslationWappen } from '@watch/database/entities/profile-translation-wappen.entity';
import { ProfileTranslationNoteworthyCreation } from '@watch/database/entities/profile-translation-noteworthy-creation.entity';
import { ProfileTranslationAssociatedOrganization } from '@watch/database/entities/profile-translation-associated-organization.entity';
import { ProfileTranslationNoteworthyOwner } from '@watch/database/entities/profile-translation-noteworthy-owner.entity';
import { ProfileTranslationSpecialiesAndCharacteristic } from '@watch/database/entities/profile-translation-specialies-and-characteristic.entity';

export class ProfileTranslationPrivateWappenDto {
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
  ): ProfileTranslationPrivateWappenDto {
    const dto = new ProfileTranslationPrivateWappenDto();
    dto.id = entity.id;
    dto.action = entity.action;
    dto.cityName = entity.cityName;
    dto.thumbnailUrl = entity.thumbnailUrl;
    return dto;
  }
}

export class ProfileTranslationPrivateAssociatedOrganizationDto {
  @ApiProperty({ description: 'ID', maxLength: 500, example: 'ID' })
  @IsString()
  id: string;

  @ApiProperty({ description: 'Title', maxLength: 500, example: 'Title' })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Description',
    maxLength: 500,
    example: 'Description',
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Thumbnail URL',
    required: false,
    maxLength: 255,
    example: 'https://example.com/image.jpg',
  })
  @IsString()
  thumbnailUrl?: string;

  static fromEntity(
    entity: ProfileTranslationAssociatedOrganization,
  ): ProfileTranslationPrivateAssociatedOrganizationDto {
    const dto = new ProfileTranslationPrivateAssociatedOrganizationDto();
    dto.id = entity.id;
    dto.title = entity.title;
    dto.description = entity.description;
    dto.thumbnailUrl = entity.thumbnailUrl;
    return dto;
  }
}

export class ProfileTranslationPrivateNoteworthyCreationDto {
  @ApiProperty({ description: 'ID', maxLength: 500, example: 'ID' })
  @IsString()
  id: string;

  @ApiProperty({ description: 'Title', maxLength: 500, example: 'Title' })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Description',
    maxLength: 500,
    example: 'Description',
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Thumbnail URL',
    required: false,
    maxLength: 255,
    example: 'https://example.com/image.jpg',
  })
  @IsString()
  thumbnailUrl?: string;

  static fromEntity(
    entity: ProfileTranslationNoteworthyCreation,
  ): ProfileTranslationPrivateNoteworthyCreationDto {
    const dto = new ProfileTranslationPrivateNoteworthyCreationDto();
    dto.id = entity.id;
    dto.title = entity.title;
    dto.description = entity.description;
    dto.thumbnailUrl = entity.thumbnailUrl;
    return dto;
  }
}

export class ProfileTranslationPrivateNoteworthyOwnerDto {
  @ApiProperty({ description: 'ID', maxLength: 500, example: 'ID' })
  @IsString()
  id: string;

  @ApiProperty({ description: 'Title', maxLength: 500, example: 'Title' })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Description',
    maxLength: 500,
    example: 'Description',
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Thumbnail URL',
    required: false,
    maxLength: 255,
    example: 'https://example.com/image.jpg',
  })
  @IsString()
  thumbnailUrl?: string;

  static fromEntity(
    entity: ProfileTranslationNoteworthyOwner,
  ): ProfileTranslationPrivateNoteworthyOwnerDto {
    const dto = new ProfileTranslationPrivateNoteworthyOwnerDto();
    dto.id = entity.id;
    dto.title = entity.title;
    dto.description = entity.description;
    dto.thumbnailUrl = entity.thumbnailUrl;
    return dto;
  }
}

export class ProfileTranslationPrivateSpecialiesAndCharacteristicDto {
  @ApiProperty({ description: 'ID', maxLength: 500, example: 'ID' })
  @IsString()
  id: string;

  @ApiProperty({ description: 'Title', maxLength: 500, example: 'Title' })
  @IsString()
  title: string;

  @ApiProperty({
    description: 'Description',
    maxLength: 500,
    example: 'Description',
  })
  @IsString()
  description: string;

  @ApiProperty({
    description: 'Thumbnail URL',
    required: false,
    maxLength: 255,
    example: 'https://example.com/image.jpg',
  })
  @IsString()
  thumbnailUrl?: string;

  static fromEntity(
    entity: ProfileTranslationSpecialiesAndCharacteristic,
  ): ProfileTranslationPrivateSpecialiesAndCharacteristicDto {
    const dto = new ProfileTranslationPrivateSpecialiesAndCharacteristicDto();
    dto.id = entity.id;
    dto.title = entity.title;
    dto.description = entity.description;
    dto.thumbnailUrl = entity.thumbnailUrl;
    return dto;
  }
}

export class ProfileTranslationPrivateDto {
  @ApiProperty({ description: 'ID', maxLength: 500, example: 'ID' })
  @IsString()
  id: string;

  @ApiProperty({ description: 'Profile Name' })
  name: string;

  @ApiProperty({ description: 'Profile Content', minLength: 3 })
  content: string;

  @ApiProperty({ description: 'Profile Price' })
  price: number;

  @ApiProperty({ description: 'Profile Price Currency' })
  priceCurrency?: string;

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
    description: 'Company Introduction',
    required: false,
  })
  companyIntroduction: string;

  @ApiProperty({
    description: 'Detail Info Logo And Symbol',
    required: false,
  })
  detailInfoLogoAndSymbol: string;

  @ApiProperty({
    description: 'Detail Info Logo And Symbol Image URL',
    required: false,
  })
  detailInfoLogoAndSymbolImageUrl: string;

  @ApiProperty({
    description: 'Detail Info Introduction',
    required: false,
  })
  detailInfoIntroduction: string;

  @ApiProperty({
    description: 'Further Info History',
    required: false,
  })
  furtherInfoHistory: string;

  @ApiProperty({
    description: 'Further Info Source And Acknowledgement',
    required: false,
  })
  furtherInfoSourceAndAcknowledgement: string;

  @ApiProperty({
    description: 'Further Info Further Reading',
    required: false,
  })
  furtherInfoReading: string;

  @ApiProperty({
    description: 'Wappen items (1-3 items)',
    required: true,
    type: [ProfileTranslationPrivateWappenDto],
    example: [generateExample(ProfileTranslationPrivateWappenDto)],
  })
  @Type(() => ProfileTranslationPrivateWappenDto)
  @ValidateNested({ each: true })
  wappen: ProfileTranslationPrivateWappenDto[];

  @ApiProperty({
    description: 'Associated Organization items (minimum 1 item)',
    required: true,
    type: [ProfileTranslationPrivateAssociatedOrganizationDto],
    example: [
      generateExample(ProfileTranslationPrivateAssociatedOrganizationDto),
    ],
  })
  @Type(() => ProfileTranslationPrivateAssociatedOrganizationDto)
  @ValidateNested({ each: true })
  associatedOrganization: ProfileTranslationPrivateAssociatedOrganizationDto[];

  @ApiProperty({
    description: 'Noteworthy Creation items (minimum 1 item)',
    required: true,
    type: [ProfileTranslationPrivateNoteworthyCreationDto],
    example: [generateExample(ProfileTranslationPrivateNoteworthyCreationDto)],
  })
  @Type(() => ProfileTranslationPrivateNoteworthyCreationDto)
  @ValidateNested({ each: true })
  noteworthyCreation: ProfileTranslationPrivateNoteworthyCreationDto[];

  @ApiProperty({
    description: 'Noteworthy Owner items (minimum 1 item)',
    required: true,
    type: [ProfileTranslationPrivateNoteworthyOwnerDto],
    example: [generateExample(ProfileTranslationPrivateNoteworthyOwnerDto)],
  })
  @Type(() => ProfileTranslationPrivateNoteworthyOwnerDto)
  @ValidateNested({ each: true })
  noteworthyOwner: ProfileTranslationPrivateNoteworthyOwnerDto[];

  @ApiProperty({
    description: 'Specialies And Characteristic items (minimum 1 item)',
    required: true,
    type: [ProfileTranslationPrivateSpecialiesAndCharacteristicDto],
    example: [
      generateExample(ProfileTranslationPrivateSpecialiesAndCharacteristicDto),
    ],
  })
  @Type(() => ProfileTranslationPrivateSpecialiesAndCharacteristicDto)
  @ValidateNested({ each: true })
  specialiesAndCharacteristic: ProfileTranslationPrivateSpecialiesAndCharacteristicDto[];

  static fromEntity(entity: ProfileTranslation): ProfileTranslationPrivateDto {
    const dto = new ProfileTranslationPrivateDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.price = entity.price;
    dto.priceCurrency = entity.priceCurrency;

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
    dto.companyIntroduction = entity.companyIntroduction;

    dto.detailInfoLogoAndSymbol = entity.detailInfoLogoAndSymbol;
    dto.detailInfoLogoAndSymbolImageUrl =
      entity.detailInfoLogoAndSymbolImageUrl;
    dto.detailInfoIntroduction = entity.detailInfoIntroduction;

    dto.furtherInfoHistory = entity.furtherInfoHistory;
    dto.furtherInfoSourceAndAcknowledgement =
      entity.furtherInfoSourceAndAcknowledgement;
    dto.furtherInfoReading = entity.furtherInfoReading;

    // Map child entities
    dto.wappen = Array.isArray(entity.wappen)
      ? entity.wappen.map((item) =>
          ProfileTranslationPrivateWappenDto.fromEntity(item),
        )
      : [];

    dto.associatedOrganization = Array.isArray(entity.associatedOrganization)
      ? entity.associatedOrganization.map((item) =>
          ProfileTranslationPrivateAssociatedOrganizationDto.fromEntity(item),
        )
      : [];

    dto.noteworthyCreation = Array.isArray(entity.noteworthyCreation)
      ? entity.noteworthyCreation.map((item) =>
          ProfileTranslationPrivateNoteworthyCreationDto.fromEntity(item),
        )
      : [];

    dto.noteworthyOwner = Array.isArray(entity.noteworthyOwner)
      ? entity.noteworthyOwner.map((item) =>
          ProfileTranslationPrivateNoteworthyOwnerDto.fromEntity(item),
        )
      : [];

    dto.specialiesAndCharacteristic = Array.isArray(
      entity.specialiesAndCharacteristic,
    )
      ? entity.specialiesAndCharacteristic.map((item) =>
          ProfileTranslationPrivateSpecialiesAndCharacteristicDto.fromEntity(
            item,
          ),
        )
      : [];

    return dto;
  }
}

export class ProfilePrivateDto {
  @ApiProperty({ description: 'Profile ID' })
  id: string;

  @ApiProperty({
    description: 'Translations of the profile',
    type: 'object',
    additionalProperties: { $ref: getSchemaPath(ProfileTranslationPrivateDto) },
    example: generateExampleForTranslations(ProfileTranslationPrivateDto),
  })
  translations: Record<string, ProfileTranslationPrivateDto>;

  @ApiProperty({ description: 'Thumbnail URL', required: false })
  thumbnailUrl?: string;

  @ApiProperty({ description: 'Is Purchased', required: false })
  isPurchased?: boolean = true;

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
    this.isPurchased = entity.isPurchased || true;

    // Initialize translations object
    this.translations = {};

    // Process translations if they exist
    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        this.translations[t.language] =
          ProfileTranslationPrivateDto.fromEntity(t);
      }
    }
  }

  /**
   * Helper method to create a translation DTO from a translation object
   */
  private static createTranslationDto(
    translation: any,
  ): ProfileTranslationPrivateDto {
    if (translation instanceof ProfileTranslation) {
      return ProfileTranslationPrivateDto.fromEntity(translation);
    }

    // Create translation DTO directly for better performance
    const translationDto = new ProfileTranslationPrivateDto();
    translationDto.id = translation.id;
    translationDto.name = translation.name;
    translationDto.content = translation.content;
    translationDto.price = translation.price;
    translationDto.priceCurrency = translation.priceCurrency;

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

    translationDto.detailInfoLogoAndSymbol =
      translation.detailInfoLogoAndSymbol;
    translationDto.detailInfoLogoAndSymbolImageUrl =
      translation.detailInfoLogoAndSymbolImageUrl;
    translationDto.detailInfoIntroduction = translation.detailInfoIntroduction;

    translationDto.furtherInfoHistory = translation.furtherInfoHistory;
    translationDto.furtherInfoSourceAndAcknowledgement =
      translation.furtherInfoSourceAndAcknowledgement;
    translationDto.furtherInfoReading = translation.furtherInfoReading;

    return translationDto;
  }

  static fromEntity(entity: Profile): ProfilePrivateDto {
    // Create a new ProfileDto instance with the entity
    const dto = new ProfilePrivateDto(entity);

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

export class PurchaseProfileTranslationPrivateDto {
  @ApiProperty({ description: 'Translation ID' })
  id: string;

  @ApiProperty({ description: 'Profile name' })
  name: string;

  @ApiProperty({ description: 'Is Active', default: true })
  active: boolean;

  @ApiProperty({ description: 'Created At' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated At' })
  updatedAt: Date;

  static fromEntity(entity: any): PurchaseProfileTranslationPrivateDto {
    const dto = new PurchaseProfileTranslationPrivateDto();
    dto.id = entity.id;
    dto.name = entity.name;
    dto.active = entity.active;
    dto.createdAt = entity.createdAt;
    dto.updatedAt = entity.updatedAt;
    return dto;
  }
}

export class PurchasedProfileDto {
  @ApiProperty({ description: 'Profile ID' })
  id: string;

  @ApiProperty({
    description: 'Translations of the profile',
    type: 'object',
    additionalProperties: {
      $ref: getSchemaPath(PurchaseProfileTranslationPrivateDto),
    },
    example: generateExampleForTranslations(
      PurchaseProfileTranslationPrivateDto,
    ),
  })
  translations: Record<string, PurchaseProfileTranslationPrivateDto>;

  @ApiProperty({ description: 'Thumbnail URL', required: false })
  thumbnailUrl?: string;

  @ApiProperty({ description: 'Is Active', default: true })
  active: boolean;

  @ApiProperty({ description: 'Created At' })
  createdAt: Date;

  @ApiProperty({ description: 'Updated At' })
  updatedAt: Date;

  constructor(entity: Profile) {
    this.id = entity.id;
    this.active = entity.active;
    this.thumbnailUrl = entity.thumbnailUrl;
    this.createdAt = entity.createdAt;
    this.updatedAt = entity.updatedAt;

    // Initialize translations object
    this.translations = {};

    // Process translations if they exist
    if (Array.isArray(entity.translations)) {
      for (const t of entity.translations) {
        this.translations[t.language] =
          PurchaseProfileTranslationPrivateDto.fromEntity(t);
      }
    }
  }

  /**
   * Helper method to create a translation DTO from a translation object
   */
  private static createTranslationDto(
    translation: any,
  ): PurchaseProfileTranslationPrivateDto {
    return PurchaseProfileTranslationPrivateDto.fromEntity(translation);
  }

  static fromEntity(entity: any): PurchasedProfileDto {
    const dto = new PurchasedProfileDto(entity);

    // If entity doesn't have translations or they're already in array format,
    // the constructor has already handled them correctly
    if (!entity.translations || Array.isArray(entity.translations)) {
      return dto;
    }

    // Handle case where translations are in object format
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
