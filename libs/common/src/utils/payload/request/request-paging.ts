import { ApiProperty } from '@nestjs/swagger';
import { Language } from '@watch/common/enum';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';

export abstract class RequestPaging {
  @ApiProperty({
    description: 'Field to sort by',
    required: false,
  })
  @IsOptional()
  sort_by: string = 'createdAt';

  @ApiProperty({
    description: 'Sorting direction',
    enum: ['ASC', 'DESC'],
    required: false,
  })
  @IsOptional()
  @IsEnum(['ASC', 'DESC'])
  sort_direction: 'ASC' | 'DESC' = 'DESC';

  @ApiProperty({ description: 'Page number', example: 1, required: false })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @ApiProperty({
    description: 'Number of items per page',
    example: 5,
    required: false,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit: number = 10;

  @ApiProperty({
    description: 'Language for the response',
    enum: Language,
    required: false,
  })
  @IsOptional()
  @IsEnum(Language)
  language?: Language = Language.EN;
}
