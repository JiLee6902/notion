import { IsNotEmpty, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Language } from '@watch/common';

/**
 * DTO for initiating a payment for a profile
 */
export class ProfilePaymentRequestDto {
  @ApiProperty({
    description: 'The ID of the profile to purchase',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsNotEmpty()
  @IsUUID()
  profileId: string;

  @ApiProperty({
    description: 'The language for the payment request',
    example: Language.EN,
    required: true,
  })
  @IsNotEmpty()
  language: Language = Language.EN;
}
