import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, Matches } from 'class-validator';

/**
 * DTO for account deletion request
 */
export class DeleteAccountRequest {
  @ApiProperty({
    description: 'Confirmation text: "DELETE"',
    example: true,
    type: 'boolean',
  })
  @IsBoolean()
  confirmation: boolean;
}
