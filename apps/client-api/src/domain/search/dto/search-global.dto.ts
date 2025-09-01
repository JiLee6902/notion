import { IsOptional, IsString } from 'class-validator';
import { ApiHideProperty, ApiProperty } from '@nestjs/swagger';
import { RequestPaging } from '@watch/common';

export class SearchGlobalRequest extends RequestPaging {
  @ApiProperty({
    description: 'Search keyword',
    example: 'nestjs',
    required: true,
  })
  @IsString()
  keyword: string;

  @IsString()
  @ApiHideProperty()
  @IsOptional()
  customerId?: string;
}

export class SearchGlobalResponse {
  @ApiProperty({
    description: 'List of search glossaries result',
    type: 'array',
    items: { type: 'object' },
  })
  glossaries: any[];

  @ApiProperty({
    description: 'List of search profiles result',
    type: 'array',
    items: { type: 'object' },
  })
  profiles: any[];

  @ApiProperty({
    description: 'List of search products result',
    type: 'array',
    items: { type: 'object' },
  })
  products: any[];

  @ApiProperty({
    description: 'List of search repositories result',
    type: 'array',
    items: { type: 'object' },
  })
  repositories: any[];

  @ApiProperty({
    description: 'List of search articles result',
    type: 'array',
    items: { type: 'object' },
  })
  articles: any[];
}
