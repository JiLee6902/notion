import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmailCustom,
  IsPasswordCustom,
  IsStringCustom,
  RequestPaging,
} from '@watch/common';
import { Customer } from '@watch/database';
import { CustomerStatus } from '@watch/database/entities/enums/account-status.enum';
import { FavoriteErasOfWatchMaking } from '@watch/database/entities/enums/favorite-eras-of-watchmaking.enum';
import { FavoriteStyles } from '@watch/database/entities/enums/favorite-styles.enum';
import { DataError } from '@watch/error';
import { Transform } from 'class-transformer';
import { IsEnum, IsOptional } from 'class-validator';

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
    description: 'List of locations',
    type: [String],
    example: ['Seoul', 'New York', 'Tokyo'],
    required: false,
  })
  locations?: string[];

  @ApiProperty({
    description: 'Customer occupation',
    example: 'Software Engineer',
    required: false,
  })
  occupation?: string;

  @ApiProperty({
    description: 'List of pastimes and passions',
    type: [String],
    example: ['Photography', 'Hiking', 'Cooking'],
    required: false,
  })
  pastimeAndPassion?: string[];

  @ApiProperty({
    description: 'Wrist circumference in cm',
    example: 17.5,
    required: false,
  })
  wristCircumference?: number;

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
    example: ['Y1960s', 'Y1970s'],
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

  @ApiProperty({
    description: 'One pick from the collection',
    example: 'Rolex Submariner 16610',
    required: false,
  })
  onePickFromTheCollection?: string;

  @ApiProperty({
    description: 'Horological hot take',
    example:
      'Vintage watches are overrated compared to modern pieces with better technology.',
    required: false,
  })
  horologicalHotTake?: string;
}
export class CustomerDto extends CustomerPublicInfoDto {
  @ApiProperty({
    description: 'ID of the customer',
    required: true,
    type: String,
  })
  id!: string;

  @ApiProperty({
    description: 'Full name of the customer',
    required: true,
    maxLength: 50,
  })
  familyName?: string;

  @ApiProperty({
    description: 'Given name of the customer',
    required: true,
    maxLength: 50,
  })
  givenName: string;

  @ApiProperty({
    description: 'Username of the customer',
    required: false,
    maxLength: 100,
  })
  username?: string;

  @ApiProperty({
    description: 'Email of the customer',
    required: true,
    maxLength: 50,
  })
  email: string;

  @ApiProperty({
    description: 'Phone number of the customer',
    required: true,
    minLength: 6,
    maxLength: 20,
  })
  phone: string;

  @ApiProperty({
    description: 'Birth date of the customer',
    required: false,
    type: Date,
  })
  birthDate: Date;

  @ApiProperty({
    description: 'Avatar URL of the customer',
    required: false,
    type: String,
  })
  avatarUrl: string;

  @ApiProperty({
    description: 'Other name of the customer',
    required: false,
    type: String,
  })
  otherName: string;

  @ApiProperty({
    description: 'Bio of the customer',
    required: false,
    type: String,
  })
  bio: string;

  @ApiProperty({
    description: 'Last visit date of the customer',
    required: false,
    type: Date,
  })
  lastVisitDate: Date;

  @ApiProperty({
    description: 'Delivery addresses',
    example: ['123 Main St, City, Country', '456 Another St, City, Country'],
    required: false,
    type: [String],
  })
  deliveryAddress: string[];

  @ApiProperty({
    description: 'Active status of the customer',
    required: false,
    enum: CustomerStatus,
    default: CustomerStatus.ACTIVE,
  })
  status: CustomerStatus;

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

  /**
   * Create CustomerDto from Customer entity
   */
  static fromEntity(customer: Customer): CustomerDto {
    const dto = new CustomerDto();

    // Map basic customer properties
    dto.id = customer.id;
    dto.givenName = customer.givenName;
    dto.familyName = customer.familyName;
    dto.email = customer.email;
    dto.username = customer.username;
    dto.deliveryAddress = customer.deliveryAddress;
    dto.phone = customer.phone;
    dto.status = customer.status;
    dto.avatarUrl = customer.avatarUrl;
    dto.createdAt = customer.createdAt;
    dto.updatedAt = customer.updatedAt;

    // Map CustomerPublicInfo properties if exists
    // if (customer.customerPublicInfo) {
    //   dto.instagramUrl = customer.customerPublicInfo.instagramUrl;
    //   dto.locations = customer.customerPublicInfo.locations;
    //   dto.occupation = customer.customerPublicInfo.occupation;
    //   dto.pastimeAndPassion = customer.customerPublicInfo.pastimeAndPassion;
    //   dto.wristCircumference = customer.customerPublicInfo.wristCircumference;
    //   dto.preferredCaseSize = customer.customerPublicInfo.preferredCaseSize;
    //   dto.favoriteErasOfWatchMaking =
    //     customer.customerPublicInfo.FavoriteErasOfWatchMaking;
    //   dto.favoriteStyles = customer.customerPublicInfo.favoriteStyles;
    //   dto.onePickFromTheCollection =
    //     customer.customerPublicInfo.onePickFromTheCollection;
    //   dto.horologicalHotTake = customer.customerPublicInfo.horologicalHotTake;
    // }

    return dto;
  }
}

export class CreateCustomerRequest {
  @ApiProperty({
    description: 'Full name of the customer',
    required: true,
    maxLength: 50,
  })
  @IsStringCustom({
    required: true,
    requiredMessage: DataError.FULL_NAME_REQUIRED,
    maxLength: 50,
  })
  fullName: string;

  @ApiProperty({
    description: 'Email of the customer',
    required: true,
    maxLength: 50,
  })
  @IsEmailCustom({
    required: true,
  })
  email: string;

  @ApiProperty({
    description: 'The password of the customer',
    example: 'password123',
    minLength: 8,
    maxLength: 20,
    pattern: '^(?=.*[!@#$%^&*])[A-Za-z\\d!@#$%^&*]{8,20}$',
    type: 'string',
    required: true,
  })
  @IsPasswordCustom({
    required: true,
    minLength: 8,
    maxLength: 20,
    mustContainSpecialCharacter: true,
  })
  @Transform(({ value }) => {
    return value?.trim();
  })
  password: string;

  @ApiProperty({
    description: 'The confirm password of the customer',
    example: 'password123',
    minLength: 8,
    maxLength: 20,
    pattern: '^(?=.*[!@#$%^&*])[A-Za-z\\d!@#$%^&*]{8,20}$',
    type: 'string',
    required: true,
  })
  @IsPasswordCustom({
    required: true,
    minLength: 8,
    maxLength: 20,
    mustContainSpecialCharacter: true,
  })
  @Transform(({ value }) => {
    return value?.trim();
  })
  confirmPassword: string;

  @ApiProperty({
    description: 'Phone number of the customer',
    required: true,
    minLength: 6,
    maxLength: 20,
  })
  @IsStringCustom({
    required: true,
    requiredMessage: DataError.PHONE_NUMBER_REQUIRED,
    minLength: 6,
    maxLength: 20,
  })
  phone: string;

  @ApiProperty({
    description: 'Birth date of the customer',
    required: false,
    type: Date,
  })
  @IsStringCustom({
    required: true,
    requiredMessage: DataError.BIRTH_DATE_REQUIRED,
  })
  birthDate: Date;

  @ApiProperty({
    description: 'Avatar URL of the customer',
    required: false,
    type: String,
  })
  @IsStringCustom({
    required: false,
  })
  avatarUrl?: string;

  @ApiProperty({
    description: 'Other name of the customer',
    required: false,
    type: String,
  })
  @IsStringCustom({
    required: false,
  })
  otherName?: string;

  @ApiProperty({
    description: 'Bio of the customer',
    required: false,
    type: String,
  })
  @IsStringCustom({
    required: false,
  })
  bio?: string;

  @ApiProperty({
    description: 'Active status of the customer',
    required: false,
    enum: CustomerStatus,
    default: CustomerStatus.ACTIVE,
  })
  @IsEnum(CustomerStatus)
  @IsOptional()
  status: CustomerStatus = CustomerStatus.ACTIVE;

  async toPartial() {
    return Object.fromEntries(
      Object.entries(this).filter(([_, value]) => value !== undefined),
    );
  }
}

export class UpdateCustomerRequest {
  @ApiProperty({
    description: 'Full name of the customer',
    required: true,
    maxLength: 50,
  })
  fullName?: string;

  @ApiProperty({
    description: 'Email of the customer',
    required: true,
    maxLength: 50,
  })
  email?: string;

  @ApiProperty({
    description: 'Phone number of the customer',
    required: true,
    minLength: 6,
    maxLength: 20,
  })
  phone?: string;

  @ApiProperty({
    description: 'Birth date of the customer',
    required: false,
    type: Date,
  })
  birthDate?: Date;

  @ApiProperty({
    description: 'Avatar URL of the customer',
    required: false,
    type: String,
  })
  avatarUrl?: string;

  @ApiProperty({
    description: 'Other name of the customer',
    required: false,
    type: String,
  })
  otherName?: string;

  @ApiProperty({
    description: 'Bio of the customer',
    required: false,
    type: String,
  })
  bio?: string;

  @ApiProperty({
    description: 'Active status of the customer',
    required: false,
    enum: CustomerStatus,
    default: CustomerStatus.ACTIVE,
  })
  @IsEnum(CustomerStatus)
  @IsOptional()
  status: CustomerStatus;

  async toPartial() {
    const result: Record<string, any> = {};

    for (const key of Object.keys(this)) {
      const value = this[key as keyof this];
      if (value !== undefined) {
        result[key] = value;
      }
    }

    return result;
  }
}

export class DeleteCustomerRequest {
  @ApiProperty({
    description: 'ID of the customer to be deleted',
    required: true,
  })
  @IsStringCustom({
    required: true,
  })
  id: string;
}

export class DeleteMultipleCustomerRequest {
  @ApiProperty({
    description: 'IDs of the customers to be deleted',
    required: true,
  })
  ids: string[];
}

export class FilterCustomerRequest extends RequestPaging {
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
