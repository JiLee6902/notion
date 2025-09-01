import { Injectable } from '@nestjs/common';
import { Page } from '@watch/common';
import {
  BadRequestException,
  CommentError,
  ErrorHandlerService,
} from '@watch/error';
import { DataSource } from 'typeorm';
import {
  ArticleCommentMapper,
  CreateArticleCommentDto,
  FilterArticleCommentDto,
} from '../dto/article-comment.dto';
import { ArticleCommentRepository } from '../repository';

@Injectable()
export class ArticleCommentService {
  constructor(
    private readonly articleCommentRepo: ArticleCommentRepository,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly dataSource: DataSource,
  ) {}

  async findByArticleId(
    articleId: string,
    filter: FilterArticleCommentDto,
    customerId?: string,
  ) {
    try {
      const { data: parentComment, total } =
        await this.articleCommentRepo.findByArticleIdAndCount(
          articleId,
          filter,
          customerId,
        );
      const repliesNested = await Promise.all(
        parentComment.map((parent) =>
          this.articleCommentRepo.findByArticleIdAndCount(
            articleId,
            {
              ...filter,
              parentCommentIds: [parent.id],
              page: 1,
            },
            customerId,
          ),
        ),
      );

      const repliesFlat = repliesNested.flatMap((r) => r.data);
      const resultResponse = ArticleCommentMapper.toListReponse(
        parentComment,
        repliesFlat,
      );
      return Page.map(resultResponse, total, filter);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CommentError.ERROR_WHILE_GET_BY_ARTICLE_ID,
        error,
        { articleId },
      );
    }
  }

  async toggleLike(commentId: string, customerId: string): Promise<boolean> {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const foundComment = await this.articleCommentRepo.findById(commentId);
      if (!foundComment) {
        throw new BadRequestException(CommentError.ERROR_WHILE_GET_BY_ID);
      }

      const isLiked = await this.articleCommentRepo.checkLikeExists(
        commentId,
        customerId,
      );

      if (!isLiked) {
        const newLike = await this.articleCommentRepo.createLikeArticle(
          commentId,
          customerId,
          queryRunner,
        );
        if (!newLike) {
          throw new BadRequestException(
            CommentError.CREATE_LIKE_ARTICLE_FAILED,
          );
        }

        const increased = await this.articleCommentRepo.increaseTotalLike(
          commentId,
          customerId,
          queryRunner,
        );
        if (!increased) {
          throw new BadRequestException(
            CommentError.INCREASE_TOTAL_LIKE_FAILED,
          );
        }
      } else {
        const removed = await this.articleCommentRepo.removeLikeArticle(
          commentId,
          customerId,
          queryRunner,
        );
        if (!removed) {
          throw new BadRequestException(
            CommentError.REMOVE_LIKE_ARTICLE_FAILED,
          );
        }

        const decreased = await this.articleCommentRepo.decreaseTotalLike(
          commentId,
          customerId,
          queryRunner,
        );
        if (!decreased) {
          throw new BadRequestException(
            CommentError.DECREASE_TOTAL_LIKE_FAILED,
          );
        }
      }

      await queryRunner.commitTransaction();
      return !isLiked;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw this.errorHandlerService.handleError(
        CommentError.TOGGLE_LIKE_FAILED,
        error,
        { commentId, customerId },
      );
    } finally {
      await queryRunner.release();
    }
  }

  async create(createDto: CreateArticleCommentDto, customerId: string) {
    try {
      const result = await this.articleCommentRepo.create(
        createDto,
        customerId,
      );
      return ArticleCommentMapper.toCreateDtoResponse(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CommentError.CREATE_COMMENT_FAILED,
        error,
        { customerId, ...createDto },
      );
    }
  }
}
