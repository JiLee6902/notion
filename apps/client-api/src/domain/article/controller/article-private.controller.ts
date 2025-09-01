import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiExtraModels,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { DtoResponse, PageResponse } from '@watch/common';
import { ArticleError, ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { JwtAuthGuard } from '../../auth';

import { CurrentCustomerId } from '@watch/common/decorators/customer.decorater';
import {
  ArticleDto,
  ArticleFilterRequest,
  ArticleResponseDto,
  ArticleTranslationDto,
} from '../dto/article.dto';
import { ArticleService } from '../service';

@ApiTags('Article API - Private')
@Controller('/api/private/v1/articles')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class PrivateArticleController {
  constructor(
    private readonly articleService: ArticleService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(PrivateArticleController.name);
    this.errorHandlerService.setContext(PrivateArticleController.name);
    this.logger.log(`${PrivateArticleController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Bookmark an article',
    description: 'Bookmark an article for the current user',
  })
  @ApiResponse({
    status: 200,
    description: 'Article bookmarked successfully',
    type: ArticleResponseDto,
  })
  @Post(':articleId/bookmark')
  @ApiExtraModels(ArticleTranslationDto)
  async bookmarkArticle(
    @Param('articleId') articleId: string,
    @CurrentCustomerId() customerId: string,
  ): Promise<DtoResponse<ArticleResponseDto>> {
    this.logger.log('Bookmarking article', { customerId, articleId });
    try {
      const result = await this.articleService.bookmarkArticle(
        articleId,
        customerId,
      );
      return DtoResponse.ok(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ArticleError.ERROR_WHILE_BOOKMARK_ARTICLE,
        error,
        { customerId, articleId },
      );
    }
  }

  @ApiOperation({
    summary: 'Remove an article bookmark',
    description: 'Remove an article bookmark for the current user',
  })
  @ApiResponse({
    status: 200,
    description: 'Article bookmark removed successfully',
    type: ArticleResponseDto,
  })
  @Delete(':articleId/bookmark')
  @ApiExtraModels(ArticleTranslationDto)
  async removeArticleBookmark(
    @Param('articleId') articleId: string,
    @CurrentCustomerId() customerId: string,
  ): Promise<DtoResponse<ArticleResponseDto>> {
    this.logger.log('Removing article bookmark', { customerId, articleId });

    try {
      const result = await this.articleService.removeBookmark(
        articleId,
        customerId,
      );

      return DtoResponse.ok(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ArticleError.ERROR_WHILE_REMOVE_ARTICLE_BOOKMARK,
        error,
        { customerId, articleId },
      );
    }
  }

  @ApiOperation({
    summary: 'Get user bookmarked articles',
    description: 'Get all articles that the current user has bookmarked',
  })
  @ApiResponse({
    status: 200,
    description: 'Bookmarked articles retrieved successfully',
    type: PageResponse<ArticleDto>,
  })
  @Get('bookmarked')
  @ApiExtraModels(ArticleTranslationDto)
  async getBookmarkedArticles(
    @Query() query: ArticleFilterRequest,
    @CurrentCustomerId() customerId: string,
  ): Promise<PageResponse<ArticleDto>> {
    this.logger.log('Getting bookmarked articles', { customerId, query });
    try {
      const articles = await this.articleService.getBookmarkedArticles(
        customerId,
        query,
      );
      this.logger.log(`Bookmarked articles retrieved successfully`, {
        count: articles.contents.length,
      });
      return PageResponse.ok<ArticleDto>(
        articles.pagination,
        articles.contents,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        ArticleError.ERROR_WHILE_GET_BOOKMARKED_ARTICLES,
        error,
        { customerId, query },
      );
    }
  }
}
