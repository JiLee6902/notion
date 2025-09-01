import { ApiProperty } from '@nestjs/swagger';
import { IsPasswordCustom } from '@watch/common';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsUUID } from 'class-validator';

/**
 * DTO for changing account password
 */
export class ChangePasswordRequest {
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
  oldPassword: string;

  @ApiProperty({
    description: 'The new password of the customer',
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
  newPassword: string;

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
  confirmNewPassword: string;
}

export class RecoverPasswordRequest {
  @ApiProperty({
    description: 'The email of the customer',
    example: 'customer@example.com',
    type: 'string',
    required: true,
  })
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'The new password of the customer',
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
  newPassword: string;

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
  confirmNewPassword: string;

  @ApiProperty({
    description: 'The session ID for password recovery',
    example: '550e8400-e29b-41d4-a716-446655440000',
    type: 'string',
    required: true,
  })
  @IsUUID()
  @IsNotEmpty()
  sessionId: string;
}
