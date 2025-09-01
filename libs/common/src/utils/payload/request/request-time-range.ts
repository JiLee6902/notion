import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';
import { Transform } from 'class-transformer';

export class RequestTimeRange {
  @ApiProperty({
    description: 'Start Date',
    example: '2021-01-01',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value ? value.trim() : value))
  start_date?: string | null;

  @ApiProperty({
    description: 'End Date',
    example: '2021-01-30',
    required: false,
  })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value ? value.trim() : value))
  end_date?: string | null;

  @ApiProperty({ description: 'Date', example: '2021-01-30', required: false })
  @IsOptional()
  @IsString()
  @Transform(({ value }) => (value ? value.trim() : value))
  date?: string | null;
}
