import { ApiProperty } from '@nestjs/swagger';
import { Customer } from '@watch/database';
import { IsOptional, IsString } from 'class-validator';
import { CustomerPublicInfoDto } from './customer-public-info.dto';

export class AccountDto {
  @ApiProperty({
    description: 'Customer ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  id: string;

  @ApiProperty({
    description: 'Full name',
    example: 'John Doe',
    required: false,
  })
  givenName?: string;

  @ApiProperty({ description: 'Family name', example: 'Doe', required: false })
  familyName?: string;

  @ApiProperty({
    description: 'Email address',
    example: 'email@gmail.com',
    required: false,
  })
  email?: string;

  @ApiProperty({
    description: 'Username',
    example: 'johndoe',
    required: false,
    type: String,
  })
  username?: string;

  @ApiProperty({
    description: 'Delivery address',
    example: ['123 Main St, City, Country', '456 Another St, City, Country'],
    required: false,
    type: [String],
  })
  deliveryAddress?: string[];

  @ApiProperty({
    description: 'Phone number',
    example: '123456789',
    required: false,
  })
  phone?: string;

  @ApiProperty({
    description: 'Postal code',
    example: '12345',
    required: false,
  })
  @IsString()
  @IsOptional()
  postalCode?: string;

  @ApiProperty({
    description: 'Public information about the customer',
    type: CustomerPublicInfoDto,
    required: false,
  })
  publicInfo?: CustomerPublicInfoDto;

  @ApiProperty({
    description: 'Avatar URL',
    example: 'https://instagram.com/username',
    required: false,
  })
  avatarUrl?: string;

  @ApiProperty({
    description: 'Account creation date',
    example: '2023-01-01T00:00:00.000Z',
  })
  createdAt: Date;

  @ApiProperty({
    description: 'Account last update date',
    example: '2023-01-01T00:00:00.000Z',
  })
  updatedAt: Date;

  /**
   * Create AccountDto from Customer entity
   */
  static fromEntity(customer: Customer): AccountDto {
    const dto = new AccountDto();

    // Map basic customer properties
    dto.id = customer.id;
    dto.givenName = customer.givenName;
    dto.familyName = customer.familyName;
    dto.username = customer.username;
    dto.email = customer.email;
    dto.deliveryAddress = customer.deliveryAddress;
    dto.postalCode = customer.postalCode;
    dto.phone = customer.phone;
    dto.avatarUrl = customer.avatarUrl;
    dto.createdAt = customer.createdAt;
    dto.updatedAt = customer.updatedAt;

    // Map CustomerPublicInfo (base)
    const pi = customer.customerPublicInfo;
    if (pi) {
      dto.publicInfo = CustomerPublicInfoDto.fromEntity(pi);
    }

    return dto;
  }
}

export class UpdateAccountDto {
  @ApiProperty({
    description: 'Given name',
    example: 'John Doe',
    required: false,
  })
  @IsString()
  @IsOptional()
  givenName?: string;

  @ApiProperty({
    description: 'Family name',
    example: 'Doe',
    required: false,
  })
  @IsString()
  @IsOptional()
  familyName?: string;

  @ApiProperty({
    description: 'Email address',
    example: 'email@gmail.com',
  })
  @IsString()
  @IsOptional()
  email?: string;

  @ApiProperty({
    description: 'Delivery address',
    example: ['123 Main St, City, Country', '456 Another St, City, Country'],
    required: false,
    type: [String],
  })
  @IsOptional()
  deliveryAddress?: string[];

  @ApiProperty({
    description: 'Postal code',
    example: '12345',
    required: false,
  })
  @IsString()
  @IsOptional()
  postalCode?: string;

  @ApiProperty({
    description: 'Phone number',
    example: '123456789',
    required: false,
  })
  @IsOptional()
  phone?: string;

  @ApiProperty({
    description: 'Avatar URL',
    example: 'https://instagram.com/username',
    required: false,
  })
  @IsString()
  @IsOptional()
  avatarUrl?: string;

  toPartial(): Record<string, any> {
    return Object.fromEntries(
      Object.entries(this).filter(([_, value]) => value !== undefined),
    );
  }
}
