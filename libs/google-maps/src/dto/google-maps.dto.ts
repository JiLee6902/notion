import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsArray,
  ValidateNested,
  Min,
  Max,
  IsIn,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  PlaceDetailLevel,
  Coordinates,
  LocationBias,
  Circle,
  ExtractedPlaceInfo,
  FormattedAddress,
} from '../interfaces/google-maps.interface';

// Base coordinate DTO
export class CoordinatesDto implements Coordinates {
  @ApiProperty({
    description: 'Latitude coordinate',
    example: 37.7937,
    minimum: -90,
    maximum: 90,
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @ApiProperty({
    description: 'Longitude coordinate',
    example: -122.3965,
    minimum: -180,
    maximum: 180,
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;

  static create(data: Coordinates): CoordinatesDto {
    const dto = new CoordinatesDto();
    dto.latitude = data.latitude;
    dto.longitude = data.longitude;
    return dto;
  }

  static fromEntity(entity: Coordinates): CoordinatesDto {
    return CoordinatesDto.create(entity);
  }
}

// Circle DTO for location bias
export class CircleDto implements Circle {
  @ApiProperty({
    description: 'Center coordinates of the circle',
    type: CoordinatesDto,
  })
  @ValidateNested()
  @Type(() => CoordinatesDto)
  center: CoordinatesDto;

  @ApiProperty({
    description: 'Radius of the circle in meters',
    example: 500.0,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  radius: number;

  static create(data: Circle): CircleDto {
    const dto = new CircleDto();
    dto.center = CoordinatesDto.create(data.center);
    dto.radius = data.radius;
    return dto;
  }

  static fromEntity(entity: Circle): CircleDto {
    return CircleDto.create(entity);
  }
}

// Location bias DTO
export class LocationBiasDto implements LocationBias {
  @ApiPropertyOptional({
    description: 'Circular location bias',
    type: CircleDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CircleDto)
  circle?: CircleDto;

  static create(data: LocationBias): LocationBiasDto {
    const dto = new LocationBiasDto();
    if (data.circle) {
      dto.circle = CircleDto.create(data.circle);
    }
    return dto;
  }

  static fromEntity(entity: LocationBias): LocationBiasDto {
    return LocationBiasDto.create(entity);
  }
}

// Autocomplete request DTO
export class GoogleMapsAutocompleteRequestDto {
  @ApiProperty({
    description: 'Input text for autocomplete search',
    example: '39B Truong Son',
  })
  @IsString()
  @IsNotEmpty()
  input: string;

  @ApiPropertyOptional({
    description: 'Location bias for search results',
    type: LocationBiasDto,
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => LocationBiasDto)
  locationBias?: LocationBiasDto;

  @ApiPropertyOptional({
    description: 'List of region codes to include in results',
    example: ['US', 'CA'],
    type: [String],
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  includedRegionCodes?: string[];

  @ApiPropertyOptional({
    description: 'Language code for results',
    example: 'en',
  })
  @IsOptional()
  @IsString()
  languageCode?: string;

  @ApiPropertyOptional({
    description: 'Session token for billing optimization',
  })
  @IsOptional()
  @IsString()
  sessionToken?: string;

  static create(
    data: Partial<GoogleMapsAutocompleteRequestDto>,
  ): GoogleMapsAutocompleteRequestDto {
    const dto = new GoogleMapsAutocompleteRequestDto();
    dto.input = data.input || '';
    if (data.locationBias) {
      dto.locationBias = LocationBiasDto.create(data.locationBias);
    }
    dto.includedRegionCodes = data.includedRegionCodes;
    dto.languageCode = data.languageCode;
    dto.sessionToken = data.sessionToken;
    return dto;
  }

  static fromEntity(entity: any): GoogleMapsAutocompleteRequestDto {
    return GoogleMapsAutocompleteRequestDto.create(entity);
  }
}

// Place details request DTO
export class GoogleMapsPlaceDetailsRequestDto {
  @ApiProperty({
    description: 'Google Places API place ID',
    example: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
  })
  @IsString()
  @IsNotEmpty()
  placeId: string;

  @ApiProperty({
    description: 'Detail level for place information',
    enum: ['basic', 'contact', 'detailed', 'full'],
    example: 'basic',
  })
  @IsIn(['basic', 'contact', 'detailed', 'full'])
  detailLevel: PlaceDetailLevel;

  @ApiPropertyOptional({
    description: 'Language code for results',
    example: 'en',
  })
  @IsOptional()
  @IsString()
  languageCode?: string;

  @ApiPropertyOptional({
    description: 'Session token for billing optimization',
  })
  @IsOptional()
  @IsString()
  sessionToken?: string;

  static create(
    data: Partial<GoogleMapsPlaceDetailsRequestDto>,
  ): GoogleMapsPlaceDetailsRequestDto {
    const dto = new GoogleMapsPlaceDetailsRequestDto();
    dto.placeId = data.placeId || '';
    dto.detailLevel = data.detailLevel || 'basic';
    dto.languageCode = data.languageCode;
    dto.sessionToken = data.sessionToken;
    return dto;
  }

  static fromEntity(entity: any): GoogleMapsPlaceDetailsRequestDto {
    return GoogleMapsPlaceDetailsRequestDto.create(entity);
  }
}

// Response DTOs
export class ExtractedPlaceInfoDto implements ExtractedPlaceInfo {
  @ApiProperty({
    description: 'Place ID from Google Maps',
    example: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
  })
  placeId: string;

  @ApiProperty({
    description: 'Display name of the place',
    example: 'Golden Gate Bridge',
  })
  displayName: string;

  @ApiProperty({
    description: 'Formatted address of the place',
    example: 'Golden Gate Bridge, San Francisco, CA, USA',
  })
  formattedAddress: string;

  @ApiProperty({
    description: 'Place types',
    example: ['tourist_attraction', 'establishment'],
    type: [String],
  })
  types: string[];

  static create(data: ExtractedPlaceInfo): ExtractedPlaceInfoDto {
    const dto = new ExtractedPlaceInfoDto();
    dto.placeId = data.placeId;
    dto.displayName = data.displayName;
    dto.formattedAddress = data.formattedAddress;
    dto.types = data.types;
    return dto;
  }

  static fromEntity(entity: ExtractedPlaceInfo): ExtractedPlaceInfoDto {
    return ExtractedPlaceInfoDto.create(entity);
  }
}

export class FormattedAddressDto implements FormattedAddress {
  @ApiProperty({
    description: 'Full formatted address',
    example: '123 Main St, Anytown, ST 12345, USA',
  })
  full: string;

  @ApiPropertyOptional({
    description: 'Street address',
    example: '123 Main St',
  })
  street?: string;

  @ApiPropertyOptional({
    description: 'City name',
    example: 'Anytown',
  })
  city?: string;

  @ApiPropertyOptional({
    description: 'State or province',
    example: 'California',
  })
  state?: string;

  @ApiPropertyOptional({
    description: 'Postal code',
    example: '12345',
  })
  postalCode?: string;

  @ApiPropertyOptional({
    description: 'Country name',
    example: 'United States',
  })
  country?: string;

  static create(data: FormattedAddress): FormattedAddressDto {
    const dto = new FormattedAddressDto();
    dto.full = data.full;
    dto.street = data.street;
    dto.city = data.city;
    dto.state = data.state;
    dto.postalCode = data.postalCode;
    dto.country = data.country;
    return dto;
  }

  static fromEntity(entity: FormattedAddress): FormattedAddressDto {
    return FormattedAddressDto.create(entity);
  }
}

// Search by place types DTO
export class SearchByPlaceTypesDto {
  @ApiProperty({
    description: 'Location coordinates for search',
    type: CoordinatesDto,
  })
  @ValidateNested()
  @Type(() => CoordinatesDto)
  location: CoordinatesDto;

  @ApiProperty({
    description: 'Search radius in meters',
    example: 1000,
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  radius: number;

  @ApiProperty({
    description: 'Place types to search for',
    example: ['restaurant', 'gas_station'],
    type: [String],
  })
  @IsArray()
  @IsString({ each: true })
  types: string[];

  @ApiPropertyOptional({
    description: 'Language code for results',
    example: 'en',
  })
  @IsOptional()
  @IsString()
  languageCode?: string;

  static create(data: Partial<SearchByPlaceTypesDto>): SearchByPlaceTypesDto {
    const dto = new SearchByPlaceTypesDto();
    dto.location = data.location
      ? CoordinatesDto.create(data.location)
      : new CoordinatesDto();
    dto.radius = data.radius || 1000;
    dto.types = data.types || [];
    dto.languageCode = data.languageCode;
    return dto;
  }

  static fromEntity(entity: any): SearchByPlaceTypesDto {
    return SearchByPlaceTypesDto.create(entity);
  }
}
