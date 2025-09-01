import { ApiProperty } from '@nestjs/swagger';
import {
  ApiStringProperty,
  IsEmailCustom,
  IsPasswordCustom,
  IsStringCustom,
} from '@watch/common';
import { DataError } from '@watch/error';
import * as bcrypt from 'bcrypt';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsUUID } from 'class-validator';

export class RegisterRequest {
  @ApiProperty({
    description: 'The family name of the customer',
    example: 'John Doe',

    maxLength: 50,
    type: 'string',
    required: true,
  })
  @IsStringCustom({
    required: true,
    requiredMessage: DataError.FAMILY_NAME_REQUIRED,

    maxLength: 50,
  })
  @Transform(({ value }) => {
    return value?.trim();
  })
  familyName: string;

  @ApiProperty({
    description: 'The given name of the customer',
    example: 'John Doe',

    maxLength: 50,
    type: 'string',
    required: true,
  })
  @IsStringCustom({
    required: true,
    requiredMessage: DataError.GIVEN_NAME_REQUIRED,

    maxLength: 50,
  })
  givenName: string;

  @ApiProperty({
    description: 'The username of the customer',
    example: 'John Doe',

    maxLength: 100,
    type: 'string',
    required: true,
  })
  @IsStringCustom({
    required: true,
    requiredMessage: DataError.CUSTOMER_USERNAME_REQUIRED,

    maxLength: 100,
  })
  username: string;

  //
  // @ApiProperty({
  //   description: 'The phone number of the customer',
  //   example: '1012345678',
  //
  //   maxLength: 20,
  //   type: 'string',
  //   required: true,
  // })
  // @IsStringCustom({
  //   required: true,
  //   requiredMessage: DataError.PHONE_NUMBER_REQUIRED,
  //
  //   maxLength: 20,
  // })
  // phone: string;

  @ApiProperty({
    description: 'The email of the customer',
    example: 'customer@example.com',
  })
  @IsEmailCustom({ required: true })
  @Transform(({ value }) => {
    return value?.trim().toLowerCase();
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

  @IsUUID()
  @IsNotEmpty()
  @ApiStringProperty({
    description: 'The session ID for verifying the registration process',
    example: '550e8400-e29b-41d4-a716-446655440000',
  })
  sessionId: string;

  async toPartial() {
    return {
      familyName: this.familyName,
      givenName: this.givenName,
      username: this.username,
      // phone: this.phone,
      email: this.email,
      password: await bcrypt.hash(this.password, 10),
    };
  }
}

export class RegisterResponse {
  @ApiProperty({
    description: 'The email of the customer',
    example: 'customer@example.com',
  })
  @IsEmailCustom({ required: true })
  email: string;

  @ApiProperty({
    description: 'The username of the customer',
    example: 'customer_username',
  })
  username: string;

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
