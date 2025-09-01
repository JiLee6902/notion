import { BaseError } from '../interface/base-error.interface';

export const GoogleMapsError = {
  // Validation Errors (00001-00010)
  INVALID_INPUT_PARAMETER: {
    error_id: 'GOOGLE_MAPS_00001',
    error_message_en: 'Invalid input parameter provided',
    error_message_ko: '제공된 입력 매개변수가 유효하지 않습니다',
  },
  LOCATION_BIAS_MISSING_PARAMETERS: {
    error_id: 'GOOGLE_MAPS_00002',
    error_message_en: 'Location bias requires both lat and lng parameters',
    error_message_ko:
      '위치 편향을 위해서는 위도와 경도 매개변수가 모두 필요합니다',
  },
  INVALID_PLACE_ID_FORMAT: {
    error_id: 'GOOGLE_MAPS_00003',
    error_message_en: 'Invalid place ID format',
    error_message_ko: '잘못된 장소 ID 형식입니다',
  },
  INVALID_RADIUS_PARAMETER: {
    error_id: 'GOOGLE_MAPS_00004',
    error_message_en: 'Invalid radius parameter provided',
    error_message_ko: '제공된 반경 매개변수가 유효하지 않습니다',
  },
  INVALID_LANGUAGE_CODE: {
    error_id: 'GOOGLE_MAPS_00005',
    error_message_en: 'Invalid language code provided',
    error_message_ko: '제공된 언어 코드가 유효하지 않습니다',
  },
  INVALID_REGION_CODE: {
    error_id: 'GOOGLE_MAPS_00006',
    error_message_en: 'Invalid region code provided',
    error_message_ko: '제공된 지역 코드가 유효하지 않습니다',
  },
  INVALID_DETAIL_LEVEL: {
    error_id: 'GOOGLE_MAPS_00007',
    error_message_en: 'Invalid detail level provided',
    error_message_ko: '제공된 상세 수준이 유효하지 않습니다',
  },
  INVALID_PLACE_TYPES: {
    error_id: 'GOOGLE_MAPS_00008',
    error_message_en: 'Invalid place types provided',
    error_message_ko: '제공된 장소 유형이 유효하지 않습니다',
  },
  MISSING_REQUIRED_PARAMETER: {
    error_id: 'GOOGLE_MAPS_00009',
    error_message_en: 'Missing required parameter',
    error_message_ko: '필수 매개변수가 누락되었습니다',
  },
  PARAMETER_OUT_OF_RANGE: {
    error_id: 'GOOGLE_MAPS_00010',
    error_message_en: 'Parameter value is out of allowed range',
    error_message_ko: '매개변수 값이 허용 범위를 벗어났습니다',
  },

  // External API Errors (00011-00020)
  GOOGLE_MAPS_API_ERROR: {
    error_id: 'GOOGLE_MAPS_00011',
    error_message_en: 'Google Maps API returned an error',
    error_message_ko: 'Google Maps API에서 오류가 반환되었습니다',
  },
  GOOGLE_MAPS_API_TIMEOUT: {
    error_id: 'GOOGLE_MAPS_00012',
    error_message_en: 'Google Maps API request timeout',
    error_message_ko: 'Google Maps API 요청 시간 초과',
  },
  GOOGLE_MAPS_API_QUOTA_EXCEEDED: {
    error_id: 'GOOGLE_MAPS_00013',
    error_message_en: 'Google Maps API quota exceeded',
    error_message_ko: 'Google Maps API 할당량이 초과되었습니다',
  },
  GOOGLE_MAPS_API_INVALID_REQUEST: {
    error_id: 'GOOGLE_MAPS_00014',
    error_message_en: 'Google Maps API invalid request',
    error_message_ko: 'Google Maps API 잘못된 요청',
  },
  GOOGLE_MAPS_API_PERMISSION_DENIED: {
    error_id: 'GOOGLE_MAPS_00015',
    error_message_en: 'Google Maps API permission denied',
    error_message_ko: 'Google Maps API 권한이 거부되었습니다',
  },
  GOOGLE_MAPS_API_UNAVAILABLE: {
    error_id: 'GOOGLE_MAPS_00016',
    error_message_en: 'Google Maps API service unavailable',
    error_message_ko: 'Google Maps API 서비스를 사용할 수 없습니다',
  },
  GOOGLE_MAPS_API_INVALID_RESPONSE: {
    error_id: 'GOOGLE_MAPS_00017',
    error_message_en: 'Google Maps API returned invalid response',
    error_message_ko: 'Google Maps API에서 잘못된 응답이 반환되었습니다',
  },
  GOOGLE_MAPS_API_KEY_INVALID: {
    error_id: 'GOOGLE_MAPS_00018',
    error_message_en: 'Google Maps API key is invalid',
    error_message_ko: 'Google Maps API 키가 유효하지 않습니다',
  },
  GOOGLE_MAPS_API_NOT_FOUND: {
    error_id: 'GOOGLE_MAPS_00019',
    error_message_en: 'Google Maps API resource not found',
    error_message_ko: 'Google Maps API 리소스를 찾을 수 없습니다',
  },
  GOOGLE_MAPS_API_RATE_LIMITED: {
    error_id: 'GOOGLE_MAPS_00020',
    error_message_en: 'Google Maps API rate limit exceeded',
    error_message_ko: 'Google Maps API 요청 한도가 초과되었습니다',
  },

  // Business Logic Errors (00021-00030)
  AUTOCOMPLETE_ERROR: {
    error_id: 'GOOGLE_MAPS_00021',
    error_message_en: 'Error occurred during autocomplete operation',
    error_message_ko: '자동완성 작업 중 오류가 발생했습니다',
  },
  PLACE_DETAILS_ERROR: {
    error_id: 'GOOGLE_MAPS_00022',
    error_message_en: 'Error occurred while fetching place details',
    error_message_ko: '장소 세부정보를 가져오는 중 오류가 발생했습니다',
  },
  PLACE_NOT_FOUND: {
    error_id: 'GOOGLE_MAPS_00023',
    error_message_en: 'Place not found with provided ID',
    error_message_ko: '제공된 ID로 장소를 찾을 수 없습니다',
  },
  NO_RESULTS_FOUND: {
    error_id: 'GOOGLE_MAPS_00024',
    error_message_en: 'No results found for the given search criteria',
    error_message_ko: '주어진 검색 조건에 대한 결과가 없습니다',
  },
  INSUFFICIENT_DATA: {
    error_id: 'GOOGLE_MAPS_00025',
    error_message_en: 'Insufficient data available for the requested operation',
    error_message_ko: '요청된 작업에 대한 데이터가 부족합니다',
  },
  RESPONSE_TRANSFORMATION_ERROR: {
    error_id: 'GOOGLE_MAPS_00026',
    error_message_en: 'Error occurred while transforming API response',
    error_message_ko: 'API 응답을 변환하는 중 오류가 발생했습니다',
  },
  FILTERING_ERROR: {
    error_id: 'GOOGLE_MAPS_00027',
    error_message_en: 'Error occurred while filtering search results',
    error_message_ko: '검색 결과를 필터링하는 중 오류가 발생했습니다',
  },
  LOCATION_BIAS_ERROR: {
    error_id: 'GOOGLE_MAPS_00028',
    error_message_en: 'Error occurred while applying location bias',
    error_message_ko: '위치 편향을 적용하는 중 오류가 발생했습니다',
  },
  VALIDATION_ERROR: {
    error_id: 'GOOGLE_MAPS_00029',
    error_message_en: 'Request validation failed',
    error_message_ko: '요청 검증에 실패했습니다',
  },
  PROCESSING_ERROR: {
    error_id: 'GOOGLE_MAPS_00030',
    error_message_en: 'Error occurred during request processing',
    error_message_ko: '요청 처리 중 오류가 발생했습니다',
  },

  // System/Network Errors (00031-00040)
  NETWORK_ERROR: {
    error_id: 'GOOGLE_MAPS_00031',
    error_message_en: 'Network error occurred',
    error_message_ko: '네트워크 오류가 발생했습니다',
  },
  CONNECTION_TIMEOUT: {
    error_id: 'GOOGLE_MAPS_00032',
    error_message_en: 'Connection timeout occurred',
    error_message_ko: '연결 시간 초과가 발생했습니다',
  },
  SERVICE_UNAVAILABLE: {
    error_id: 'GOOGLE_MAPS_00033',
    error_message_en: 'Google Maps service is temporarily unavailable',
    error_message_ko: 'Google Maps 서비스를 일시적으로 사용할 수 없습니다',
  },
  INTERNAL_SERVER_ERROR: {
    error_id: 'GOOGLE_MAPS_00034',
    error_message_en: 'Internal server error occurred',
    error_message_ko: '내부 서버 오류가 발생했습니다',
  },
  CONFIGURATION_ERROR: {
    error_id: 'GOOGLE_MAPS_00035',
    error_message_en: 'Google Maps configuration error',
    error_message_ko: 'Google Maps 구성 오류',
  },
  DEPENDENCY_ERROR: {
    error_id: 'GOOGLE_MAPS_00036',
    error_message_en: 'Dependency service error occurred',
    error_message_ko: '종속성 서비스 오류가 발생했습니다',
  },
  MEMORY_LIMIT_ERROR: {
    error_id: 'GOOGLE_MAPS_00037',
    error_message_en: 'Memory limit exceeded during processing',
    error_message_ko: '처리 중 메모리 한도가 초과되었습니다',
  },
  CONCURRENT_REQUEST_LIMIT: {
    error_id: 'GOOGLE_MAPS_00038',
    error_message_en: 'Concurrent request limit exceeded',
    error_message_ko: '동시 요청 한도가 초과되었습니다',
  },
  CACHE_ERROR: {
    error_id: 'GOOGLE_MAPS_00039',
    error_message_en: 'Cache operation error occurred',
    error_message_ko: '캐시 작업 오류가 발생했습니다',
  },
  UNKNOWN_ERROR: {
    error_id: 'GOOGLE_MAPS_00040',
    error_message_en: 'Unknown error occurred',
    error_message_ko: '알 수 없는 오류가 발생했습니다',
  },
} satisfies Record<string, BaseError>;
