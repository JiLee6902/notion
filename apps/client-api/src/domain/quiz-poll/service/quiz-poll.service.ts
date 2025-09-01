import { Injectable, NotFoundException } from '@nestjs/common';
import { Page, QuestionType } from '@watch/common';
import { QuestionResponse } from '@watch/database';
import { ErrorHandlerService, QUIZ_POLL_ERROR } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { QuestionRepository } from '../../question';
import {
  FilterGetResponseDto,
  GetQuestionsRequestDto,
  PollStatisticsDto,
  QuestionDtoResponseDto,
  QuestionMapper,
  SubmitAnswerRequestDto,
  SubmitAnswerResponseDto,
} from '../dto/quiz-poll.dto';
import { QuizPollRepository } from '../repository';

@Injectable()
export class QuizPollService {
  constructor(
    private readonly quizPollRepository: QuizPollRepository,
    private readonly questionRepository: QuestionRepository,
    private readonly errorHandlerService: ErrorHandlerService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(QuizPollService.name);
  }

  async getQuestionById(id: string): Promise<QuestionDtoResponseDto> {
    try {
      const question = await this.questionRepository.findQuestionById(id);
      if (!question) {
        throw new NotFoundException(QUIZ_POLL_ERROR.QUESTION_NOT_FOUND);
      }
      return QuestionMapper.toGetQuestionWithAnswerDto(question);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        QUIZ_POLL_ERROR.ERROR_OCCURED_WHEN_GET_QUESTION_BY_ID,
        error,
        { id },
      );
    }
  }

  async getQuestions(
    params: GetQuestionsRequestDto,
    userId?: string,
  ): Promise<Page> {
    this.logger.log('Check payload :>>', { params, userId });

    try {
      const result = await this.quizPollRepository.findQuestions(params);
      let questionResponse: QuestionResponse[] | undefined = undefined;

      const statisticsMap: Record<string, PollStatisticsDto[]> = {};
      let questionIds: string[] = [];

      if (userId) {
        this.logger.log('check user id', { userId });
        const pollQuestions = result.questions.filter(
          (q) => q && q.type === QuestionType.POLL,
        );
        this.logger.log('check poll questions', { pollQuestions });

        questionIds = result.questions.map((q) => q.id);

        const statsResults = await Promise.all(
          pollQuestions.map((q) =>
            this.quizPollRepository
              .getPollStatistics(q.id)
              .then((res) => ({ id: q.id, stats: res })),
          ),
        );
        this.logger.log('check stats results', { statsResults });

        for (const { id, stats } of statsResults) {
          statisticsMap[id] = stats;
        }

        questionResponse =
          await this.quizPollRepository.getQuestionResponseByCustomerAndQuestionIds(
            userId,
            questionIds,
          );
      }

      this.logger.log('check question response ', questionResponse);

      const resultResponse = QuestionMapper.toGetListQuestionDto(
        result.questions,
        questionResponse,
        statisticsMap,
      );

      return Page.map(resultResponse, result.total, params);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        QUIZ_POLL_ERROR.QUESTIONS_FETCH_FAILED,
        error,
        { params },
      );
    }
  }

  async submitAnswer(
    dto: SubmitAnswerRequestDto,
    customerId: string,
  ): Promise<SubmitAnswerResponseDto> {
    try {
      const question = await this.quizPollRepository.findQuestionById(
        dto.questionId,
      );
      if (!question)
        throw new NotFoundException(QUIZ_POLL_ERROR.QUESTION_NOT_FOUND);
      const answer = question.answers?.find((a) => a.id === dto.answerId);
      if (!answer) {
        throw new NotFoundException(QUIZ_POLL_ERROR.ANSWER_NOT_FOUND);
      }

      const response = await this.quizPollRepository.saveResponse(
        dto.questionId,
        answer.id,
        customerId,
        answer.isCorrect,
      );

      let statistics: PollStatisticsDto[] | undefined;
      if (question && question.type === QuestionType.POLL) {
        statistics = await this.quizPollRepository.getPollStatistics(
          dto.questionId,
        );
      }

      return QuestionMapper.toGetSubmitAnswerResponseDto(
        response,
        question,
        statistics,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        QUIZ_POLL_ERROR.SUBMIT_ANSWER_FAILED,
        error,
        { dto, customerId },
      );
    }
  }

  async getCustomerResponses(filter: FilterGetResponseDto, customerId: string) {
    try {
      const result = await this.quizPollRepository.getCustomerResponses(
        filter,
        customerId,
      );
      const resultResponsePromise = result.data.map(async (e) => {
        let statistics: PollStatisticsDto[] | undefined;
        if (e.question && e.question.type === QuestionType.POLL) {
          statistics = await this.quizPollRepository.getPollStatistics(
            e.question.id,
          );
        }
        return QuestionMapper.toGetReponseDto(e, statistics);
      });
      const resultResponse = await Promise.all(resultResponsePromise);
      return Page.map(resultResponse, result.total, filter);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        QUIZ_POLL_ERROR.CUSTOMER_RESPONSES_FETCH_FAILED,
        error,
        { customerId },
      );
    }
  }
}
