import { ApiProperty } from '@nestjs/swagger';
import { IsEmailCustom, IsPasswordCustom, IsStringCustom } from '@watch/common';
import { DataError } from '@watch/error';

export class LoginRequest {
  @ApiProperty({
    description: 'The username of the customer',
    example: 'johndoe',
    minLength: 3,
    maxLength: 100,
    type: 'string',
    required: true,
  })
  @IsStringCustom({
    required: true,
    minLength: 3,
    maxLength: 100,
    requiredMessage: DataError.CUSTOMER_USERNAME_REQUIRED,
  })
  username: string;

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
  password: string;
}

export class LoginResponse {
  @ApiProperty({
    description: 'The access token for the customer',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @ApiProperty({
    description: 'The refresh token for the customer',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  refreshToken: string;

  @ApiProperty({
    description: 'Customer ID associated with the tokens',
    example: '1234567890',
  })
  customer_id: string;

  constructor(accessToken: string, refreshToken: string, customer_id: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    this.customer_id = customer_id;
  }
}
