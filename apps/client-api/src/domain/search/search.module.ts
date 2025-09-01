import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Article,
  CustomerGlossary,
  Glossary,
  Product,
  Profile,
  RepositoryData,
} from '@watch/database';
import { GlobalSearchController } from './controller/search.controller';
import { GlobalSearchRepository } from './repository/global-search.repository';
import { GlobalSearchService } from './service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Glossary,
      CustomerGlossary,
      Profile,
      Product,
      RepositoryData,
      Article,
    ]),
  ],
  providers: [GlobalSearchService, GlobalSearchRepository],
  controllers: [GlobalSearchController],
})
export class SearchModule {}
