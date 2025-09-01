import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Article } from '@watch/database';
import { CustomerArticle } from '@watch/database/entities/customer-article.entity';
import { ArticlePublicController } from './controller/article-public.controller';
import { ArticleRepository } from './repository/article.repository';
import { ArticleService } from './service/article.service';
import { PrivateArticleController } from './controller';

@Module({
  imports: [TypeOrmModule.forFeature([Article, CustomerArticle])],
  providers: [ArticleService, ArticleRepository],
  controllers: [ArticlePublicController, PrivateArticleController],
  exports: [ArticleService],
})
export class ArticleModule {}
