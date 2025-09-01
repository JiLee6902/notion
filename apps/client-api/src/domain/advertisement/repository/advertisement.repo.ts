import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TypeAds } from '@watch/common';
import { Advertisement } from '@watch/database';

import { ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { Repository } from 'typeorm';
import { GetAdvertisemenByNumberAndTypeQueryDto } from '../dto';

@Injectable()
export class AdvertisementRepository {
  constructor(
    @InjectRepository(Advertisement)
    private readonly advertisementRepository: Repository<Advertisement>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(AdvertisementRepository.name);
    this.errorHandlerService.setContext(AdvertisementRepository.name);
    this.logger.log('AdvertisementRepository initialized');
  }

  async findAdsAvalable(type: TypeAds, maxNumber: number) {
    return await this.advertisementRepository
      .createQueryBuilder('ads')
      .where('ads.number >= :min', { min: 1 })
      .andWhere('ads.number <= :max', { max: maxNumber })
      .andWhere('ads.type = :type', { type })
      .orderBy('ads.number', 'ASC')
      .getMany();
  }

  async findAdByNumberAndType(query: GetAdvertisemenByNumberAndTypeQueryDto) {
    return await this.advertisementRepository
      .createQueryBuilder('ads')
      .where('ads.number = :number', { number: query.number })
      .andWhere('ads.type = :type', { type: query.type })
      .getOne();
  }
}
