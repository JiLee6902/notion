// Location and geometry interfaces
export interface Coordinates {
  latitude: number;
  longitude: number;
}

// Kakao API Response structures
export interface KakaoMeta {
  total_count: number;
  pageable_count: number;
  is_end: boolean;
  same_name: RegionInfo;
}

export interface RegionInfo {
  region: string[];
  keyword: string;
  selected_region: string;
}

export interface KakaoDocument {
  id: string;
  place_name: string;
  category_name: string;
  category_group_code: string;
  category_group_name: string;
  phone: string;
  address_name: string;
  road_address_name: string;
  x: string; // longitude
  y: string; // latitude
  place_url: string;
  distance?: string; // Only returned if x and y are specified
}

export interface KakaoPlaceSearchResponse {
  meta: KakaoMeta;
  documents: KakaoDocument[];
}

// Request interfaces
export interface KakaoPlaceSearchRequest {
  query: string;
  category_group_code?: string;
  x?: string; // longitude for center coordinate
  y?: string; // latitude for center coordinate
  radius?: number; // 0-20000 meters
  rect?: string; // left X, left Y, right X, right Y
  page?: number; // 1-45
  size?: number; // 1-15
  sort?: 'accuracy' | 'distance';
}

// Category Group Codes enum
export enum KakaoCategoryGroupCode {
  SUPERMARKET = 'MT1',
  CONVENIENCE_STORE = 'CS2',
  DAYCARE_CENTER = 'PS3',
  SCHOOL = 'SC4',
  HAGWON = 'AC5',
  PARKING_LOT = 'PK6',
  GAS_STATION = 'OL7',
  SUBWAY_STATION = 'SW8',
  BANK = 'BK9',
  CULTURAL_FACILITY = 'CT1',
  REAL_ESTATE = 'AG2',
  PUBLIC_INSTITUTION = 'PO3',
  ATTRACTION = 'AT4',
  ACCOMMODATION = 'AD5',
  RESTAURANT = 'FD6',
  CAFE = 'CE7',
  HOSPITAL = 'HP8',
  PHARMACY = 'PM9',
}

// Service helper interfaces
export interface ExtractedPlaceInfo {
  id: string;
  placeName: string;
  categoryName: string;
  address: string;
  roadAddress: string;
  coordinates: Coordinates;
  phone?: string;
  placeUrl: string;
  distance?: number;
}

export interface SearchArea {
  center?: Coordinates;
  radius?: number;
  rect?: {
    leftX: number;
    leftY: number;
    rightX: number;
    rightY: number;
  };
}

// Error interfaces
export interface KakaoApiError {
  error: {
    code: number;
    message: string;
    status: string;
    details?: any[];
  };
}

// Sort options type
export type KakaoSortOption = 'accuracy' | 'distance';

// Configuration interface
export interface KakaoMapConfig {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
}
