# Kakao Map Library for NestJS

A comprehensive NestJS library for integrating with Kakao Maps API, providing place search functionality similar to Google Maps API.

## Features

- 🗺️ **Place Search by Keyword** - Search for places using keywords
- 📍 **Location-based Search** - Search within specific coordinates and radius
- 🏷️ **Category Filtering** - Filter results by category (restaurants, cafes, hospitals, etc.)
- 📄 **Pagination Support** - Handle large result sets with pagination
- 🔧 **TypeScript Support** - Fully typed interfaces and DTOs
- 🛡️ **Input Validation** - Built-in validation using class-validator
- 📚 **Swagger Documentation** - API documentation ready
- 🚀 **NestJS Integration** - Seamless integration with NestJS ecosystem

## Installation

This library is already integrated into the watch-backend monorepo. To use it in your NestJS module:

```typescript
import { KakaoMapModule } from '@watch/kakao-map';

@Module({
  imports: [KakaoMapModule],
  // ... other configurations
})
export class YourModule {}
```

## Environment Configuration

Add your Kakao REST API key to your environment variables:

```env
KAKAO_REST_API_KEY=your_kakao_rest_api_key_here
```

You can get your API key from [Kakao Developers Console](https://developers.kakao.com/).

## Usage Examples

### Basic Setup

```typescript
import { Injectable } from '@nestjs/common';
import { KakaoMapService } from '@watch/kakao-map';

@Injectable()
export class PlaceService {
  constructor(private readonly kakaoMapService: KakaoMapService) {}
}
```

### Simple Keyword Search

```typescript
async searchPlaces(keyword: string) {
  const result = await this.kakaoMapService.searchPlacesByKeyword(keyword);
  
  console.log(`Found ${result.meta.total_count} places`);
  return result.documents;
}
```

### Location-based Search

```typescript
async searchNearbyPlaces(keyword: string, lat: number, lng: number) {
  const result = await this.kakaoMapService.searchPlacesByKeyword(keyword, {
    coordinates: { latitude: lat, longitude: lng },
    radius: 5000, // 5km radius
    sort: 'distance'
  });
  
  return result.documents;
}
```

### Category-based Search

```typescript
import { KakaoCategoryGroupCode } from '@watch/kakao-map';

async findRestaurants(lat: number, lng: number) {
  const result = await this.kakaoMapService.searchPlacesByCategory(
    KakaoCategoryGroupCode.RESTAURANT,
    { latitude: lat, longitude: lng },
    3000, // 3km radius
    {
      size: 10,
      sort: 'distance'
    }
  );
  
  return result.documents;
}
```

### Advanced Search with Full Options

```typescript
import { KakaoPlaceSearchRequest } from '@watch/kakao-map';

async advancedSearch() {
  const searchRequest: KakaoPlaceSearchRequest = {
    query: '카카오프렌즈',
    category_group_code: 'MT1', // Supermarket
    x: '127.06283102249932', // longitude
    y: '37.514322572335935',  // latitude
    radius: 10000,
    page: 1,
    size: 15,
    sort: 'accuracy'
  };
  
  const result = await this.kakaoMapService.searchPlaces(searchRequest);
  return result;
}
```

### Extract Place Information

```typescript
async getPlaceDetails(keyword: string) {
  const result = await this.kakaoMapService.searchPlacesByKeyword(keyword);
  
  // Extract first place info
  const firstPlace = this.kakaoMapService.extractPlaceInfo(result, 0);
  
  // Extract all places info
  const allPlaces = this.kakaoMapService.extractAllPlacesInfo(result);
  
  return { firstPlace, allPlaces };
}
```

### Distance Calculation

```typescript
async calculateDistance() {
  const coord1 = { latitude: 37.5665, longitude: 126.9780 }; // Seoul
  const coord2 = { latitude: 37.5519, longitude: 126.9918 }; // Gangnam
  
  const distance = this.kakaoMapService.calculateDistance(coord1, coord2);
  console.log(`Distance: ${distance} meters`);
  
  return distance;
}
```

## API Reference

### KakaoMapService Methods

#### `searchPlaces(request: KakaoPlaceSearchRequest)`
Performs a comprehensive place search with all available options.

#### `searchPlacesByKeyword(keyword: string, options?)`
Simplified place search by keyword with optional location and filtering.

#### `searchPlacesByCategory(category: KakaoCategoryGroupCode, center: Coordinates, radius?: number, options?)`
Search for places within a specific category and location.

#### `extractPlaceInfo(response: KakaoPlaceSearchResponse, index?: number)`
Extract place information from API response at specific index.

#### `extractAllPlacesInfo(response: KakaoPlaceSearchResponse)`
Extract all place information from API response.

#### `extractPlaceId(response: KakaoPlaceSearchResponse, index?: number)`
Extract place ID from API response.

#### `getCoordinates(place: KakaoDocument)`
Get coordinates from place document.

#### `calculateDistance(coord1: Coordinates, coord2: Coordinates)`
Calculate distance between two coordinates in meters.

#### `getSupportedCategories()`
Get list of all supported category codes with descriptions.

## Category Group Codes

| Code | Category | Description |
|------|----------|-------------|
| MT1 | Supermarket | 대형마트 |
| CS2 | Convenience Store | 편의점 |
| PS3 | Daycare Center | 어린이집, 유치원 |
| SC4 | School | 학교 |
| AC5 | Academy | 학원 |
| PK6 | Parking Lot | 주차장 |
| OL7 | Gas Station | 주유소, LPG충전소 |
| SW8 | Subway Station | 지하철역 |
| BK9 | Bank | 은행 |
| CT1 | Cultural Facility | 문화시설 |
| AG2 | Real Estate | 중개업소 |
| PO3 | Public Institution | 공공기관 |
| AT4 | Tourist Attraction | 관광명소 |
| AD5 | Accommodation | 숙박 |
| FD6 | Restaurant | 음식점 |
| CE7 | Cafe | 카페 |
| HP8 | Hospital | 병원 |
| PM9 | Pharmacy | 약국 |

## DTOs and Validation

The library includes comprehensive DTOs with validation:

- `KakaoPlaceSearchRequestDto` - Request validation
- `CoordinatesDto` - Coordinates validation
- `SearchAreaDto` - Search area validation
- `ExtractedPlaceInfoDto` - Response data validation

Example with validation:

```typescript
import { Body, Controller, Post } from '@nestjs/common';
import { KakaoPlaceSearchRequestDto } from '@watch/kakao-map';

@Controller('places')
export class PlaceController {
  constructor(private readonly kakaoMapService: KakaoMapService) {}
  
  @Post('search')
  async searchPlaces(@Body() searchDto: KakaoPlaceSearchRequestDto) {
    return this.kakaoMapService.searchPlaces(searchDto);
  }
}
```

## Error Handling

The service handles various error scenarios:

- **400 Bad Request** - Invalid parameters
- **401 Unauthorized** - Invalid API key
- **403 Forbidden** - API quota exceeded
- **429 Too Many Requests** - Rate limit exceeded
- **500 Internal Server Error** - Server errors
- **Request Timeout** - Network timeout

```typescript
try {
  const result = await this.kakaoMapService.searchPlacesByKeyword('test');
  return result;
} catch (error) {
  if (error.status === 401) {
    // Handle invalid API key
  } else if (error.status === 403) {
    // Handle quota exceeded
  }
  // Handle other errors
}
```

## Response Structure

### KakaoPlaceSearchResponse

```typescript
{
  meta: {
    total_count: number;      // Total number of results found
    pageable_count: number;   // Number of results available for paging
    is_end: boolean;          // Whether this is the last page
    same_name: {              // Region analysis
      region: string[];
      keyword: string;
      selected_region: string;
    }
  },
  documents: [{               // Array of place results
    id: string;               // Place ID
    place_name: string;       // Place name
    category_name: string;    // Category hierarchy
    category_group_code: string;
    category_group_name: string;
    phone: string;            // Phone number
    address_name: string;     // Full address
    road_address_name: string; // Road address
    x: string;                // Longitude
    y: string;                // Latitude
    place_url: string;        // Kakao Map URL
    distance?: string;        // Distance in meters (if coordinates provided)
  }]
}
```

## Testing

Run the included test to verify the library:

```bash
node test-kakao-map.js
```

This will verify:
- TypeScript compilation
- Export definitions
- File structure
- Configuration

## Contributing

1. Follow the existing code patterns
2. Add proper TypeScript types
3. Include input validation
4. Add error handling
5. Update documentation

## License

This library is part of the watch-backend monorepo and follows the same license terms.
