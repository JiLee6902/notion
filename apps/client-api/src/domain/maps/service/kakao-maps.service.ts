import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService } from '@watch/error';
import { DtoResponse } from '@watch/common';
import {
  KakaoMapService,
  KakaoPlaceSearchResponse,
  KakaoSortOption,
} from '@watch/kakao-map';
import { AutocompleteQueryDto, GoogleAutocompleteResponseDto } from '../dto';

@Injectable()
export class KakaoMapsService {
  private readonly logger = new AppLoggerService(KakaoMapsService.name);

  constructor(
    private readonly kakaoMapService: KakaoMapService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(KakaoMapsService.name);
  }

  async autocomplete(
    query: AutocompleteQueryDto,
  ): Promise<KakaoPlaceSearchResponse> {
    this.logger.log('Kakao Maps autocomplete request', {
      input: query.input,
      hasLocationBias: !!(query.lat && query.lng),
      radius: query.radius,
    });

    try {
      // Use KakaoMapService to search places by keyword
      const searchOptions = {
        coordinates:
          query.lat && query.lng
            ? {
                latitude: query.lat,
                longitude: query.lng,
              }
            : undefined,
        radius: query.radius,
        page: 1,
        size: 15,
        sort: (query.lat && query.lng
          ? 'distance'
          : 'accuracy') as KakaoSortOption,
      };

      return await this.kakaoMapService.searchPlacesByKeyword(
        query.input,
        searchOptions,
      );
    } catch (error) {
      this.logger.error('Failed to perform Kakao Maps autocomplete', {
        input: query.input,
        error: error.message,
      });
      return {
        meta: {
          total_count: 0,
          pageable_count: 0,
          is_end: true,
          same_name: {
            region: [],
            keyword: query.input,
            selected_region: '',
          },
        },
        documents: [],
      };
    }
  }

  private mapKakaoCategory(categoryGroupCode?: string): string[] {
    // Map Kakao category codes to Google Place types
    const categoryMap: Record<string, string[]> = {
      MT1: ['supermarket'], // 대형마트
      CS2: ['convenience_store'], // 편의점
      PS3: ['school'], // 어린이집, 유치원
      SC4: ['school'], // 학교
      AC5: ['school'], // 학원
      PK6: ['parking'], // 주차장
      OL7: ['gas_station'], // 주유소, LPG충전소
      SW8: ['subway_station', 'transit_station'], // 지하철역
      BK9: ['bank'], // 은행
      CT1: ['cultural_center'], // 문화시설
      AG2: ['real_estate_agency'], // 중개업소
      PO3: ['local_government_office'], // 공공기관
      AT4: ['tourist_attraction'], // 관광명소
      AD5: ['lodging'], // 숙박
      FD6: ['restaurant'], // 음식점
      CE7: ['cafe'], // 카페
      HP8: ['hospital'], // 병원
      PM9: ['pharmacy'], // 약국
    };

    return categoryGroupCode
      ? categoryMap[categoryGroupCode] || ['establishment']
      : ['establishment'];
  }
}
