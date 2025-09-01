import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  ArticleComment,
  ArticleCommentMention,
  Customer,
} from '@watch/database';
import { ArticleCommentLike } from '@watch/database/entities/article-comment-like.entity';
import { CommentError, ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import {
  DataSource,
  DeleteResult,
  In,
  IsNull,
  QueryRunner,
  Repository,
} from 'typeorm';
import {
  ArticleCommentWithLikeAndTotalReplies,
  CreateArticleCommentDto,
  FilterArticleCommentDto,
} from '../dto/article-comment.dto';

@Injectable()
export class ArticleCommentRepository {
  constructor(
    @InjectRepository(ArticleComment)
    private readonly articleCommentRepository: Repository<ArticleComment>,
    @InjectRepository(Customer)
    private readonly customerRepository: Repository<Customer>,
    @InjectRepository(ArticleCommentLike)
    private readonly articleCommentLikeRepository: Repository<ArticleCommentLike>,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly errorService: ErrorHandlerService,
  ) {}

  async findByArticleId(articleId: string): Promise<ArticleComment[]> {
    try {
      return this.articleCommentRepository.find({
        where: {
          article: { id: articleId },
        },
        relations: ['customer'],
      });
    } catch (error) {
      throw this.errorService.handleError(
        CommentError.ERROR_WHILE_GET_BY_ARTICLE_ID,
        error,
        { articleId },
      );
    }
  }

  async create(dto: CreateArticleCommentDto, customerId: string) {
    this.logger.log('Creating article comment', {
      customerId,
      articleId: dto.articleId,
      content: dto.content,
      parentCommentId: dto.parentCommentId,
    });
    const { mentionedUsers } = dto;

    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let mentionedCustomers: Customer[] = [];

      if (mentionedUsers?.length) {
        const usernames = mentionedUsers.map((u) => u.username);

        mentionedCustomers = await queryRunner.manager.find(Customer, {
          where: { username: In(usernames) },
        });

        const foundUsernames = mentionedCustomers.map((c) => c.username);
        const missing = usernames.filter((u) => !foundUsernames.includes(u));

        if (missing.length > 0) {
          throw new BadRequestException(
            CommentError.MENTIONED_CUSTOMERS_NOT_FOUND,
          );
        }
      }

      const createData = dto.mapToCreateEntity(customerId, mentionedCustomers);
      const comment = queryRunner.manager.create(ArticleComment, createData);
      const savedComment = await queryRunner.manager.save(comment);

      if (mentionedUsers?.length) {
        const usernameToIdMap = new Map(
          mentionedCustomers.map((c) => [c.username, c.id]),
        );

        const mentions = mentionedUsers.map((m) =>
          m.mapToCreateCommentMention(
            usernameToIdMap.get(m.username)!,
            savedComment.id,
          ),
        );

        await queryRunner.manager.insert(ArticleCommentMention, mentions);
      }

      await queryRunner.commitTransaction();
      return savedComment;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findByArticleIdAndCount(
    articleId: string,
    query: FilterArticleCommentDto,
    customerId?: string,
  ): Promise<{
    data: ArticleCommentWithLikeAndTotalReplies[];
    total: number;
  }> {
    {
      const qb = this.articleCommentRepository
        .createQueryBuilder('comment')
        .leftJoin('comment.customer', 'customer')
        .leftJoin('comment.parentComment', 'parentComment')
        .leftJoin('comment.mentions', 'mention')
        .leftJoin('mention.customer', 'mentionCustomer')
        .select([
          // comment fields
          'comment.id',
          'comment.content',
          'comment.createdAt',
          'comment.updatedAt',
          'comment.totalLikes',

          // comment.customer
          'customer.id',
          'customer.username',
          'customer.avatarUrl',
          'parentComment.id',
          'parentComment.content',
          'parentComment.createdAt',
          'parentComment.updatedAt',

          // comment mentions
          'mention.id',
          'mention.mentionText',
          'mentionCustomer.id',
          'mentionCustomer.username',
          'mentionCustomer.avatarUrl',
        ])

        .where('comment.article_id = :articleId', { articleId });

      qb.addSelect(
        `(SELECT COUNT(*) FROM article_comments child WHERE child.parent_comment_id = comment.id)`,
        'comment_totalReplies',
      );
      if (customerId) {
        qb.addSelect(
          (subQuery) =>
            subQuery
              .select('COUNT(*)')
              .from(ArticleCommentLike, 'likeComments')
              .where('likeComments.commentId = comment.id')
              .andWhere('likeComments.customerId = :customerId', {
                customerId,
              }),
          'comment_isLiked',
        );
      }

      if (query.parentCommentIds && query.parentCommentIds.length > 0) {
        qb.andWhere('comment.parent_comment_id IN (:...parentCommentIds)', {
          parentCommentIds: query.parentCommentIds,
        });
      } else {
        qb.andWhere('comment.parent_comment_id IS NULL');
      }

      qb.orderBy(`comment.${query.sort_by}`, query.sort_direction)
        .skip((query.page - 1) * query.limit)
        .take(query.limit);

      const { raw, entities } =
        await qb.getRawAndEntities<ArticleCommentWithLikeAndTotalReplies>();

      const result = entities.map((item: ArticleComment, index) => {
        const isLiked = customerId
          ? raw[index]['comment_isLiked'] === true
          : false;
        const totalReplies = Number(raw[index]['comment_totalReplies'] || 0);
        return { ...item, isLiked, totalReplies };
      });

      const total = await this.articleCommentRepository.count({
        where: {
          article: { id: articleId },
          parentComment: query.parentCommentIds?.length
            ? { id: In(query.parentCommentIds) }
            : IsNull(),
        },
      });

      return { data: result, total };
    }
  }

  async createLikeArticle(
    commentId: string,
    customerId: string,
    queryRunner?: QueryRunner,
  ): Promise<ArticleCommentLike> {
    let newArticleCommentLike: ArticleCommentLike;
    try {
      this.logger.log('Creating like for comment', { commentId, customerId });
      if (queryRunner) {
        const like = queryRunner.manager.create(ArticleCommentLike, {
          commentId,
          customerId: customerId,
        });

        newArticleCommentLike = await queryRunner.manager.save(like);
      } else {
        const like = this.articleCommentLikeRepository.create({
          commentId,
          customerId: customerId,
        });

        newArticleCommentLike =
          await this.articleCommentLikeRepository.save(like);
      }

      return newArticleCommentLike;
    } catch (error) {
      throw this.errorService.handleError(
        CommentError.ERROR_WHILE_CREATE_LIKE,
        error,
        { commentId, customerId },
      );
    }
  }

  async findById(commentId: string): Promise<ArticleComment | null> {
    this.logger.log('Finding article comment by ID', { commentId });
    return this.articleCommentRepository.findOne({
      where: { id: commentId },
      relations: ['customer'],
    });
  }

  async checkLikeExists(
    commentId: string,
    customerId: string,
  ): Promise<boolean> {
    this.logger.log('Checking if like exists for comment', {
      commentId,
      customerId,
    });
    const like = await this.articleCommentLikeRepository.findOne({
      where: {
        commentId,
        customerId: customerId,
      },
    });
    return !!like;
  }

  async removeLikeArticle(
    commentId: string,
    customerId: string,
    queryRunner?: QueryRunner,
  ): Promise<boolean> {
    let result: DeleteResult;
    try {
      this.logger.log('Removing like for comment', { commentId, customerId });
      if (queryRunner) {
        result = await queryRunner.manager.delete(ArticleCommentLike, {
          commentId,
          customerId: customerId,
        });
      } else {
        result = await this.articleCommentLikeRepository.delete({
          commentId,
          customerId: customerId,
        });
      }
      return Boolean(result.affected && result.affected > 0);
    } catch (error) {
      throw this.errorService.handleError(
        CommentError.ERROR_WHILE_REMOVE_LIKE,
        error,
        { commentId, customerId },
      );
    }
  }

  async increaseTotalLike(
    commentId: string,
    customerId: string,
    queryRunner?: QueryRunner,
  ): Promise<boolean> {
    this.logger.log('Increasing like count for comment', {
      commentId,
      customerId,
    });
    let result: DeleteResult;
    try {
      if (queryRunner) {
        result = await queryRunner.manager.increment(
          ArticleComment,
          { id: commentId },
          'totalLikes',
          1,
        );
      } else {
        result = await this.articleCommentRepository.increment(
          { id: commentId },
          'totalLikes',
          1,
        );
      }
      return Boolean(result.affected && result.affected > 0);
    } catch (error) {
      throw this.errorService.handleError(
        CommentError.ERROR_WHILE_INCREASE_TOTAL_LIKE,
        error,
        { commentId, customerId },
      );
    }
  }

  async decreaseTotalLike(
    commentId: string,
    customerId: string,
    queryRunner?: QueryRunner,
  ): Promise<boolean> {
    let result: DeleteResult;
    try {
      this.logger.log('Decreasing like count for comment', {
        commentId,
        customerId,
      });

      if (queryRunner) {
        result = await queryRunner.manager.decrement(
          ArticleComment,
          { id: commentId },
          'totalLikes',
          1,
        );
      } else {
        result = await this.articleCommentRepository.decrement(
          { id: commentId },
          'totalLikes',
          1,
        );
      }
      return Boolean(result.affected && result.affected > 0);
    } catch (error) {
      throw this.errorService.handleError(
        CommentError.ERROR_WHILE_DECREASE_TOTAL_LIKE,
        error,
        { commentId, customerId },
      );
    }
  }
}
