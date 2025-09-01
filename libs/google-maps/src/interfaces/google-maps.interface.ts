// Location and geometry interfaces
export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Circle {
  center: Coordinates;
  radius: number;
}

export interface LocationBias {
  circle?: Circle;
}

// Autocomplete interfaces
export interface Text {
  text: string;
  matches?: Array<{
    endOffset: number;
  }>;
}

export interface StructuredFormat {
  mainText: Text;
  secondaryText?: Text;
}

export interface Place {
  id: string;
  name?: string;
  displayName?: Text;
}

export interface PlacePrediction {
  place: Place;
  placeId: string;
  text: Text;
  structuredFormat: StructuredFormat;
  types: string[];
}

export interface AutocompleteSuggestion {
  placePrediction: PlacePrediction;
}

export interface GoogleMapsAutocompleteResponse {
  suggestions: AutocompleteSuggestion[];
}

// Place details interfaces
export interface PostalAddress {
  regionCode: string;
  languageCode: string;
  postalCode?: string;
  sortingCode?: string;
  administrativeArea?: string;
  locality?: string;
  sublocality?: string;
  addressLines: string[];
}

export interface DisplayName {
  text: string;
  languageCode: string;
}

export interface GoogleMapsPlaceDetailsResponse {
  id: string;
  displayName?: DisplayName;
  formattedAddress?: string;
  postalAddress?: PostalAddress;
  location?: Coordinates;
  viewport?: {
    low: Coordinates;
    high: Coordinates;
  };
  types?: string[];
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  rating?: number;
  userRatingCount?: number;
  businessStatus?: string;
  priceLevel?: string;
  openingHours?: {
    periods: Array<{
      open: {
        day: number;
        hour: number;
        minute: number;
      };
      close?: {
        day: number;
        hour: number;
        minute: number;
      };
    }>;
    weekdayDescriptions: string[];
  };
}

// Request interfaces
export interface GoogleMapsAutocompleteRequest {
  input: string;
  locationBias?: LocationBias;
  includedRegionCodes?: string[];
  languageCode?: string;
  sessionToken?: string;
}

export interface GoogleMapsPlaceDetailsRequest {
  placeId: string;
  fieldMask: string;
  languageCode?: string;
  sessionToken?: string;
}

// Field mask types
export type PlaceDetailLevel = 'basic' | 'contact' | 'detailed' | 'full';

export interface GoogleMapsFieldMasks {
  basic: string;
  contact: string;
  detailed: string;
  full: string;
}

// Service helper interfaces
export interface ExtractedPlaceInfo {
  placeId: string;
  displayName: string;
  formattedAddress: string;
  types: string[];
}

export interface FormattedAddress {
  full: string;
  street?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

// Error interfaces
export interface GoogleMapsApiError {
  error: {
    code: number;
    message: string;
    status: string;
    details?: any[];
  };
}
