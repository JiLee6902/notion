import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

// Map type enum
export enum MapType {
  GOOGLE = 'google',
  KAKAO = 'kakao',
}

// Autocomplete query parameters DTO
export class AutocompleteQueryDto {
  @ApiProperty({
    description: 'Input text for autocomplete search',
    example: '39B Truong Son',
    minLength: 1,
    maxLength: 200,
  })
  @IsString()
  @IsNotEmpty()
  input: string;

  @ApiPropertyOptional({
    description: 'Latitude for location bias (center of search circle)',
    example: 10.7769,
    minimum: -90,
    maximum: 90,
  })
  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  @Type(() => Number)
  lat?: number;

  @ApiPropertyOptional({
    description: 'Longitude for location bias (center of search circle)',
    example: 106.7009,
    minimum: -180,
    maximum: 180,
  })
  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  @Type(() => Number)
  lng?: number;

  @ApiPropertyOptional({
    description: 'Search radius in meters (requires lat and lng)',
    example: 1000,
    minimum: 1,
    maximum: 50000,
  })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(50000)
  @Type(() => Number)
  radius?: number;

  @ApiPropertyOptional({
    description: 'Map provider type',
    example: MapType.GOOGLE,
    enum: MapType,
    default: MapType.GOOGLE,
  })
  @IsOptional()
  @IsEnum(MapType)
  mapType?: MapType = MapType.GOOGLE;

  static create(data: Partial<AutocompleteQueryDto>): AutocompleteQueryDto {
    const dto = new AutocompleteQueryDto();
    dto.input = data.input || '';
    dto.lat = data.lat;
    dto.lng = data.lng;
    dto.radius = data.radius;
    dto.mapType = data.mapType || MapType.GOOGLE;
    return dto;
  }

  static fromEntity(entity: any): AutocompleteQueryDto {
    return AutocompleteQueryDto.create(entity);
  }
}

// Place details path parameters DTO
export class PlaceDetailParamsDto {
  @ApiProperty({
    description: 'Place ID for the selected map provider',
    example: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
    minLength: 10,
  })
  @IsString()
  @IsNotEmpty()
  placeId: string;

  static create(data: Partial<PlaceDetailParamsDto>): PlaceDetailParamsDto {
    const dto = new PlaceDetailParamsDto();
    dto.placeId = data.placeId || '';
    return dto;
  }

  static fromEntity(entity: any): PlaceDetailParamsDto {
    return PlaceDetailParamsDto.create(entity);
  }
}

// Place details query parameters DTO
export class PlaceDetailQueryDto {
  @ApiPropertyOptional({
    description: 'Language code for results (ISO 639-1)',
    example: 'vi',
    minLength: 2,
    maxLength: 5,
  })
  @IsOptional()
  @IsString()
  language?: string;

  @ApiPropertyOptional({
    description: 'Map provider type',
    example: MapType.GOOGLE,
    enum: MapType,
    default: MapType.GOOGLE,
  })
  @IsOptional()
  @IsEnum(MapType)
  mapType?: MapType = MapType.GOOGLE;

  static create(data: Partial<PlaceDetailQueryDto>): PlaceDetailQueryDto {
    const dto = new PlaceDetailQueryDto();
    dto.language = data.language;
    dto.mapType = data.mapType || MapType.GOOGLE;
    return dto;
  }

  static fromEntity(entity: any): PlaceDetailQueryDto {
    return PlaceDetailQueryDto.create(entity);
  }
}

// Rate limit error DTO
export class RateLimitErrorDto {
  @ApiProperty({
    description: 'HTTP status code',
    example: 429,
  })
  statusCode: number;

  @ApiProperty({
    description: 'Error message',
    example: 'Too many requests',
  })
  message: string;

  @ApiProperty({
    description: 'Error type',
    example: 'Rate limit exceeded',
  })
  error: string;

  @ApiProperty({
    description: 'Seconds to wait before retry',
    example: 3600,
  })
  retryAfter: number;

  @ApiProperty({
    description: 'Maximum requests allowed in time window',
    example: 100,
  })
  limit: number;

  @ApiProperty({
    description: 'Remaining requests in current window',
    example: 0,
  })
  remaining: number;

  static create(data: Partial<RateLimitErrorDto>): RateLimitErrorDto {
    const dto = new RateLimitErrorDto();
    dto.statusCode = data.statusCode || 429;
    dto.message = data.message || 'Too many requests';
    dto.error = data.error || 'Rate limit exceeded';
    dto.retryAfter = data.retryAfter || 0;
    dto.limit = data.limit || 0;
    dto.remaining = data.remaining || 0;
    return dto;
  }

  static fromEntity(entity: any): RateLimitErrorDto {
    return RateLimitErrorDto.create(entity);
  }
}
