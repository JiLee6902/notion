import { ApiProperty } from '@nestjs/swagger';
import { IsEmailCustom, IsPasswordCustom, IsStringCustom } from '@watch/common';
import { Author, AuthorArticleTranslation, Customer } from '@watch/database';
import { Language } from 'aws-sdk/clients/glue';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { format } from 'date-fns';

export class AuthorDto {
  id: string;
  urlAvatar: string | null;
  wristCircumference?: number;
  preferredCaseSize?: { from: number; to: number };
  wristCircumferenceUnit: string;
  favoriteErasOfWatchMaking?: string[];
  favoriteStyles?: string[];
  translations: Record<Language, TranslationDto>;

  static fromEntity(author: Author): AuthorDto {
    const dto = new AuthorDto();
    dto.id = author.id;
    dto.urlAvatar = author.urlAvatar ?? null;
    dto.wristCircumference = author.wristCircumference ?? undefined;
    dto.preferredCaseSize = author.preferredCaseSize ?? undefined;
    dto.wristCircumferenceUnit = author.wristCircumferenceUnit;
    dto.favoriteErasOfWatchMaking = author.favoriteErasOfWatchMaking ?? [];
    dto.favoriteStyles = author.favoriteStyles ?? [];

    dto.translations = {};
    if (author.authorArticleTranslations) {
      for (const trans of author.authorArticleTranslations) {
        if (!trans.language) continue;
        dto.translations[trans.language] = TranslationDto.fromEntity(trans);
      }
    }

    return dto;
  }
}

export class TranslationDto {
  name: string;
  description: string | null;
  locations: string[] | null;
  occupation: string | null;
  pastimeAndPassion: string[] | null;
  favoriteEra: string | null;
  grail: string | null;
  onePickFromCollection: string | null;
  hotTake: string | null;

  static fromEntity(entity: AuthorArticleTranslation): TranslationDto {
    return {
      name: entity.name,
      description: entity.description ?? null,
      locations: entity.locations ?? [],
      occupation: entity.occupation ?? null,
      pastimeAndPassion: entity.pastimeAndPassion ?? [],
      favoriteEra: entity.favoriteEra ?? null,
      grail: entity.grail ?? null,
      onePickFromCollection: entity.onePickFromCollection ?? null,
      hotTake: entity.hotTake ?? null,
    };
  }
}

export class CustomerDto {
  @ApiProperty({ description: 'Customer Id' })
  id: string;

  @ApiProperty({ description: 'Avatar' })
  avatarUrl: string;

  @ApiProperty({ description: 'Bio' })
  bio: string;

  @ApiProperty({ description: 'FullName' })
  fullName: string;

  @ApiProperty({ description: 'Other Name' })
  otherName: string;

  @ApiProperty({ description: 'Email' })
  email: string;

  @ApiProperty({ description: 'Phone' })
  phone: string;

  @ApiProperty({
    description: 'BirthDate',
  })
  birthDate: Date;

  @ApiProperty({
    description: 'lastVisitDate',
  })
  @IsOptional()
  lastVisitDate: Date;

  @ApiProperty({
    description: 'Author information',
  })
  author: AuthorDto | null;

  @ApiProperty({
    description: 'Is Author',
  })
  isAuthor: boolean;

  @ApiProperty({ description: 'Customer created at' })
  createdAt: string | null | undefined;

  @ApiProperty({ description: 'Customer updated at' })
  updatedAt: string | null | undefined;
}

export class UpdateCustomerDto {
  @ApiProperty({ description: 'Avatar' })
  @IsStringCustom({
    required: false,
  })
  @Transform(({ value }) => (value ? value.trim() : value))
  avatarUrl: string;

  @ApiProperty({ description: 'Bio' })
  @IsStringCustom({
    required: false,
  })
  @Transform(({ value }) => (value ? value.trim() : value))
  bio: string;

  @ApiProperty({ description: 'FullName' })
  @IsStringCustom({
    required: false,
    minLength: 3,
    maxLength: 50,
  })
  @Transform(({ value }) => (value ? value.trim() : value))
  fullName: string;

  @ApiProperty({ description: 'Other Name' })
  @IsStringCustom({
    required: false,
  })
  @Transform(({ value }) => (value ? value.trim() : value))
  otherName: string;

  @ApiProperty({ description: 'Email' })
  @IsEmailCustom({
    required: false,
  })
  @Transform(({ value }) => (value ? value.trim() : value))
  email: string;

  @ApiProperty({ description: 'Password' })
  @Transform(({ value }) => (value ? value.trim() : value))
  password: string;

  @ApiProperty({ description: 'phone' })
  @IsStringCustom({
    required: false,
    minLength: 2,
    maxLength: 5,
  })
  @Transform(({ value }) => (value ? value.trim() : value))
  phone: string;

  @ApiProperty({
    description: 'BirthDate',
  })
  @IsOptional()
  birthDate: Date;
}

export class UpdatePasswordDto {
  @ApiProperty({ description: 'Current Password' })
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => (value ? value.trim() : value))
  @IsPasswordCustom({
    required: true,
    minLength: 8,
    maxLength: 20,
    mustContainSpecialCharacter: true,
  })
  currentPassword: string;

  @ApiProperty({ description: 'New Password' })
  @Transform(({ value }) => (value ? value.trim() : value))
  @IsPasswordCustom({
    required: true,
    minLength: 8,
    maxLength: 20,
    mustContainSpecialCharacter: true,
  })
  newPassword: string;

  @ApiProperty({ description: 'Confirm Password' })
  @Transform(({ value }) => (value ? value.trim() : value))
  @IsPasswordCustom({
    required: true,
    minLength: 8,
    maxLength: 20,
    mustContainSpecialCharacter: true,
  })
  confirmPassword: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ description: 'Email' })
  @IsEmailCustom({ required: true })
  @Transform(({ value }) => (value ? value.trim() : value))
  email: string;
}

export class ResetPasswordDto {
  @ApiProperty()
  @IsStringCustom({ required: true })
  @Transform(({ value }) => (value ? value.trim() : value))
  token: string;

  @ApiProperty({
    description:
      'Password must contain at least 6 characters, one uppercase letter, one lowercase letter, one number and one special character',
  })
  @Transform(({ value }) => (value ? value.trim() : value))
  @IsPasswordCustom({
    required: true,
    minLength: 8,
    maxLength: 20,
    mustContainSpecialCharacter: true,
  })
  newPassword!: string;

  @ApiProperty()
  @IsPasswordCustom({
    required: true,
    minLength: 8,
    maxLength: 20,
    mustContainSpecialCharacter: true,
  })
  @Transform(({ value }) => (value ? value.trim() : value))
  confirmPassword!: string;
}

export class DeleteMultipleCustomerDto {
  @ApiProperty({
    description: 'IDs of the customer to be deleted',
    required: true,
  })
  ids: string[];
}

export class AuthorMapper {
  static toResponse(entity: Author): AuthorDto {
    const dto = new AuthorDto();
    dto.id = entity.id;
    dto.favoriteErasOfWatchMaking = entity.favoriteErasOfWatchMaking;
    dto.favoriteStyles = entity.favoriteStyles;
    dto.preferredCaseSize = entity.preferredCaseSize;
    dto.urlAvatar = entity.urlAvatar;
    dto.wristCircumference = entity.wristCircumference;
    dto.wristCircumferenceUnit = entity.wristCircumferenceUnit;
    dto.translations = {};
    if (
      entity.authorArticleTranslations &&
      entity.authorArticleTranslations.length > 0
    ) {
      entity.authorArticleTranslations.forEach((translation) => {
        dto.translations[translation.language] =
          TranslationDto.fromEntity(translation);
      });
    }
    return dto;
  }
}
export class CustomerMapper {
  static toResponse(entity: Customer): CustomerDto {
    const dto = new CustomerDto();
    dto.id = entity.id;
    dto.avatarUrl = entity.avatarUrl;
    dto.bio = entity.bio;
    dto.otherName = entity.otherName;
    dto.email = entity.email;
    dto.phone = entity.phone;
    dto.birthDate = entity.birthDate;
    dto.lastVisitDate = entity.lastVisitDate;
    dto.author = entity.author ? AuthorMapper.toResponse(entity.author) : null;
    dto.isAuthor = !!entity.author;
    dto.createdAt = this.formatDate('yyyy-MM-dd', entity.createdAt);
    dto.updatedAt = this.formatDate('yyyy-MM-dd', entity.updatedAt);
    return dto;
  }

  static formatDate(dateFormat: string, date?: Date): string | undefined {
    return date ? format(new Date(date), dateFormat) : undefined;
  }
}
