import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { DtoResponse, RateLimit, RateLimitGuard } from '@watch/common';
import {
  AutocompleteQueryDto,
  GoogleAutocompleteResponseDto,
  PlaceDetailParamsDto,
  PlaceDetailQueryDto,
  PlaceDetailResponseDto,
  RateLimitErrorDto,
} from '../dto';
import { MapsService } from '../service';

@ApiTags('Maps')
@Controller('/api/public/v1/maps')
@UseGuards(RateLimitGuard)
export class MapsController {
  constructor(private readonly mapsService: MapsService) {}

  @Get('/autocomplete')
  @RateLimit('maps-autocomplete', 100, 3600) // 100 requests per hour
  @ApiOperation({
    summary: 'Places autocomplete search',
    description: `
    Search for places using Maps API with location bias support.
    
    **Rate Limit**: 100 requests per hour per IP address.
    `,
  })
  @ApiResponse({
    status: 200,
    description: 'Autocomplete suggestions retrieved successfully',
    type: GoogleAutocompleteResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request parameters',
    schema: {
      example: {
        statusCode: 400,
        message: ['input should not be empty'],
        error: 'Bad Request',
      },
    },
  })
  @ApiResponse({
    status: 429,
    description: 'Rate limit exceeded',
    type: RateLimitErrorDto,
  })
  @ApiResponse({
    status: 500,
    description: 'Internal server error',
    schema: {
      example: {
        statusCode: 500,
        message: 'Failed to perform autocomplete search',
        error: 'Internal Server Error',
      },
    },
  })
  async autocomplete(
    @Query() query: AutocompleteQueryDto,
  ): Promise<DtoResponse<GoogleAutocompleteResponseDto>> {
    return DtoResponse.ok(await this.mapsService.autocomplete(query));
  }

  // @Get('/places/:placeId')
  // @RateLimit('maps-places', 50, 3600) // 50 requests per hour
  // @ApiOperation({
  //   summary: 'Get place details',
  //   description: `
  //   Get detailed information about a specific place using Maps API.
  //
  //   **Rate Limit**: 50 requests per hour per IP address.
  //   `,
  // })
  // @ApiResponse({
  //   status: 200,
  //   description: 'Place details retrieved successfully',
  //   type: PlaceDetailResponseDto,
  // })
  // @ApiResponse({
  //   status: 400,
  //   description: 'Invalid place ID or parameters',
  //   schema: {
  //     example: {
  //       statusCode: 400,
  //       message: ['placeId should not be empty'],
  //       error: 'Bad Request',
  //     },
  //   },
  // })
  // @ApiResponse({
  //   status: 404,
  //   description: 'Place not found',
  //   schema: {
  //     example: {
  //       statusCode: 404,
  //       message: 'Place not found',
  //       error: 'Not Found',
  //     },
  //   },
  // })
  // @ApiResponse({
  //   status: 429,
  //   description: 'Rate limit exceeded',
  //   type: RateLimitErrorDto,
  // })
  // @ApiResponse({
  //   status: 500,
  //   description: 'Internal server error',
  //   schema: {
  //     example: {
  //       statusCode: 500,
  //       message: 'Failed to get place details',
  //       error: 'Internal Server Error',
  //     },
  //   },
  // })
  // async getPlaceDetails(
  //   @Param() params: PlaceDetailParamsDto,
  //   @Query() query: PlaceDetailQueryDto,
  // ): Promise<DtoResponse<PlaceDetailResponseDto>> {
  //   return this.mapsService.getPlaceDetails(params, query);
  // }
}
