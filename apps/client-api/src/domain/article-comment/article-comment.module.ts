import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import {
  ArticleComment,
  ArticleCommentMention,
  Customer,
} from '@watch/database';
import { ArticleCommentPublicController } from './controller';
import { ArticleCommentPrivateController } from './controller/article-comment-private.controller';
import { ArticleCommentRepository } from './repository';
import { ArticleCommentService } from './service';
import { ArticleCommentLike } from '@watch/database/entities/article-comment-like.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      ArticleComment,
      Customer,
      ArticleCommentMention,
      ArticleCommentLike,
    ]),
  ],
  controllers: [
    ArticleCommentPublicController,
    ArticleCommentPrivateController,
  ],
  providers: [ArticleCommentService, ArticleCommentRepository],
})
export class ArticleCommentModule {}
