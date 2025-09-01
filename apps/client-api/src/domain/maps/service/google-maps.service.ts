import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, GoogleMapsError } from '@watch/error';
import { DtoResponse } from '@watch/common';
import {
  GoogleMapsAutocompleteRequest,
  GoogleMapsAutocompleteResponse,
  GoogleMapService,
} from '@watch/google-maps';
import {
  AutocompleteQueryDto,
  GoogleAutocompleteResponseDto,
  MapType,
  PlaceDetailParamsDto,
  PlaceDetailQueryDto,
  PlaceDetailResponseDto,
} from '../dto';

@Injectable()
export class GoogleMapsService {
  private readonly logger = new AppLoggerService(GoogleMapsService.name);

  constructor(
    private readonly googleMapService: GoogleMapService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(GoogleMapsService.name);
  }

  async autocomplete(
    query: AutocompleteQueryDto,
  ): Promise<GoogleAutocompleteResponseDto> {
    this.logger.log('Maps autocomplete request', {
      input: query.input,
      hasLocationBias: !!(query.lat && query.lng),
      radius: query.radius,
      mapType: query.mapType,
    });
    // Default to Google Maps
    try {
      // Validate location bias parameters
      this.validateLocationBiasParameters(query);

      // Build request for Google Maps service
      const googleMapsRequest = this.buildAutocompleteRequest(query);

      // Call Google Maps service
      const result =
        await this.googleMapService.autocomplete(googleMapsRequest);

      // Filter by place types if specified
      const filteredResult = this.filterByPlaceTypes(result);

      // Transform to response DTO
      const responseDto = GoogleAutocompleteResponseDto.create(filteredResult);

      this.logger.log('Maps autocomplete completed', {
        input: query.input,
        resultCount: responseDto.suggestions.length,
        mapType: query.mapType,
      });

      return responseDto;
    } catch (error) {
      this.logger.error('Failed to perform Maps autocomplete', {
        input: query.input,
        hasLocationBias: !!(query.lat && query.lng),
        error: error.message,
        mapType: query.mapType,
      });

      throw this.errorHandlerService.handleError(
        GoogleMapsError.AUTOCOMPLETE_ERROR,
        error,
        { query },
      );
    }
  }

  async getPlaceDetails(
    params: PlaceDetailParamsDto,
    query?: PlaceDetailQueryDto,
  ): Promise<DtoResponse<PlaceDetailResponseDto>> {
    const mapType = query?.mapType || MapType.GOOGLE;

    this.logger.log('Maps place details request', {
      placeId: params.placeId,
      mapType: mapType,
    });

    // Route to appropriate service based on mapType
    if (mapType === MapType.KAKAO) {
      // return this.kakaoMapsService.getPlaceDetails(params);
    }

    // Default to Google Maps
    try {
      // Validate place ID format
      this.validatePlaceId(params.placeId);

      // Call Google Maps service
      const result = await this.googleMapService.getPlaceDetailsByLevel(
        params.placeId,
      );

      // Transform to response DTO
      const responseDto = PlaceDetailResponseDto.create(result);

      this.logger.log('Maps place details completed', {
        placeId: params.placeId,
        hasLocation: !!responseDto.location,
        hasContact: !!(
          responseDto.nationalPhoneNumber || responseDto.websiteUri
        ),
        mapType: mapType,
      });

      return DtoResponse.ok(responseDto);
    } catch (error) {
      this.logger.error('Failed to get Maps place details', {
        placeId: params.placeId,
        error: error.message,
        mapType: mapType,
      });

      throw this.errorHandlerService.handleError(
        GoogleMapsError.PLACE_DETAILS_ERROR,
        error,
        { placeId: params.placeId },
      );
    }
  }

  private validateLocationBiasParameters(query: AutocompleteQueryDto): void {
    if (
      query.lat !== undefined ||
      query.lng !== undefined ||
      query.radius !== undefined
    ) {
      if (query.lat === undefined || query.lng === undefined) {
        throw this.errorHandlerService.handleError(
          GoogleMapsError.LOCATION_BIAS_MISSING_PARAMETERS,
          new Error(
            GoogleMapsError.LOCATION_BIAS_MISSING_PARAMETERS.error_message_en,
          ),
          { lat: query.lat, lng: query.lng, radius: query.radius },
        );
      }
      if (query.radius === undefined) {
        query.radius = 1000; // Default radius in meters
      }
    }
  }

  private buildAutocompleteRequest(
    query: AutocompleteQueryDto,
  ): GoogleMapsAutocompleteRequest {
    return {
      input: query.input,
      locationBias:
        query.lat && query.lng
          ? {
              circle: {
                center: {
                  latitude: query.lat,
                  longitude: query.lng,
                },
                radius: query.radius || 1000,
              },
            }
          : undefined,
    };
  }

  private filterByPlaceTypes(
    result: GoogleMapsAutocompleteResponse,
    types?: string[],
  ): GoogleMapsAutocompleteResponse {
    if (!types || types.length === 0) {
      return result;
    }

    const filteredSuggestions =
      result.suggestions?.filter((suggestion) =>
        types.some((type: string) =>
          suggestion.placePrediction.types.includes(type),
        ),
      ) || [];

    return {
      ...result,
      suggestions: filteredSuggestions,
    };
  }

  private validatePlaceId(placeId: string): void {
    if (!this.googleMapService.isValidPlaceId(placeId)) {
      throw this.errorHandlerService.handleError(
        GoogleMapsError.INVALID_PLACE_ID_FORMAT,
        new Error(GoogleMapsError.INVALID_PLACE_ID_FORMAT.error_message_en),
        { placeId },
      );
    }
  }
}
