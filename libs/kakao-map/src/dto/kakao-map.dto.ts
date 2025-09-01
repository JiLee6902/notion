import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsEnum,
  Min,
  Max,
  IsIn,
  Matches,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  KakaoCategoryGroupCode,
  KakaoSortOption,
  Coordinates,
  SearchArea,
  ExtractedPlaceInfo,
} from '../interfaces/kakao-map.interface';

// Coordinates DTO
export class CoordinatesDto implements Coordinates {
  @ApiProperty({
    description: 'Latitude coordinate',
    example: 37.514322572335935,
  })
  @IsNumber({}, { message: 'Latitude must be a number' })
  @Min(-90, { message: 'Latitude must be between -90 and 90' })
  @Max(90, { message: 'Latitude must be between -90 and 90' })
  latitude: number;

  @ApiProperty({
    description: 'Longitude coordinate',
    example: 127.06283102249932,
  })
  @IsNumber({}, { message: 'Longitude must be a number' })
  @Min(-180, { message: 'Longitude must be between -180 and 180' })
  @Max(180, { message: 'Longitude must be between -180 and 180' })
  longitude: number;

  static create(data: Partial<Coordinates>): CoordinatesDto {
    const dto = new CoordinatesDto();
    dto.latitude = data.latitude || 0;
    dto.longitude = data.longitude || 0;
    return dto;
  }

  static fromEntity(entity: Coordinates): CoordinatesDto {
    return CoordinatesDto.create(entity);
  }
}

// Search Area DTO
export class SearchAreaDto implements SearchArea {
  @ApiPropertyOptional({
    description: 'Center coordinates for search area',
    type: CoordinatesDto,
  })
  @IsOptional()
  @Type(() => CoordinatesDto)
  center?: CoordinatesDto;

  @ApiPropertyOptional({
    description: 'Search radius in meters (0-20000)',
    example: 5000,
    minimum: 0,
    maximum: 20000,
  })
  @IsOptional()
  @IsNumber({}, { message: 'Radius must be a number' })
  @Min(0, { message: 'Radius must be between 0 and 20000' })
  @Max(20000, { message: 'Radius must be between 0 and 20000' })
  radius?: number;

  @ApiPropertyOptional({
    description: 'Rectangle coordinates: leftX,leftY,rightX,rightY',
    example: { leftX: 127.0, leftY: 37.5, rightX: 127.1, rightY: 37.6 },
  })
  @IsOptional()
  rect?: {
    leftX: number;
    leftY: number;
    rightX: number;
    rightY: number;
  };

  static create(data: Partial<SearchArea>): SearchAreaDto {
    const dto = new SearchAreaDto();
    if (data.center) {
      dto.center = CoordinatesDto.create(data.center);
    }
    dto.radius = data.radius;
    dto.rect = data.rect;
    return dto;
  }

  static fromEntity(entity: SearchArea): SearchAreaDto {
    return SearchAreaDto.create(entity);
  }
}

// Kakao Place Search Request DTO
export class KakaoPlaceSearchRequestDto {
  @ApiProperty({
    description: 'Search query keyword',
    example: '카카오프렌즈',
  })
  @IsString({ message: 'Query must be a string' })
  @IsNotEmpty({ message: 'Query cannot be empty' })
  query: string;

  @ApiPropertyOptional({
    description: 'Category group code for filtering results',
    enum: KakaoCategoryGroupCode,
    example: KakaoCategoryGroupCode.RESTAURANT,
  })
  @IsOptional()
  @IsEnum(KakaoCategoryGroupCode, {
    message: 'Invalid category group code',
  })
  category_group_code?: KakaoCategoryGroupCode;

  @ApiPropertyOptional({
    description: 'X coordinate (longitude) for center point',
    example: '127.06283102249932',
  })
  @IsOptional()
  @IsString({ message: 'X coordinate must be a string' })
  @Matches(/^-?\d+(\.\d+)?$/, {
    message: 'X coordinate must be a valid number string',
  })
  x?: string;

  @ApiPropertyOptional({
    description: 'Y coordinate (latitude) for center point',
    example: '37.514322572335935',
  })
  @IsOptional()
  @IsString({ message: 'Y coordinate must be a string' })
  @Matches(/^-?\d+(\.\d+)?$/, {
    message: 'Y coordinate must be a valid number string',
  })
  y?: string;

  @ApiPropertyOptional({
    description: 'Search radius in meters (0-20000)',
    example: 20000,
    minimum: 0,
    maximum: 20000,
  })
  @IsOptional()
  @IsNumber({}, { message: 'Radius must be a number' })
  @Min(0, { message: 'Radius must be between 0 and 20000' })
  @Max(20000, { message: 'Radius must be between 0 and 20000' })
  radius?: number;

  @ApiPropertyOptional({
    description: 'Rectangle area coordinates (leftX,leftY,rightX,rightY)',
    example: '127.0,37.5,127.1,37.6',
  })
  @IsOptional()
  @IsString({ message: 'Rectangle coordinates must be a string' })
  @Matches(/^-?\d+(\.\d+)?,-?\d+(\.\d+)?,-?\d+(\.\d+)?,-?\d+(\.\d+)?$/, {
    message:
      'Rectangle coordinates must be in format: leftX,leftY,rightX,rightY',
  })
  rect?: string;

  @ApiPropertyOptional({
    description: 'Page number for pagination (1-45)',
    example: 1,
    minimum: 1,
    maximum: 45,
  })
  @IsOptional()
  @IsNumber({}, { message: 'Page must be a number' })
  @Min(1, { message: 'Page must be between 1 and 45' })
  @Max(45, { message: 'Page must be between 1 and 45' })
  page?: number;

  @ApiPropertyOptional({
    description: 'Number of results per page (1-15)',
    example: 15,
    minimum: 1,
    maximum: 15,
  })
  @IsOptional()
  @IsNumber({}, { message: 'Size must be a number' })
  @Min(1, { message: 'Size must be between 1 and 15' })
  @Max(15, { message: 'Size must be between 1 and 15' })
  size?: number;

  @ApiPropertyOptional({
    description: 'Sort method for results',
    enum: ['accuracy', 'distance'],
    example: 'accuracy',
  })
  @IsOptional()
  @IsIn(['accuracy', 'distance'], {
    message: 'Sort must be either accuracy or distance',
  })
  sort?: KakaoSortOption;

  static create(
    data: Partial<KakaoPlaceSearchRequestDto>,
  ): KakaoPlaceSearchRequestDto {
    const dto = new KakaoPlaceSearchRequestDto();
    dto.query = data.query || '';
    dto.category_group_code = data.category_group_code;
    dto.x = data.x;
    dto.y = data.y;
    dto.radius = data.radius;
    dto.rect = data.rect;
    dto.page = data.page || 1;
    dto.size = data.size || 15;
    dto.sort = data.sort || 'accuracy';
    return dto;
  }
}

// Extracted Place Info DTO
export class ExtractedPlaceInfoDto implements ExtractedPlaceInfo {
  @ApiProperty({
    description: 'Place ID',
    example: '26338954',
  })
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty({
    description: 'Place name',
    example: '카카오프렌즈 코엑스점',
  })
  @IsString()
  @IsNotEmpty()
  placeName: string;

  @ApiProperty({
    description: 'Category name',
    example: '가정,생활 > 문구,사무용품 > 디자인문구 > 카카오프렌즈',
  })
  @IsString()
  categoryName: string;

  @ApiProperty({
    description: 'Full address',
    example: '서울 강남구 삼성동 159',
  })
  @IsString()
  address: string;

  @ApiProperty({
    description: 'Road address',
    example: '서울 강남구 영동대로 513',
  })
  @IsString()
  roadAddress: string;

  @ApiProperty({
    description: 'Place coordinates',
    type: CoordinatesDto,
  })
  @Type(() => CoordinatesDto)
  coordinates: CoordinatesDto;

  @ApiPropertyOptional({
    description: 'Phone number',
    example: '02-6002-1880',
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({
    description: 'Place detail URL',
    example: 'http://place.map.kakao.com/26338954',
  })
  @IsString()
  placeUrl: string;

  @ApiPropertyOptional({
    description: 'Distance from center point in meters',
    example: 418,
  })
  @IsOptional()
  @IsNumber()
  distance?: number;

  static create(data: Partial<ExtractedPlaceInfo>): ExtractedPlaceInfoDto {
    const dto = new ExtractedPlaceInfoDto();
    dto.id = data.id || '';
    dto.placeName = data.placeName || '';
    dto.categoryName = data.categoryName || '';
    dto.address = data.address || '';
    dto.roadAddress = data.roadAddress || '';
    dto.coordinates = data.coordinates
      ? CoordinatesDto.create(data.coordinates)
      : new CoordinatesDto();
    dto.phone = data.phone;
    dto.placeUrl = data.placeUrl || '';
    dto.distance = data.distance;
    return dto;
  }

  static fromEntity(entity: ExtractedPlaceInfo): ExtractedPlaceInfoDto {
    return ExtractedPlaceInfoDto.create(entity);
  }
}
