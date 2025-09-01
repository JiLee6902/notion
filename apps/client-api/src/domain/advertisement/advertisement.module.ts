import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Advertisement } from '@watch/database';
import { ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { AdvertisementController } from './controller';
import { AdvertisementRepository } from './repository';
import { AdvertisementService } from './service';

@Module({
  imports: [TypeOrmModule.forFeature([Advertisement])],
  controllers: [AdvertisementController],
  providers: [
    AdvertisementService,
    AdvertisementRepository,
    AppLoggerService,
    ErrorHandlerService,
  ],
})
export class AdvertisementModule {}
