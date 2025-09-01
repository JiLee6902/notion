import { ApiProperty } from '@nestjs/swagger';
import { IsEmailCustom, IsPasswordCustom, IsStringCustom } from '@watch/common';
import * as bcrypt from 'bcrypt';
import { Transform } from 'class-transformer';
import { DataError } from '@watch/error';

export class RegisterRequest {
  @ApiProperty({
    description: 'The full name of the admin',
    example: 'John Doe',
    maxLength: 50,
    type: 'string',
    required: true,
  })
  @IsStringCustom({
    required: true,
    requiredMessage: DataError.FULL_NAME_REQUIRED,
    maxLength: 50,
  })
  @Transform(({ value }) => {
    return value?.trim();
  })
  fullName: string;

  @ApiProperty({
    description: 'The phone number of the admin',
    example: '1012345678',
    maxLength: 20,
    type: 'string',
    required: true,
  })
  @IsStringCustom({
    required: true,
    requiredMessage: DataError.PHONE_NUMBER_REQUIRED,
    maxLength: 20,
  })
  phone: string;

  @ApiProperty({
    description: 'The email of the admin',
    example: 'admin@example.com',
  })
  @IsEmailCustom({ required: true })
  @Transform(({ value }) => {
    return value?.trim().toLowerCase();
  })
  email: string;

  @ApiProperty({
    description: 'The password of the admin',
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
    description: 'The confirm password of the admin',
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

  async toPartial() {
    return {
      fullName: this.fullName,
      phone: this.phone,
      email: this.email,
      password: await bcrypt.hash(this.password, 10),
    };
  }
}

export class RegisterResponse {
  @ApiProperty({
    description: 'The email of the admin',
    example: 'admin@example.com',
  })
  @IsEmailCustom({ required: true })
  email: string;

  constructor(email: string) {
    this.email = email;
  }
}

export class RefreshTokenRequest {
  @ApiProperty({
    description: 'The refresh token of the customer',
    example: 'refresh_token',
  })
  @IsStringCustom({
    required: true,
    requiredMessage: DataError.REFRESH_TOKEN_REQUIRED,
  })
  @Transform(({ value }) => {
    return value?.trim();
  })
  refreshToken: string;
}
