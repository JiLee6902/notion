import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, GoogleMapsError } from '@watch/error';
import { DtoResponse } from '@watch/common';
import {
  GoogleMapsAutocompleteRequest,
  GoogleMapsAutocompleteResponse,
} from '@watch/google-maps';
import {
  AutocompleteQueryDto,
  MapType,
  PlaceDetailParamsDto,
  PlaceDetailQueryDto,
} from '../dto';
import { GoogleAutocompleteResponseDto, PlaceDetailResponseDto } from '../dto';
import { KakaoMapsService } from './kakao-maps.service';
import { GoogleMapsService } from './google-maps.service';

@Injectable()
export class MapsService {
  private readonly logger = new AppLoggerService(MapsService.name);

  constructor(
    private readonly googleMapsService: GoogleMapsService,
    private readonly kakaoMapsService: KakaoMapsService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(MapsService.name);
  }

  async autocomplete(query: AutocompleteQueryDto): Promise<any> {
    this.logger.log('Maps autocomplete request', {
      input: query.input,
      hasLocationBias: !!(query.lat && query.lng),
      radius: query.radius,
      mapType: query.mapType,
    });

    // Default to Google Maps
    try {
      // Route to appropriate service based on mapType
      if (query.mapType === MapType.KAKAO) {
        return this.kakaoMapsService.autocomplete(query);
      }
      if (query.mapType == MapType.GOOGLE) {
        const filteredResult = await this.googleMapsService.autocomplete(query);
        return GoogleAutocompleteResponseDto.create(filteredResult);
      }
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
}
