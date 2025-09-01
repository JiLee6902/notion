import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Handbook, HandbookTranslation } from '@watch/database';
import { HandbookController } from './controller';
import { HandbookService } from './service';
import { HandbookRepository } from './repository';

@Module({
  imports: [TypeOrmModule.forFeature([Handbook, HandbookTranslation])],
  controllers: [HandbookController],
  providers: [HandbookService, HandbookController, HandbookRepository],
  exports: [HandbookService, HandbookController, HandbookRepository],
})
export class HandbookModule {}
