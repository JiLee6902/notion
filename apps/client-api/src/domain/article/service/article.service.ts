import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Page } from '@watch/common/utils/payload/response/page.response';
import { ArticleError, ErrorHandlerService } from '@watch/error';
import { ArticleFilterRequest, ArticleResponseDto } from '../dto/article.dto';
import { ArticleRepository } from '../repository/article.repository';

@Injectable()
export class ArticleService {
  constructor(
    private readonly articleRepository: ArticleRepository,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {}

  async getAll(
    query: ArticleFilterRequest,
    customerId?: string,
  ): Promise<Page> {
    try {
      const page = await this.articleRepository.filter(query, customerId);
      return page;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ArticleError.ERROR_WHILE_FIND_ARTICLES,
        error,
        query,
      );
    }
  }

  async getById(id: string, customerId?: string) {
    try {
      const result = await this.articleRepository.getById(id, customerId);
      if (!result) {
        throw new NotFoundException(ArticleError.ARTICLE_NOT_FOUND);
      }
      return result;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ArticleError.ERROR_WHILE_FIND_ARTICLE_BY_ID,
        error,
        { id },
      );
    }
  }

  async bookmarkArticle(
    articleId: string,
    customerId: string,
  ): Promise<ArticleResponseDto> {
    try {
      await this.checkIfBookMarkArticleExist(articleId, customerId);

      await this.articleRepository.saveBookmark(customerId, articleId);

      return this.getById(articleId, customerId);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ArticleError.ERROR_WHILE_BOOKMARK_ARTICLE,
        error,
        { customerId, articleId },
      );
    }
  }

  async removeBookmark(
    articleId: string,
    customerId: string,
  ): Promise<ArticleResponseDto> {
    try {
      await this.checkIfBookMarkArticleNotExistExist(articleId, customerId);

      await this.articleRepository.removeBookmark(customerId, articleId);

      return this.getById(articleId, customerId);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ArticleError.ERROR_WHILE_REMOVE_REPOSITORY_BOOKMARK,
        error,
        { customerId, articleId },
      );
    }
  }

  async getBookmarkedArticles(
    customerId: string,
    query: ArticleFilterRequest,
  ): Promise<Page> {
    try {
      const page = await this.articleRepository.getBookmarkedArticles(
        query,
        customerId,
      );
      return page;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ArticleError.ERROR_WHILE_GET_BOOKMARKED_REPOSITORY,
        error,
        { customerId, query },
      );
    }
  }

  async checkIfBookMarkArticleExist(articleId: string, customerId: string) {
    const isExist = await this.articleRepository.checkBookmarkArticleExist(
      articleId,
      customerId,
    );
    if (isExist) {
      throw new BadRequestException(
        ArticleError.ARTICLE_BOOKMARK_ALREALY_EXIST,
      );
    }
  }

  async checkIfBookMarkArticleNotExistExist(
    articleId: string,
    customerId: string,
  ) {
    const isExist = await this.articleRepository.checkBookmarkArticleExist(
      articleId,
      customerId,
    );
    if (!isExist) {
      throw new BadRequestException(ArticleError.ARTICLE_BOOKMARK_NOT_EXIST);
    }
  }
}
