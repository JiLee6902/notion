import { ApiProperty } from '@nestjs/swagger';
import { IsEmailCustom, IsPasswordCustom } from '@watch/common';

export class LoginRequest {
  @ApiProperty({
    description: 'The email of the admin',
    example: 'admin@example.com',
  })
  @IsEmailCustom({ required: true })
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
  password: string;
}

export class LoginResponse {
  @ApiProperty({
    description: 'The access token for the admin',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @ApiProperty({
    description: 'The refresh token for the admin',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  refreshToken: string;

  @ApiProperty({
    description: 'Admin ID associated with the tokens',
    example: '1234567890',
  })
  adminId: string;

  constructor(accessToken: string, refreshToken: string, adminId: string) {
    this.accessToken = accessToken;
    this.refreshToken = refreshToken;
    this.adminId = adminId;
  }
}
