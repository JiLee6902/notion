import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Page } from '@watch/common';
import { Article } from '@watch/database';
import { CustomerArticle } from '@watch/database/entities/customer-article.entity';
import { ErrorHandlerService } from '@watch/error';
import { ArticleError } from '@watch/error/message/article-error.message';
import { AppLoggerService } from '@watch/logger';
import { Repository } from 'typeorm';
import {
  ArticleFilterRequest,
  ArticleMapper,
  ArticleResponseDto,
} from '../dto/article.dto';

@Injectable()
export class ArticleRepository {
  constructor(
    @InjectRepository(Article)
    private readonly articleRepo: Repository<Article>,
    @InjectRepository(CustomerArticle)
    private readonly customerArticleRepo: Repository<CustomerArticle>,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly logger: AppLoggerService,
  ) {}

  async filter(
    query: ArticleFilterRequest,
    customerId?: string,
  ): Promise<Page> {
    this.logger.log('Check query param', { query, customerId });
    try {
      const {
        contributorIds,
        categoryIds,
        tags,
        keyword,
        limit = 10,
        page = 1,
        language,
        sort_by = 'created_at',
        sort_direction = 'DESC',
      } = query;

      const qb = this.articleRepo
        .createQueryBuilder('article')
        .leftJoinAndSelect('article.translationArticles', 'translation')
        .leftJoinAndSelect('article.authorArticles', 'authorArticles')
        .leftJoinAndSelect('authorArticles.author', 'author')
        .leftJoinAndSelect(
          'author.authorArticleTranslations',
          'authorTranslation',
        )
        .leftJoinAndSelect('article.categoryArticle', 'category')
        .leftJoinAndSelect('translation.articleTags', 'articleTags')
        .leftJoinAndSelect('articleTags.tag', 'tag')
        .andWhere('article.deleted_at IS NULL');

      if (customerId) {
        qb.leftJoin(
          'article.customerArticles',
          'customerArticle',
          'customerArticle.customer_id = :customerId AND customerArticle.deleted_at IS NULL',
          { customerId },
        ).addSelect(
          `
        CASE
          WHEN customerArticle.id IS NOT NULL THEN TRUE
          ELSE FALSE
        END`,
          'isBookmarked',
        );
      }

      if (categoryIds && categoryIds.length > 0) {
        qb.andWhere('category.id IN (:...categoryIds)', { categoryIds });
      }

      if (contributorIds && contributorIds.length > 0) {
        qb.andWhere('author.id IN (:...contributorIds)', { contributorIds });
      }

      if (tags && tags.length > 0) {
        qb.andWhere('tag.id IN (:...tags)', { tags });
      }

      if (language) {
        qb.andWhere('translation.language = :language', { language });
      }

      if (keyword) {
        qb.andWhere(
          '(translation.title ILIKE :keyword OR translation.description ILIKE :keyword)',
          { keyword: `%${keyword}%` },
        );
      }

      qb.orderBy(`article.${sort_by}`, sort_direction)
        .skip((page - 1) * limit)
        .take(limit);

      const { entities, raw } = await qb.getRawAndEntities();
      const total = await qb.getCount();

      const contents = entities.map((entity) => {
        const rawItem = raw.find((item) => item.article_id === entity.id);
        const isBookmarked =
          rawItem?.isBookmarked === true || rawItem?.isBookmarked === 'true';

        return ArticleMapper.toResponseDto(entity, isBookmarked);
      });

      return Page.map(contents, total, query);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ArticleError.ERROR_WHILE_FILTER_ARTICLES,
        error,
        { query, customerId },
      );
    }
  }

  async getById(
    id: string,
    customerId?: string,
  ): Promise<ArticleResponseDto | null> {
    try {
      const qb = this.articleRepo
        .createQueryBuilder('article')
        .leftJoinAndSelect('article.translationArticles', 'translationArticle')
        .leftJoinAndSelect('article.authorArticles', 'authorArticles')
        .leftJoinAndSelect('authorArticles.author', 'author')
        .leftJoinAndSelect(
          'author.authorArticleTranslations',
          'authorTranslation',
        )

        .leftJoinAndSelect('article.categoryArticle', 'categoryArticle')
        .leftJoinAndSelect(
          'categoryArticle.categoryArticleTranslations',
          'categoryArticleTranslation',
        )
        .leftJoinAndSelect('translationArticle.articleTags', 'articleTags')
        .leftJoinAndSelect('articleTags.tag', 'tag')
        .where('article.id = :id', { id })
        .andWhere('article.active = true')
        .andWhere('article.deleted_at IS NULL');

      if (customerId) {
        qb.leftJoin(
          'article.customerArticles',
          'customerArticle',
          'customerArticle.customer_id = :customerId AND customerArticle.deleted_at IS NULL',
          { customerId },
        );

        qb.addSelect(
          `
        CASE WHEN customerArticle.id IS NOT NULL THEN TRUE ELSE FALSE END
        `,
          'isBookmarked',
        );
      }

      const result = await qb.getRawAndEntities();

      if (!result?.entities?.[0]) return null;

      const entity = result.entities[0];
      const isBookmarked =
        result.raw?.[0]?.isBookmarked === true ||
        result.raw?.[0]?.isBookmarked === 'true';

      return ArticleResponseDto.toResponseDto(entity, isBookmarked);
    } catch (error) {
      this.errorHandlerService.handleError(
        ArticleError.ERROR_WHILE_FIND_ARTICLE_BY_ID,
        error,
        { id, customerId },
      );
      return null;
    }
  }

  async saveBookmark(customerId: string, articleId: string): Promise<void> {
    const record = this.articleRepo.manager.create(CustomerArticle, {
      customer: { id: customerId },
      article: { id: articleId },
    });
    await this.articleRepo.manager.save(record);
  }

  async removeBookmark(customerId: string, articleId: string): Promise<number> {
    const result = await this.articleRepo.manager.delete(CustomerArticle, {
      customer: { id: customerId },
      article: { id: articleId },
    });
    return result.affected ?? 0;
  }

  async checkBookmarkArticleExist(
    articleId: string,
    customerId: string,
  ): Promise<boolean> {
    const foundArticleBookmark = await this.customerArticleRepo.exists({
      where: {
        customer: {
          id: customerId,
        },
        article: {
          id: articleId,
        },
      },
    });
    return !!foundArticleBookmark;
  }

  async getBookmarkedArticles(
    query: ArticleFilterRequest,
    customerId: string,
  ): Promise<Page> {
    try {
      this.logger.log('Getting bookmarked articles from repository', {
        query,
      });

      const queryBuilder = this.articleRepo.createQueryBuilder('article');

      // Join with customer_article để lấy các bài đã bookmark
      queryBuilder
        .innerJoin(
          'article.customerArticles',
          'customerArticle',
          'customerArticle.customer_id = :customerId AND customerArticle.deleted_at IS NULL',
          { customerId: customerId },
        )
        .leftJoinAndSelect(
          'article.translationArticles',
          'translations',
          'translations.deleted_at IS NULL',
        )
        .leftJoinAndSelect('article.authorArticles', 'authorArticles')
        .leftJoinAndSelect('authorArticles.author', 'author')
        .leftJoinAndSelect(
          'author.authorArticleTranslations',
          'authorTranslation',
        )
        .where('article.active = true')
        .andWhere('article.deleted_at IS NULL');

      // Tìm kiếm theo keyword
      if (query.keyword) {
        const searchPattern = query.keyword
          .split(/\s+/)
          .map((term) => `${term}:*`)
          .join(' & ');

        const likePattern = `%${query.keyword}%`;

        if (query.language) {
          queryBuilder.andWhere(
            `
          EXISTS (
            SELECT 1 FROM article_translation at
            WHERE at.article_id = article.id
            AND at.language = :language
            AND at.deleted_at IS NULL
            AND (
              at.search_vector @@ to_tsquery('simple', :searchPattern)
              OR
              at.title ILIKE :likePattern
            )
          )
        `,
            { language: query.language, searchPattern, likePattern },
          );
        } else {
          queryBuilder.andWhere(
            `
          EXISTS (
            SELECT 1 FROM article_translation at
            WHERE at.article_id = article.id
            AND at.deleted_at IS NULL
            AND (
              at.search_vector @@ to_tsquery('simple', :searchPattern)
              OR
              at.title ILIKE :likePattern
            )
          )
        `,
            { searchPattern, likePattern },
          );
        }
      }

      queryBuilder.addSelect('true', 'isBookmarked');

      queryBuilder.orderBy(`article.${query.sort_by}`, query.sort_direction);

      const total = await queryBuilder.getCount();

      queryBuilder.skip((query.page - 1) * query.limit).take(query.limit);

      const { entities, raw } = await queryBuilder.getRawAndEntities();

      const contents = entities.map((entity: any) => {
        return ArticleResponseDto.toResponseDto(entity, true);
      });

      return Page.map(contents, total, query);
    } catch (error) {
      this.errorHandlerService.handleError(
        ArticleError.ERROR_WHILE_GET_BOOKMARKED_ARTICLES,
        error,
        { query },
      );
    }
  }
}
