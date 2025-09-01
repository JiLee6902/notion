import { BadRequestException, Injectable } from '@nestjs/common';
import { adsMaxNumber } from '@watch/common';
import { AdvertisementError, ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import {
  AdvertisementMapper,
  AdvertisementResponseDto,
  GetAdvertisemenByNumberAndTypeQueryDto,
  GetAdvertisementQueryDto,
} from '../dto';
import { AdvertisementRepository } from '../repository/advertisement.repo';

@Injectable()
export class AdvertisementService {
  constructor(
    private readonly advertisementRepository: AdvertisementRepository,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(AdvertisementService.name);
    this.errorHandlerService.setContext(AdvertisementService.name);
    this.logger.log('AdvertisementService initialized');
  }

  async getAdsAvailable(
    query: GetAdvertisementQueryDto,
  ): Promise<AdvertisementResponseDto[]> {
    const { type } = query;
    const maxNumber = adsMaxNumber[type];
    try {
      const allAds = await this.advertisementRepository.findAdsAvalable(
        type,
        maxNumber,
      );
      this.logger.log(allAds);
      return AdvertisementMapper.toListResponse(allAds, maxNumber);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AdvertisementError.FETCH_ADS_THREE_ERROR,
        error,
      );
    }
  }

  async getAdByNumberAndType(
    query: GetAdvertisemenByNumberAndTypeQueryDto,
  ): Promise<AdvertisementResponseDto> {
    const { type, number } = query;
    const maxNumber = adsMaxNumber[type];
    if (!maxNumber || number > maxNumber) {
      throw new BadRequestException(
        AdvertisementError.NUMBER_NOT_LARGER_THAN_MAX,
      );
    }
    try {
      const ad =
        await this.advertisementRepository.findAdByNumberAndType(query);
      return AdvertisementMapper.toDetailResponse(ad);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AdvertisementError.ERROR_OCCUR_WHEN_GET_AD_BY_TYPE_AND_NUMBER,
        error,
      );
    }
  }
}
