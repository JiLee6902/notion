import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Glossary, CustomerGlossary } from '@watch/database';
import { PublicGlossaryRepository } from './repository/public-glossary.repository';
import { PrivateGlossaryRepository } from './repository/private-glossary.repository';
import { PublicGlossaryService } from './service/public-glossary.service';
import { PrivateGlossaryService } from './service/private-glossary.service';
import {
  PublicGlossaryController,
  PrivateGlossaryController,
} from './controller';

@Module({
  imports: [TypeOrmModule.forFeature([Glossary, CustomerGlossary])],
  providers: [
    PublicGlossaryRepository,
    PrivateGlossaryRepository,
    PublicGlossaryService,
    PrivateGlossaryService,
  ],
  controllers: [PublicGlossaryController, PrivateGlossaryController],
  exports: [PublicGlossaryService, PrivateGlossaryService],
})
export class GlossaryModule {}
