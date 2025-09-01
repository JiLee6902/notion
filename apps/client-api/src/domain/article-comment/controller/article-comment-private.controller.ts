import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { DtoResponse, UuidParam } from '@watch/common';
import { CurrentCustomerId } from '@watch/common/decorators/customer.decorater';
import { ArticleComment } from '@watch/database';
import { CommentError, ErrorHandlerService } from '@watch/error';
import { JwtAuthGuard } from '../../auth';
import { CreateArticleCommentDto } from '../dto';
import { ArticleCommentService } from '../service';

@ApiTags('Private - Article Comments')
@Controller('/api/private/v1/article-comments')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class ArticleCommentPrivateController {
  constructor(
    private readonly articleCommentService: ArticleCommentService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create a comment or reply for an article' })
  @ApiResponse({
    status: 201,
    description: 'Comment successfully created',
    type: ArticleComment,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input or failed to create comment',
  })
  async createComment(
    @Body() body: CreateArticleCommentDto,
    @CurrentCustomerId() customerId: string,
  ) {
    try {
      const comment = await this.articleCommentService.create(body, customerId);
      return DtoResponse.created(comment);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CommentError.CREATE_COMMENT_FAILED,
        error,
        {
          customerId,
          ...body,
        },
      );
    }
  }

  @Post('/:commentId/like-toggle')
  @ApiOperation({ summary: 'Toggle like/unlike a comment' })
  @ApiResponse({
    status: 200,
    description: 'Toggled like successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input or failed to toggle like',
  })
  async toggleLike(
    @UuidParam('commentId') commentId: string,
    @CurrentCustomerId() customerId: string,
  ) {
    try {
      const result = await this.articleCommentService.toggleLike(
        commentId,
        customerId,
      );
      return DtoResponse.ok({ liked: result });
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CommentError.TOGGLE_LIKE_FAILED,
        error,
        {
          commentId,
          customerId,
        },
      );
    }
  }
}
