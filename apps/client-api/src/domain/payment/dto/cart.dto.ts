import { ApiProperty } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEmail,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CartItemDto {
  @ApiProperty({
    description: 'Product ID',
    example: 'prod-12345',
  })
  @IsString()
  id!: string;

  @ApiProperty({
    description: 'Quantity (must be >= 1)',
    example: 2,
  })
  @IsNumber()
  @Min(1)
  quantity!: number;

  @ApiProperty({
    description: 'Check if product requires a frame',
    example: false,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isFrame?: boolean;
}

export class ReceiverDto {
  @ApiProperty({
    description: 'Receiver name',
    example: 'John Doe',
  })
  @IsString()
  name!: string;

  @ApiProperty({
    description: 'Receiver phone number',
    example: '+1234567890',
  })
  @IsString()
  phone!: string;

  @ApiProperty({
    description: 'Receiver email',
    example: 'john@example.com',
    required: false,
  })
  @IsOptional()
  @IsEmail()
  email?: string;
}
