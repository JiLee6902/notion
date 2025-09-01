import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppLoggerService } from '@watch/logger';
import {
  GoogleMapsAutocompleteResponse,
  GoogleMapsPlaceDetailsResponse,
  GoogleMapsAutocompleteRequest,
  GoogleMapsPlaceDetailsRequest,
  GoogleMapsFieldMasks,
  PlaceDetailLevel,
  ExtractedPlaceInfo,
  FormattedAddress,
  Coordinates,
  GoogleMapsApiError,
} from './interfaces/google-maps.interface';

@Injectable()
export class GoogleMapService {
  private readonly apiKey: string;
  private readonly baseUrl = 'https://places.googleapis.com/v1';

  private readonly fieldMasks: GoogleMapsFieldMasks = {
    basic: 'id,displayName,formattedAddress,types',
    contact:
      'id,displayName,formattedAddress,types,nationalPhoneNumber,internationalPhoneNumber,websiteUri',
    detailed:
      'id,displayName,formattedAddress,postalAddress,location,viewport,types,rating,userRatingCount,businessStatus,priceLevel',
    full: 'id,displayName,formattedAddress,postalAddress,location,viewport,types,nationalPhoneNumber,internationalPhoneNumber,websiteUri,rating,userRatingCount,businessStatus,priceLevel,openingHours',
  };

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(GoogleMapService.name);
    this.apiKey = this.configService.get<string>('GOOGLE_MAPS_API_KEY') || '';

    if (!this.apiKey) {
      throw new HttpException(
        'Google Maps API key is not configured',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Autocomplete places search with location bias support
   * @param request Autocomplete request parameters
   * @returns Autocomplete response with place suggestions
   */
  async autocomplete(
    request: GoogleMapsAutocompleteRequest,
  ): Promise<GoogleMapsAutocompleteResponse> {
    this.logger.log('Performing autocomplete search', { input: request.input });

    try {
      const url = `${this.baseUrl}/places:autocomplete`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': this.apiKey,
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const errorData: GoogleMapsApiError = await response.json();
        throw new HttpException(
          `Google Maps API error: ${errorData.error.message}`,
          response.status,
        );
      }

      const data: GoogleMapsAutocompleteResponse = await response.json();
      this.logger.log('Autocomplete search completed', {
        input: request.input,
        resultsCount: data.suggestions?.length || 0,
      });

      return data;
    } catch (error) {
      this.logger.error(
        'Failed to perform autocomplete search',
        { input: request.input },
        error,
      );
      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        'Failed to perform autocomplete search',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get place details by place ID
   * @param request Place details request parameters
   * @returns Detailed place information
   */
  async getPlaceDetails(
    request: GoogleMapsPlaceDetailsRequest,
  ): Promise<GoogleMapsPlaceDetailsResponse> {
    this.logger.log('Getting place details', { placeId: request.placeId });

    try {
      const url = `${this.baseUrl}/places/${request.placeId}`;
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'X-Goog-Api-Key': this.apiKey,
          'X-Goog-FieldMask': request.fieldMask,
        },
      });

      if (!response.ok) {
        const errorData: GoogleMapsApiError = await response.json();
        throw new HttpException(
          `Google Maps API error: ${errorData.error.message}`,
          response.status,
        );
      }

      const data: GoogleMapsPlaceDetailsResponse = await response.json();
      this.logger.log('Place details retrieved successfully', {
        placeId: request.placeId,
      });

      return data;
    } catch (error) {
      this.logger.error(
        'Failed to get place details',
        { placeId: request.placeId },
        error,
      );

      if (error instanceof HttpException) {
        throw error;
      }

      throw new HttpException(
        'Failed to get place details',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Get place details with predefined detail level
   * @param placeId The place ID
   * @param detailLevel The level of detail to retrieve
   * @param languageCode Optional language code
   * @param sessionToken Optional session token
   * @returns Detailed place information
   */
  async getPlaceDetailsByLevel(
    placeId: string,
    detailLevel: PlaceDetailLevel = 'detailed',
    languageCode?: string,
    sessionToken?: string,
  ): Promise<GoogleMapsPlaceDetailsResponse> {
    const request: GoogleMapsPlaceDetailsRequest = {
      placeId,
      fieldMask: this.fieldMasks[detailLevel],
      languageCode,
      sessionToken,
    };

    return this.getPlaceDetails(request);
  }

  /**
   * Search places by types within a radius
   * @param location Center coordinates for search
   * @param radius Search radius in meters
   * @param types Place types to search for
   * @param languageCode Optional language code
   * @returns Autocomplete response with matching places
   */
  async searchByPlaceTypes(
    location: Coordinates,
    radius: number,
    types: string[],
    languageCode?: string,
  ): Promise<GoogleMapsAutocompleteResponse> {
    this.logger.log('Searching places by types', { location, radius, types });

    const request: GoogleMapsAutocompleteRequest = {
      input: types.join(' '),
      locationBias: {
        circle: {
          center: location,
          radius,
        },
      },
      languageCode,
    };

    return this.autocomplete(request);
  }

  /**
   * Extract place ID from autocomplete response
   * @param response Autocomplete response
   * @param index Index of the suggestion to extract (default: 0)
   * @returns Place ID or null if not found
   */
  extractPlaceId(
    response: GoogleMapsAutocompleteResponse,
    index: number = 0,
  ): string | null {
    if (
      !response.suggestions ||
      response.suggestions.length === 0 ||
      index >= response.suggestions.length
    ) {
      return null;
    }

    return response.suggestions[index].placePrediction.placeId;
  }

  /**
   * Extract basic place information from autocomplete response
   * @param response Autocomplete response
   * @param index Index of the suggestion to extract (default: 0)
   * @returns Extracted place information or null if not found
   */
  extractPlaceInfo(
    response: GoogleMapsAutocompleteResponse,
    index: number = 0,
  ): ExtractedPlaceInfo | null {
    if (
      !response.suggestions ||
      response.suggestions.length === 0 ||
      index >= response.suggestions.length
    ) {
      return null;
    }

    const prediction = response.suggestions[index].placePrediction;
    return {
      placeId: prediction.placeId,
      displayName: prediction.text.text,
      formattedAddress:
        prediction.structuredFormat.mainText.text +
        ', ' +
        (prediction.structuredFormat.secondaryText?.text || ''),
      types: prediction.types,
    };
  }

  /**
   * Format address from place details response
   * @param placeDetails Place details response
   * @returns Formatted address object
   */
  formatAddress(
    placeDetails: GoogleMapsPlaceDetailsResponse,
  ): FormattedAddress {
    const postalAddress = placeDetails.postalAddress;
    const formattedAddress: FormattedAddress = {
      full: placeDetails.formattedAddress || '',
    };

    if (postalAddress) {
      // Extract address components
      if (postalAddress.addressLines && postalAddress.addressLines.length > 0) {
        formattedAddress.street = postalAddress.addressLines[0];
      }
      formattedAddress.city = postalAddress.locality;
      formattedAddress.state = postalAddress.administrativeArea;
      formattedAddress.postalCode = postalAddress.postalCode;
      formattedAddress.country = postalAddress.regionCode;
    }

    return formattedAddress;
  }

  /**
   * Get coordinates from place details response
   * @param placeDetails Place details response
   * @returns Coordinates or null if not available
   */
  getCoordinates(
    placeDetails: GoogleMapsPlaceDetailsResponse,
  ): Coordinates | null {
    return placeDetails.location || null;
  }

  /**
   * Create location bias for autocomplete requests
   * @param latitude Latitude coordinate
   * @param longitude Longitude coordinate
   * @param radius Radius in meters
   * @returns Location bias object
   */
  createLocationBias(latitude: number, longitude: number, radius: number) {
    return {
      circle: {
        center: {
          latitude,
          longitude,
        },
        radius,
      },
    };
  }

  /**
   * Get field mask for specific detail level
   * @param level Detail level
   * @returns Field mask string
   */
  getFieldMask(level: PlaceDetailLevel): string {
    return this.fieldMasks[level];
  }

  /**
   * Create custom field mask
   * @param fields Array of field names
   * @returns Field mask string
   */
  createCustomFieldMask(fields: string[]): string {
    return fields.join(',');
  }

  /**
   * Validate place ID format
   * @param placeId Place ID to validate
   * @returns True if valid format
   */
  isValidPlaceId(placeId: string): boolean {
    // Google Place IDs typically start with specific prefixes
    const validPrefixes = ['ChIJ', 'GhIJ', 'EhIJ', 'EkIJ', 'ElIJ'];
    return (
      validPrefixes.some((prefix) => placeId.startsWith(prefix)) &&
      placeId.length > 10
    );
  }

  /**
   * Get supported place types
   * @returns Array of supported place types
   */
  getSupportedPlaceTypes(): string[] {
    return [
      'accounting',
      'airport',
      'amusement_park',
      'aquarium',
      'art_gallery',
      'atm',
      'bakery',
      'bank',
      'bar',
      'beauty_salon',
      'bicycle_store',
      'book_store',
      'bowling_alley',
      'bus_station',
      'cafe',
      'campground',
      'car_dealer',
      'car_rental',
      'car_repair',
      'car_wash',
      'casino',
      'cemetery',
      'church',
      'city_hall',
      'clothing_store',
      'convenience_store',
      'courthouse',
      'dentist',
      'department_store',
      'doctor',
      'drugstore',
      'electrician',
      'electronics_store',
      'embassy',
      'fire_station',
      'florist',
      'funeral_home',
      'furniture_store',
      'gas_station',
      'gym',
      'hair_care',
      'hardware_store',
      'hindu_temple',
      'home_goods_store',
      'hospital',
      'insurance_agency',
      'jewelry_store',
      'laundry',
      'lawyer',
      'library',
      'light_rail_station',
      'liquor_store',
      'local_government_office',
      'locksmith',
      'lodging',
      'meal_delivery',
      'meal_takeaway',
      'mosque',
      'movie_rental',
      'movie_theater',
      'moving_company',
      'museum',
      'night_club',
      'painter',
      'park',
      'parking',
      'pet_store',
      'pharmacy',
      'physiotherapist',
      'plumber',
      'police',
      'post_office',
      'primary_school',
      'real_estate_agency',
      'restaurant',
      'roofing_contractor',
      'rv_park',
      'school',
      'secondary_school',
      'shoe_store',
      'shopping_mall',
      'spa',
      'stadium',
      'storage',
      'store',
      'subway_station',
      'supermarket',
      'synagogue',
      'taxi_stand',
      'tourist_attraction',
      'train_station',
      'transit_station',
      'travel_agency',
      'university',
      'veterinary_care',
      'zoo',
    ];
  }
}
