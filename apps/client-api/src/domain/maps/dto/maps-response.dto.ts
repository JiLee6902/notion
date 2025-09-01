import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  GoogleMapsAutocompleteResponse,
  GoogleMapsPlaceDetailsResponse,
  AutocompleteSuggestion,
  PlacePrediction,
  DisplayName,
  PostalAddress,
  Coordinates,
} from '@watch/google-maps';

// Text response DTO
export class TextResponseDto {
  @ApiProperty({
    description: 'Text content',
    example: 'Golden Gate Bridge',
  })
  text: string;

  @ApiPropertyOptional({
    description: 'Text matches for highlighting',
    type: [Object],
  })
  matches?: Array<{
    endOffset: number;
  }>;

  static create(data: any): TextResponseDto {
    const dto = new TextResponseDto();
    dto.text = data.text || '';
    dto.matches = data.matches;
    return dto;
  }

  static fromEntity(entity: any): TextResponseDto {
    return TextResponseDto.create(entity);
  }
}

// Structured format response DTO
export class StructuredFormatResponseDto {
  @ApiProperty({
    description: 'Main text of the place',
    type: TextResponseDto,
  })
  @Type(() => TextResponseDto)
  mainText: TextResponseDto;

  @ApiPropertyOptional({
    description: 'Secondary text (address details)',
    type: TextResponseDto,
  })
  @Type(() => TextResponseDto)
  secondaryText?: TextResponseDto;

  static create(data: any): StructuredFormatResponseDto {
    const dto = new StructuredFormatResponseDto();
    dto.mainText = TextResponseDto.create(data.mainText || {});
    if (data.secondaryText) {
      dto.secondaryText = TextResponseDto.create(data.secondaryText);
    }
    return dto;
  }

  static fromEntity(entity: any): StructuredFormatResponseDto {
    return StructuredFormatResponseDto.create(entity);
  }
}

// Place response DTO
export class PlaceResponseDto {
  @ApiProperty({
    description: 'Place ID',
    example: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
  })
  id: string;

  @ApiPropertyOptional({
    description: 'Place name',
    example: 'Golden Gate Bridge',
  })
  name?: string;

  @ApiPropertyOptional({
    description: 'Display name with language info',
    type: TextResponseDto,
  })
  @Type(() => TextResponseDto)
  displayName?: TextResponseDto;

  static create(data: any): PlaceResponseDto {
    const dto = new PlaceResponseDto();
    dto.id = data.id || '';
    dto.name = data.name;
    if (data.displayName) {
      dto.displayName = TextResponseDto.create(data.displayName);
    }
    return dto;
  }

  static fromEntity(entity: any): PlaceResponseDto {
    return PlaceResponseDto.create(entity);
  }
}

// Place prediction response DTO
export class PlacePredictionResponseDto {
  @ApiProperty({
    description: 'Place information',
    type: PlaceResponseDto,
  })
  @Type(() => PlaceResponseDto)
  place: PlaceResponseDto;

  @ApiProperty({
    description: 'Place ID for details lookup',
    example: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
  })
  placeId: string;

  @ApiProperty({
    description: 'Full text description',
    type: TextResponseDto,
  })
  @Type(() => TextResponseDto)
  text: TextResponseDto;

  @ApiProperty({
    description: 'Structured format with main and secondary text',
    type: StructuredFormatResponseDto,
  })
  @Type(() => StructuredFormatResponseDto)
  structuredFormat: StructuredFormatResponseDto;

  @ApiProperty({
    description: 'Place types',
    example: ['tourist_attraction', 'establishment'],
    type: [String],
  })
  types: string[];

  static create(data: PlacePrediction): PlacePredictionResponseDto {
    const dto = new PlacePredictionResponseDto();
    dto.place = PlaceResponseDto.create(data.place);
    dto.placeId = data.placeId;
    dto.text = TextResponseDto.create(data.text);
    dto.structuredFormat = StructuredFormatResponseDto.create(
      data.structuredFormat,
    );
    dto.types = data.types || [];
    return dto;
  }

  static fromEntity(entity: PlacePrediction): PlacePredictionResponseDto {
    return PlacePredictionResponseDto.create(entity);
  }
}

// Suggestion response DTO
export class SuggestionResponseDto {
  @ApiProperty({
    description: 'Place prediction details',
    type: PlacePredictionResponseDto,
  })
  @Type(() => PlacePredictionResponseDto)
  placePrediction: PlacePredictionResponseDto;

  static create(data: AutocompleteSuggestion): SuggestionResponseDto {
    const dto = new SuggestionResponseDto();
    dto.placePrediction = PlacePredictionResponseDto.create(
      data.placePrediction,
    );
    return dto;
  }

  static fromEntity(entity: AutocompleteSuggestion): SuggestionResponseDto {
    return SuggestionResponseDto.create(entity);
  }
}

// Autocomplete response DTO
export class GoogleAutocompleteResponseDto {
  @ApiProperty({
    description: 'List of place suggestions',
    type: [SuggestionResponseDto],
  })
  @Type(() => SuggestionResponseDto)
  suggestions: SuggestionResponseDto[];

  static create(
    data: GoogleMapsAutocompleteResponse,
  ): GoogleAutocompleteResponseDto {
    const dto = new GoogleAutocompleteResponseDto();
    dto.suggestions = (data.suggestions || []).map((suggestion) =>
      SuggestionResponseDto.create(suggestion),
    );
    return dto;
  }

  static fromEntity(
    entity: GoogleMapsAutocompleteResponse,
  ): GoogleAutocompleteResponseDto {
    return GoogleAutocompleteResponseDto.create(entity);
  }
}

// Coordinates response DTO
export class CoordinatesResponseDto {
  @ApiProperty({
    description: 'Latitude coordinate',
    example: 37.7937,
  })
  latitude: number;

  @ApiProperty({
    description: 'Longitude coordinate',
    example: -122.3965,
  })
  longitude: number;

  static create(data: Coordinates): CoordinatesResponseDto {
    const dto = new CoordinatesResponseDto();
    dto.latitude = data.latitude;
    dto.longitude = data.longitude;
    return dto;
  }

  static fromEntity(entity: Coordinates): CoordinatesResponseDto {
    return CoordinatesResponseDto.create(entity);
  }
}

// Display name response DTO
export class DisplayNameResponseDto {
  @ApiProperty({
    description: 'Display text',
    example: 'Golden Gate Bridge',
  })
  text: string;

  @ApiProperty({
    description: 'Language code',
    example: 'en',
  })
  languageCode: string;

  static create(data: DisplayName): DisplayNameResponseDto {
    const dto = new DisplayNameResponseDto();
    dto.text = data.text;
    dto.languageCode = data.languageCode;
    return dto;
  }

  static fromEntity(entity: DisplayName): DisplayNameResponseDto {
    return DisplayNameResponseDto.create(entity);
  }
}

// Postal address response DTO
export class PostalAddressResponseDto {
  @ApiProperty({
    description: 'Region/country code',
    example: 'US',
  })
  regionCode: string;

  @ApiProperty({
    description: 'Language code',
    example: 'en',
  })
  languageCode: string;

  @ApiPropertyOptional({
    description: 'Postal code',
    example: '94129',
  })
  postalCode?: string;

  @ApiPropertyOptional({
    description: 'Administrative area (state/province)',
    example: 'California',
  })
  administrativeArea?: string;

  @ApiPropertyOptional({
    description: 'Locality (city)',
    example: 'San Francisco',
  })
  locality?: string;

  @ApiPropertyOptional({
    description: 'Sublocality (district)',
    example: 'Golden Gate',
  })
  sublocality?: string;

  @ApiProperty({
    description: 'Address lines',
    example: ['Golden Gate Bridge'],
    type: [String],
  })
  addressLines: string[];

  static create(data: PostalAddress): PostalAddressResponseDto {
    const dto = new PostalAddressResponseDto();
    dto.regionCode = data.regionCode;
    dto.languageCode = data.languageCode;
    dto.postalCode = data.postalCode;
    dto.administrativeArea = data.administrativeArea;
    dto.locality = data.locality;
    dto.sublocality = data.sublocality;
    dto.addressLines = data.addressLines || [];
    return dto;
  }

  static fromEntity(entity: PostalAddress): PostalAddressResponseDto {
    return PostalAddressResponseDto.create(entity);
  }
}

// Place details response DTO
export class PlaceDetailResponseDto {
  @ApiProperty({
    description: 'Place ID',
    example: 'ChIJN1t_tDeuEmsRUsoyG83frY4',
  })
  id: string;

  @ApiPropertyOptional({
    description: 'Display name with language info',
    type: DisplayNameResponseDto,
  })
  @Type(() => DisplayNameResponseDto)
  displayName?: DisplayNameResponseDto;

  @ApiPropertyOptional({
    description: 'Formatted address string',
    example: 'Golden Gate Bridge, San Francisco, CA, USA',
  })
  formattedAddress?: string;

  @ApiPropertyOptional({
    description: 'Detailed postal address',
    type: PostalAddressResponseDto,
  })
  @Type(() => PostalAddressResponseDto)
  postalAddress?: PostalAddressResponseDto;

  @ApiPropertyOptional({
    description: 'Location coordinates',
    type: CoordinatesResponseDto,
  })
  @Type(() => CoordinatesResponseDto)
  location?: CoordinatesResponseDto;

  @ApiPropertyOptional({
    description: 'Place types',
    example: ['tourist_attraction', 'establishment'],
    type: [String],
  })
  types?: string[];

  @ApiPropertyOptional({
    description: 'National phone number',
    example: '(415) 921-5858',
  })
  nationalPhoneNumber?: string;

  @ApiPropertyOptional({
    description: 'International phone number',
    example: '+1 415-921-5858',
  })
  internationalPhoneNumber?: string;

  @ApiPropertyOptional({
    description: 'Website URL',
    example: 'https://www.goldengatebridge.org/',
  })
  websiteUri?: string;

  @ApiPropertyOptional({
    description: 'Average rating (1-5)',
    example: 4.7,
  })
  rating?: number;

  @ApiPropertyOptional({
    description: 'Number of user ratings',
    example: 12345,
  })
  userRatingCount?: number;

  @ApiPropertyOptional({
    description: 'Business status',
    example: 'OPERATIONAL',
  })
  businessStatus?: string;

  @ApiPropertyOptional({
    description: 'Price level (0-4)',
    example: 'PRICE_LEVEL_FREE',
  })
  priceLevel?: string;

  static create(data: GoogleMapsPlaceDetailsResponse): PlaceDetailResponseDto {
    const dto = new PlaceDetailResponseDto();
    dto.id = data.id;
    if (data.displayName) {
      dto.displayName = DisplayNameResponseDto.create(data.displayName);
    }
    dto.formattedAddress = data.formattedAddress;
    if (data.postalAddress) {
      dto.postalAddress = PostalAddressResponseDto.create(data.postalAddress);
    }
    if (data.location) {
      dto.location = CoordinatesResponseDto.create(data.location);
    }
    dto.types = data.types;
    dto.nationalPhoneNumber = data.nationalPhoneNumber;
    dto.internationalPhoneNumber = data.internationalPhoneNumber;
    dto.websiteUri = data.websiteUri;
    dto.rating = data.rating;
    dto.userRatingCount = data.userRatingCount;
    dto.businessStatus = data.businessStatus;
    dto.priceLevel = data.priceLevel;
    return dto;
  }

  static fromEntity(
    entity: GoogleMapsPlaceDetailsResponse,
  ): PlaceDetailResponseDto {
    return PlaceDetailResponseDto.create(entity);
  }
}
