import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CategoryArticle } from '@watch/database';
import { ErrorHandlerService } from '@watch/error';
import { CategoryArticleError } from '@watch/error/message/category-article-error.message';
import { AppLoggerService } from '@watch/logger';
import { Repository } from 'typeorm';
import { CategoryArticleListRequest } from '../dto/category-article.dto';

@Injectable()
export class CategoryArticleRepository {
  constructor(
    @InjectRepository(CategoryArticle)
    private readonly repo: Repository<CategoryArticle>,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(CategoryArticleRepository.name);
    this.errorHandlerService.setContext(CategoryArticleRepository.name);
  }

  async findAll(query: CategoryArticleListRequest) {
    try {
      const qb = this.repo
        .createQueryBuilder('categoryArticle')
        .leftJoinAndSelect(
          'categoryArticle.categoryArticleTranslations',
          'categoryArticleTranslations',
        )
        .where('categoryArticle.active = true');
      if (query.language) {
        qb.andWhere('categoryArticleTranslations.language = :language', {
          language: query.language,
        });
      }
      if (query.keyword) {
        const searchPattern = query.keyword
          .split(/\s+/)
          .map((term) => `${term}:*`)
          .join(' & ');

        if (searchPattern) {
          qb.andWhere(
            "categoryArticleTranslations.search_vector @@ to_tsquery('simple', :searchPattern)",
            { searchPattern },
          );
        }
      }

      const sortDirection = query.sort_direction || 'DESC';
      const sortBy = query.sort_by;
      qb.orderBy(`categoryArticle.${sortBy}`, sortDirection);
      const [entities, total] = await qb
        .skip((query.page - 1) * query.limit)
        .take(query.limit)
        .getManyAndCount();
      return { data: entities, total };
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CategoryArticleError.ERROR_WHILE_FIND_CATEGORY_ARTICLE,
        error,
        { query },
      );
    }
  }

  async findOneById(id: string): Promise<CategoryArticle | null> {
    try {
      const cateAricle = await this.repo.findOne({
        where: { id, active: true },
        relations: ['categoryArticleTranslations'],
      });
      return cateAricle;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CategoryArticleError.ERROR_WHILE_FIND_CATEGORY_ARTICLE,
        error,
        { id },
      );
    }
  }
}
