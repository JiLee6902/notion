import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  CustomerRepository,
  RepositoryData,
  RepositoryTranslation,
} from '@watch/database';

import { ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';

import {
  PrivateRepositoryController,
  PublicRepositoryController,
} from './controller';
import { RepositoryRepository } from './repository/repository.repository';
import { RepositoryService } from './service/repository.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      RepositoryData,
      RepositoryTranslation,
      CustomerRepository,
    ]),
  ],
  controllers: [PublicRepositoryController, PrivateRepositoryController],
  providers: [
    RepositoryService,
    RepositoryRepository,
    ErrorHandlerService,
    AppLoggerService,
  ],
  exports: [RepositoryService],
})
export class RepositoryModule {}
