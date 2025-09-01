import {
  BadRequestException,
  Controller,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { IdHelper } from '@watch/common/helper/id.helper';
import { ErrorHandlerService } from '@watch/error';
import { QuestionError } from '@watch/error/message/question-error.message';
import { AppLoggerService } from '@watch/logger';
import { GetQuestionsRequestDto } from '../dto';
import { QuestionService } from '../service';

@ApiTags('Question API - Public')
@Controller('/api/public/v1/questions')
export class QuestionController {
  constructor(
    private readonly questionService: QuestionService,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly logger: AppLoggerService,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get questions (Public)' })
  @ApiResponse({ status: 200, description: 'List questions' })
  async getQuestions(@Query() query: GetQuestionsRequestDto) {
    return this.questionService.getQuestions(query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get question detail (Public)' })
  @ApiResponse({ status: 200, description: 'Question detail' })
  async getQuestionById(@Param('id') id: string) {
    if (!IdHelper.isValidUUID(id)) {
      this.errorHandlerService.handleError(
        QuestionError.INVALID_QUESTION_ID_NOT_UUID,
        new BadRequestException(QuestionError.INVALID_QUESTION_ID_NOT_UUID),
        { id },
      );
    }
    return this.questionService.getQuestionById(id);
  }
}
