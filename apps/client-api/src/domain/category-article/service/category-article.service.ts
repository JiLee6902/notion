import { Injectable, NotFoundException } from '@nestjs/common';
import { Page, Pagination } from '@watch/common';
import { ErrorHandlerService } from '@watch/error';
import { CategoryArticleError } from '@watch/error/message/category-article-error.message';
import { AppLoggerService } from '@watch/logger';
import {
  CategoryArticleDto,
  CategoryArticleListRequest,
} from '../dto/category-article.dto';
import { CategoryArticleRepository } from '../repository/category-article.repository';

@Injectable()
export class CategoryArticleService {
  constructor(
    private readonly repo: CategoryArticleRepository,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(CategoryArticleService.name);
    this.errorHandlerService.setContext(CategoryArticleService.name);
  }

  async getAll(query: CategoryArticleListRequest): Promise<Page> {
    try {
      const { data, total } = await this.repo.findAll(query);
      const contents = data.map((e) => CategoryArticleDto.fromEntity(e));
      const pagination = Pagination.map(total, query.page, query.limit);
      return new Page(contents, pagination);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CategoryArticleError.ERROR_WHILE_GET_ALL_CATEGORY_ARTICLE,
        error,
        { query },
      );
    }
  }

  async getById(id: string): Promise<CategoryArticleDto> {
    try {
      const existCateArticle = await this.repo.findOneById(id);
      if (!existCateArticle)
        throw new NotFoundException(
          CategoryArticleError.ERROR_WHILE_FIND_CATEGORY_ARTICLE_BY_ID,
        );
      return CategoryArticleDto.fromEntity(existCateArticle);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CategoryArticleError.ERROR_WHILE_FIND_CATEGORY_ARTICLE_BY_ID,
        error,
        { id },
      );
    }
  }
}
