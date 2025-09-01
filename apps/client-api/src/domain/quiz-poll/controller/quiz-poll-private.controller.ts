import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentCustomerId, DtoResponse, PageResponse } from '@watch/common';
import { QuestionResponse } from '@watch/database';
import { ErrorHandlerService, QUIZ_POLL_ERROR } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { JwtAuthGuard } from '../../auth';
import {
  FilterGetResponseDto,
  SubmitAnswerRequestDto,
  SubmitAnswerResponseDto,
} from '../dto/quiz-poll.dto';
import { QuizPollService } from '../service';

@ApiTags('Quiz/Poll API - Private')
@Controller('/api/private/v1/quiz-polls')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('access-token')
export class QuizPollPrivateController {
  constructor(
    private readonly quizPollService: QuizPollService,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly logger: AppLoggerService,
  ) {}

  @Get('responses')
  @ApiOperation({ summary: 'Get user responses (Private)' })
  async getResponses(
    @Query() filter: FilterGetResponseDto,
    @CurrentCustomerId() customerId: string,
  ): Promise<PageResponse<QuestionResponse>> {
    try {
      const data = await this.quizPollService.getCustomerResponses(
        filter,
        customerId,
      );
      return PageResponse.ok(data.pagination, data.contents);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        QUIZ_POLL_ERROR.GET_RESPONSE_FAILED,
        error,
        { customerId },
      );
    }
  }

  @Post('submit')
  @ApiOperation({ summary: 'Submit answer (Public)' })
  @ApiResponse({ type: SubmitAnswerResponseDto })
  @ApiBody({
    type: SubmitAnswerRequestDto,
    description: 'Submit answer body',
    required: true,
  })
  @UseGuards(JwtAuthGuard)
  async submitAnswer(
    @Body() dto: SubmitAnswerRequestDto,
    @CurrentCustomerId() customerId: string,
  ): Promise<DtoResponse<SubmitAnswerResponseDto>> {
    try {
      const data = await this.quizPollService.submitAnswer(dto, customerId);
      return DtoResponse.ok(data);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        QUIZ_POLL_ERROR.SUBMIT_ANSWER_FAILED,
        error,
        { dto },
      );
    }
  }
}
