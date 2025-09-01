import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentCustomerId, PageResponse } from '@watch/common';
import { ErrorHandlerService, QUIZ_POLL_ERROR } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { JwtAuthGuard } from '../../auth';
import { GetQuestionsRequestDto, QuestionDto } from '../dto';
import { QuizPollService } from '../service';

@ApiTags('Quiz/Poll API - Public')
@Controller('/api/public/v1/quiz-polls')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('access-token')
export class QuizPollPublicController {
  constructor(
    private readonly quizPollService: QuizPollService,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly logger: AppLoggerService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get questions (Public)' })
  @ApiResponse({ type: PageResponse<QuestionDto> })
  async getQuestions(
    @Query() query: GetQuestionsRequestDto,
    @CurrentCustomerId() userId: string,
  ): Promise<PageResponse<QuestionDto>> {
    try {
      const page = await this.quizPollService.getQuestions(query, userId);
      return PageResponse.ok<QuestionDto>(page.pagination, page.contents);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        QUIZ_POLL_ERROR.QUESTIONS_FETCH_FAILED,
        error,
        { query },
      );
    }
  }
}
