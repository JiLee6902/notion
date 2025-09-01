import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoryArticle, CategoryArticleTranslation } from '@watch/database';
import { CategoryArticleController } from './controller/category-article.controller';
import { CategoryArticleRepository } from './repository/category-article.repository';
import { CategoryArticleService } from './service/category-article.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([CategoryArticle, CategoryArticleTranslation]),
  ],
  controllers: [CategoryArticleController],
  providers: [CategoryArticleService, CategoryArticleRepository],
  exports: [CategoryArticleService],
})
export class CategoryArticleModule {}
