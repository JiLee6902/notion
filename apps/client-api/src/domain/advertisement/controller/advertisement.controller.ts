import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DtoResponse } from '@watch/common';
import { AdvertisementError, ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import {
  AdvertisementResponseDto,
  GetAdvertisemenByNumberAndTypeQueryDto,
  GetAdvertisementQueryDto,
} from '../dto';
import { AdvertisementService } from '../service';

@ApiTags('Advertisements')
@Controller('/api/public/v1/advertisements')
export class AdvertisementController {
  constructor(
    private readonly advertisementService: AdvertisementService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(AdvertisementController.name);
    this.errorHandlerService.setContext(AdvertisementController.name);
    this.logger.log('AdvertisementController initialized');
  }

  @ApiOperation({
    summary: 'Get all ads',
    description: 'if missing will return empty object for each missing slot',
  })
  @Get()
  async getAdsAvailable(
    @Query() query: GetAdvertisementQueryDto,
  ): Promise<DtoResponse<AdvertisementResponseDto[]>> {
    try {
      const response = await this.advertisementService.getAdsAvailable(query);
      return DtoResponse.ok<AdvertisementResponseDto[]>(response);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AdvertisementError.FETCH_ALL_ERROR,
        error,
        query,
      );
    }
  }

  @ApiOperation({
    summary: 'Get ads by number and type',
    description: 'if missing will return empty object for each missing slot',
  })
  @Get('by-type-and-number')
  async getAdsByNumberAndType(
    @Query() query: GetAdvertisemenByNumberAndTypeQueryDto,
  ): Promise<DtoResponse<AdvertisementResponseDto>> {
    try {
      const response =
        await this.advertisementService.getAdByNumberAndType(query);
      return DtoResponse.ok<AdvertisementResponseDto>(response);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AdvertisementError.FETCH_ALL_ERROR,
        error,
        query,
      );
    }
  }
}
