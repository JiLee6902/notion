import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppLoggerService } from '@watch/logger';
import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  KakaoPlaceSearchResponse,
  KakaoPlaceSearchRequest,
  KakaoDocument,
  ExtractedPlaceInfo,
  Coordinates,
  KakaoCategoryGroupCode,
  KakaoSortOption,
  KakaoApiError,
  KakaoMapConfig,
} from './interfaces/kakao-map.interface';

@Injectable()
export class KakaoMapService {
  private readonly httpClient: AxiosInstance;
  private readonly apiKey: string;
  private readonly baseUrl: string = 'https://dapi.kakao.com/v2/local';

  constructor(
    private readonly configService: ConfigService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(KakaoMapService.name);
    this.apiKey = this.configService.get<string>('KAKAO_REST_API_KEY') || '';
    if (!this.apiKey) {
      throw new Error(
        'KAKAO_REST_API_KEY is required in environment variables',
      );
    }

    this.httpClient = axios.create({
      baseURL: this.baseUrl,
      timeout: 10000,
      headers: {
        Authorization: `KakaoAK ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    // Add request/response interceptors for logging
    this.httpClient.interceptors.request.use(
      (config) => {
        this.logger.log('Kakao API Request', {
          method: config.method?.toUpperCase(),
          url: config.url,
        });
        return config;
      },
      (error) => {
        this.logger.error('Kakao API Request Error', {}, error);
        return Promise.reject(error);
      },
    );

    this.httpClient.interceptors.response.use(
      (response) => {
        this.logger.log('Kakao API Response', {
          status: response.status,
          resultCount: response.data?.meta?.total_count || 0,
        });
        return response;
      },
      (error) => {
        this.logger.error(
          'Kakao API Response Error',
          {
            data: error.response?.data || error.message,
          },
          error,
        );
        return Promise.reject(error);
      },
    );
  }

  /**
   * Search places by keyword using Kakao Local API
   */
  async searchPlaces(
    request: KakaoPlaceSearchRequest,
  ): Promise<KakaoPlaceSearchResponse> {
    try {
      // Validate required fields
      if (!request.query) {
        throw new HttpException(
          'Query parameter is required',
          HttpStatus.BAD_REQUEST,
        );
      }

      // Validate coordinates if distance sort is used
      if (request.sort === 'distance' && (!request.x || !request.y)) {
        throw new HttpException(
          'X and Y coordinates are required when sorting by distance',
          HttpStatus.BAD_REQUEST,
        );
      }

      // Build query parameters
      const params = this.buildQueryParams(request);

      const response: AxiosResponse<KakaoPlaceSearchResponse> =
        await this.httpClient.get('/search/keyword.json', { params });

      return response.data;
    } catch (error) {
      this.logger.error(
        'Failed to search places',
        { query: request.query },
        error,
      );
      this.handleApiError(error);
    }
  }

  /**
   * Search places by keyword with simplified parameters
   */
  async searchPlacesByKeyword(
    keyword: string,
    options?: {
      coordinates?: Coordinates;
      radius?: number;
      category?: KakaoCategoryGroupCode;
      page?: number;
      size?: number;
      sort?: KakaoSortOption;
    },
  ): Promise<KakaoPlaceSearchResponse> {
    const request: KakaoPlaceSearchRequest = {
      query: keyword,
      x: options?.coordinates?.longitude?.toString(),
      y: options?.coordinates?.latitude?.toString(),
      radius: options?.radius,
      category_group_code: options?.category,
      page: options?.page || 1,
      size: options?.size || 15,
      sort: options?.sort || 'accuracy',
    };

    return this.searchPlaces(request);
  }

  /**
   * Search places by category within a specific area
   */
  async searchPlacesByCategory(
    category: KakaoCategoryGroupCode,
    center: Coordinates,
    radius: number = 5000,
    options?: {
      page?: number;
      size?: number;
      sort?: KakaoSortOption;
    },
  ): Promise<KakaoPlaceSearchResponse> {
    const request: KakaoPlaceSearchRequest = {
      query: this.getCategoryDisplayName(category),
      category_group_code: category,
      x: center.longitude.toString(),
      y: center.latitude.toString(),
      radius,
      page: options?.page || 1,
      size: options?.size || 15,
      sort: options?.sort || 'distance',
    };

    return this.searchPlaces(request);
  }

  /**
   * Extract place information from Kakao API response
   */
  extractPlaceInfo(
    response: KakaoPlaceSearchResponse,
    index: number = 0,
  ): ExtractedPlaceInfo | null {
    try {
      if (
        !response.documents ||
        response.documents.length === 0 ||
        index >= response.documents.length
      ) {
        return null;
      }

      const place = response.documents[index];
      return this.convertDocumentToPlaceInfo(place);
    } catch (error) {
      this.logger.error('Failed to extract place info', { index }, error);
      return null;
    }
  }

  /**
   * Extract all places information from Kakao API response
   */
  extractAllPlacesInfo(
    response: KakaoPlaceSearchResponse,
  ): ExtractedPlaceInfo[] {
    try {
      if (!response.documents || response.documents.length === 0) {
        return [];
      }

      return response.documents.map((place) =>
        this.convertDocumentToPlaceInfo(place),
      );
    } catch (error) {
      this.logger.error('Failed to extract all places info', {}, error);
      return [];
    }
  }

  /**
   * Get place ID from response
   */
  extractPlaceId(
    response: KakaoPlaceSearchResponse,
    index: number = 0,
  ): string | null {
    try {
      if (
        !response.documents ||
        response.documents.length === 0 ||
        index >= response.documents.length
      ) {
        return null;
      }

      return response.documents[index].id;
    } catch (error) {
      this.logger.error('Failed to extract place ID', { index }, error);
      return null;
    }
  }

  /**
   * Get coordinates from place document
   */
  getCoordinates(place: KakaoDocument): Coordinates {
    return {
      latitude: parseFloat(place.y),
      longitude: parseFloat(place.x),
    };
  }

  /**
   * Check if coordinates are valid
   */
  isValidCoordinates(coordinates: Coordinates): boolean {
    return (
      coordinates.latitude >= -90 &&
      coordinates.latitude <= 90 &&
      coordinates.longitude >= -180 &&
      coordinates.longitude <= 180
    );
  }

  /**
   * Calculate distance between two coordinates in meters
   */
  calculateDistance(coord1: Coordinates, coord2: Coordinates): number {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (coord1.latitude * Math.PI) / 180;
    const φ2 = (coord2.latitude * Math.PI) / 180;
    const Δφ = ((coord2.latitude - coord1.latitude) * Math.PI) / 180;
    const Δλ = ((coord2.longitude - coord1.longitude) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
  }

  /**
   * Get all supported category codes
   */
  getSupportedCategories(): {
    code: KakaoCategoryGroupCode;
    name: string;
    description: string;
  }[] {
    return [
      {
        code: KakaoCategoryGroupCode.SUPERMARKET,
        name: 'Supermarket',
        description: '대형마트',
      },
      {
        code: KakaoCategoryGroupCode.CONVENIENCE_STORE,
        name: 'Convenience Store',
        description: '편의점',
      },
      {
        code: KakaoCategoryGroupCode.DAYCARE_CENTER,
        name: 'Daycare Center',
        description: '어린이집, 유치원',
      },
      {
        code: KakaoCategoryGroupCode.SCHOOL,
        name: 'School',
        description: '학교',
      },
      {
        code: KakaoCategoryGroupCode.HAGWON,
        name: 'Academy',
        description: '학원',
      },
      {
        code: KakaoCategoryGroupCode.PARKING_LOT,
        name: 'Parking Lot',
        description: '주차장',
      },
      {
        code: KakaoCategoryGroupCode.GAS_STATION,
        name: 'Gas Station',
        description: '주유소, LPG충전소',
      },
      {
        code: KakaoCategoryGroupCode.SUBWAY_STATION,
        name: 'Subway Station',
        description: '지하철역',
      },
      { code: KakaoCategoryGroupCode.BANK, name: 'Bank', description: '은행' },
      {
        code: KakaoCategoryGroupCode.CULTURAL_FACILITY,
        name: 'Cultural Facility',
        description: '문화시설',
      },
      {
        code: KakaoCategoryGroupCode.REAL_ESTATE,
        name: 'Real Estate',
        description: '중개업소',
      },
      {
        code: KakaoCategoryGroupCode.PUBLIC_INSTITUTION,
        name: 'Public Institution',
        description: '공공기관',
      },
      {
        code: KakaoCategoryGroupCode.ATTRACTION,
        name: 'Tourist Attraction',
        description: '관광명소',
      },
      {
        code: KakaoCategoryGroupCode.ACCOMMODATION,
        name: 'Accommodation',
        description: '숙박',
      },
      {
        code: KakaoCategoryGroupCode.RESTAURANT,
        name: 'Restaurant',
        description: '음식점',
      },
      { code: KakaoCategoryGroupCode.CAFE, name: 'Cafe', description: '카페' },
      {
        code: KakaoCategoryGroupCode.HOSPITAL,
        name: 'Hospital',
        description: '병원',
      },
      {
        code: KakaoCategoryGroupCode.PHARMACY,
        name: 'Pharmacy',
        description: '약국',
      },
    ];
  }

  /**
   * Private helper methods
   */
  private buildQueryParams(
    request: KakaoPlaceSearchRequest,
  ): Record<string, any> {
    const params: Record<string, any> = {
      query: request.query,
    };

    if (request.category_group_code) {
      params.category_group_code = request.category_group_code;
    }

    if (request.x) {
      params.x = request.x;
    }

    if (request.y) {
      params.y = request.y;
    }

    if (request.radius) {
      params.radius = request.radius;
    }

    if (request.rect) {
      params.rect = request.rect;
    }

    if (request.page) {
      params.page = request.page;
    }

    if (request.size) {
      params.size = request.size;
    }

    if (request.sort) {
      params.sort = request.sort;
    }

    return params;
  }

  private convertDocumentToPlaceInfo(place: KakaoDocument): ExtractedPlaceInfo {
    return {
      id: place.id,
      placeName: place.place_name,
      categoryName: place.category_name,
      address: place.address_name,
      roadAddress: place.road_address_name,
      coordinates: this.getCoordinates(place),
      phone: place.phone || undefined,
      placeUrl: place.place_url,
      distance: place.distance ? parseInt(place.distance) : undefined,
    };
  }

  private getCategoryDisplayName(category: KakaoCategoryGroupCode): string {
    const categoryMap = {
      [KakaoCategoryGroupCode.SUPERMARKET]: '마트',
      [KakaoCategoryGroupCode.CONVENIENCE_STORE]: '편의점',
      [KakaoCategoryGroupCode.DAYCARE_CENTER]: '어린이집',
      [KakaoCategoryGroupCode.SCHOOL]: '학교',
      [KakaoCategoryGroupCode.HAGWON]: '학원',
      [KakaoCategoryGroupCode.PARKING_LOT]: '주차장',
      [KakaoCategoryGroupCode.GAS_STATION]: '주유소',
      [KakaoCategoryGroupCode.SUBWAY_STATION]: '지하철역',
      [KakaoCategoryGroupCode.BANK]: '은행',
      [KakaoCategoryGroupCode.CULTURAL_FACILITY]: '문화시설',
      [KakaoCategoryGroupCode.REAL_ESTATE]: '부동산',
      [KakaoCategoryGroupCode.PUBLIC_INSTITUTION]: '공공기관',
      [KakaoCategoryGroupCode.ATTRACTION]: '관광지',
      [KakaoCategoryGroupCode.ACCOMMODATION]: '숙박',
      [KakaoCategoryGroupCode.RESTAURANT]: '맛집',
      [KakaoCategoryGroupCode.CAFE]: '카페',
      [KakaoCategoryGroupCode.HOSPITAL]: '병원',
      [KakaoCategoryGroupCode.PHARMACY]: '약국',
    };

    return categoryMap[category] || '장소';
  }

  private handleApiError(error: any): never {
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data as KakaoApiError;

      switch (status) {
        case 400:
          throw new HttpException(
            'Bad Request - Invalid parameters',
            HttpStatus.BAD_REQUEST,
          );
        case 401:
          throw new HttpException(
            'Unauthorized - Invalid API key',
            HttpStatus.UNAUTHORIZED,
          );
        case 403:
          throw new HttpException(
            'Forbidden - API quota exceeded',
            HttpStatus.FORBIDDEN,
          );
        case 429:
          throw new HttpException(
            'Too Many Requests - Rate limit exceeded',
            HttpStatus.TOO_MANY_REQUESTS,
          );
        case 500:
          throw new HttpException(
            'Internal Server Error',
            HttpStatus.INTERNAL_SERVER_ERROR,
          );
        default:
          throw new HttpException(
            data?.error?.message || 'Kakao API Error',
            status,
          );
      }
    }

    if (error.code === 'ECONNABORTED') {
      throw new HttpException('Request timeout', HttpStatus.REQUEST_TIMEOUT);
    }

    throw new HttpException(
      'Service unavailable',
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  }
}
