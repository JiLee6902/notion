import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentCustomerId, PageResponse, UuidParam } from '@watch/common';
import { ArticleComment } from '@watch/database';
import { CommentError, ErrorHandlerService } from '@watch/error';
import { JwtAuthGuard } from '../../auth';
import { FilterArticleCommentDto } from '../dto';
import { ArticleCommentService } from '../service';

@ApiTags('Public - Article Comments')
@Controller('/api/public/v1/article-comments')
@ApiBearerAuth('access-token')
export class ArticleCommentPublicController {
  constructor(
    private readonly articleCommentService: ArticleCommentService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {}

  @Get(':articleId')
  @ApiOperation({ summary: 'Get comments by Article ID' })
  @ApiParam({
    name: 'articleId',
    required: true,
    description: 'ID of the article to fetch comments for',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'List of comments for the specified article',
    type: ArticleComment,
    isArray: true,
  })
  @ApiResponse({
    status: 404,
    description: 'Comments not found for the specified article',
  })
  @UseGuards(JwtAuthGuard)
  async getCommentsByArticleId(
    @UuidParam('articleId') articleId: string,
    @Query() query: FilterArticleCommentDto,
    @CurrentCustomerId() customerId?: string,
  ) {
    try {
      const pageResonse = await this.articleCommentService.findByArticleId(
        articleId,
        query,
        customerId,
      );
      return PageResponse.ok(pageResonse.pagination, pageResonse.contents);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CommentError.ERROR_WHILE_GET_BY_ARTICLE_ID,
        error,
        { articleId, ...query },
      );
    }
  }
}
