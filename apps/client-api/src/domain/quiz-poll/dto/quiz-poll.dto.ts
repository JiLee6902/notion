import { ApiProperty } from '@nestjs/swagger';
import { QuestionType } from '@watch/common/enum/quiz-poll.enum';
import { RequestPaging } from '@watch/common/utils/payload/request/request-paging';
import {
  Answer,
  Question,
  QuestionResponse,
  QuestionTranslation,
} from '@watch/database';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
} from 'class-validator';

export class AnswerDto {
  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  id: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  isCorrect?: boolean;
}

export class FilterGetResponseDto extends RequestPaging {}

export class QuestionResponseDto {
  id: string;
  isCorrectSelectedAnswerId: boolean;
  selectedAnswerId: string;
  question: QuestionDtoResponseDto;
  statistics?: PollStatisticsDto[];
}

export class QuestionDto {
  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  id: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  content: string;

  @ApiProperty({ enum: QuestionType })
  @IsEnum(QuestionType)
  @IsNotEmpty()
  type: QuestionType;

  @ApiProperty({ type: [AnswerDto] })
  @IsArray()
  @Type(() => AnswerDto)
  answers: AnswerDto[];
}

export class SubmitAnswerRequestDto {
  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  questionId: string;

  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  answerId: string;
}

export class SubmitAnswerAnonymousRequestDto extends SubmitAnswerRequestDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  anonymousId?: string;
}

export class GetQuestionsRequestDto extends RequestPaging {
  @ApiProperty({ required: false })
  @IsString()
  @IsOptional()
  search?: string;

  @ApiProperty({ required: false, enum: QuestionType })
  @IsEnum(QuestionType)
  @IsOptional()
  type?: QuestionType;
}

export class PollStatisticsDto {
  @ApiProperty()
  answerId: string;

  @ApiProperty()
  percent: number;

  @ApiProperty()
  count: number;
}

export class SubmitAnswerResponseDto {
  @ApiProperty({ required: false })
  isCorrect?: boolean;

  @ApiProperty({ required: false })
  selectedAnserId?: string;

  @ApiProperty({ required: false })
  correctAnswerId?: string;

  @ApiProperty({ type: [PollStatisticsDto], required: false })
  statistics?: PollStatisticsDto[];
}

export class QuestionTranslationDto extends QuestionTranslation {}

export class AnswerDtoResponse {
  id: string;
  content: string;
  isCorrect?: boolean;

  constructor(answer: Answer, isSubmit = false) {
    this.id = answer.id;
    this.content = answer.content;
    this.isCorrect = isSubmit ? answer.isCorrect : undefined;
  }
}
export class QuestionDtoResponseDto {
  id: string;
  translations: { [x: string]: QuestionTranslation };
  type: QuestionType;
  answers?: { [x: string]: AnswerDtoResponse[] };

  userAnswerStatus?: {
    isAnswered: boolean;
    isCorrect?: boolean;
    selectedAnswerId?: string;
    correctAnswerId?: string;
    statistics?: PollStatisticsDto[];
  };

  constructor() {}
}

export class QuestionMapper {
  static toGetQuestionNoAnswerDto(question: Question): QuestionDtoResponseDto {
    const questionDto = new QuestionDtoResponseDto();
    questionDto.id = question.id;
    questionDto.translations = question.questionTranslation
      ? question.questionTranslation.reduce((acc, translation) => {
          acc[translation.language] = translation;
          return acc;
        }, {})
      : {};
    questionDto.type = question.type;
    questionDto.answers = {};
    if (question.answers) {
      questionDto.answers = question.answers.reduce((acc, answer) => {
        if (!acc[answer.language]) {
          acc[answer.language] = [];
        }
        acc[answer.language].push(new AnswerDtoResponse(answer, false));
        return acc;
      }, {});
    }

    return questionDto;
  }
  static toGetQuestionWithAnswerDto(
    question: Question,
    answerResult?: QuestionResponse,
    statistics?: PollStatisticsDto[],
  ): QuestionDtoResponseDto {
    const questionDto = new QuestionDtoResponseDto();
    questionDto.id = question.id;
    questionDto.translations = question.questionTranslation
      ? question.questionTranslation.reduce((acc, translation) => {
          acc[translation.language] = translation;
          return acc;
        }, {})
      : {};
    questionDto.type = question.type;
    if (answerResult) {
      questionDto.userAnswerStatus = {
        isAnswered: true,
        isCorrect: answerResult.isCorrect,
        selectedAnswerId: answerResult.answer.id,
        correctAnswerId: question?.answers?.find((e) => e.isCorrect)?.id,
        statistics,
      };
    } else {
      questionDto.userAnswerStatus = {
        isAnswered: false,
      };
    }
    questionDto.answers = {};
    if (question.answers) {
      questionDto.answers = question.answers.reduce((acc, answer) => {
        if (!acc[answer.language]) {
          acc[answer.language] = [];
        }
        acc[answer.language].push(new AnswerDtoResponse(answer, false));
        return acc;
      }, {});
    }

    return questionDto;
  }

  static toGetQuestionWithAnswerPrivateDto(
    question: Question,
    answerResult?: QuestionResponse,
    statistics?: PollStatisticsDto[],
  ): QuestionDtoResponseDto {
    const questionDto = new QuestionDtoResponseDto();
    questionDto.id = question.id;
    questionDto.translations = question.questionTranslation
      ? question.questionTranslation.reduce((acc, translation) => {
          acc[translation.language] = translation;
          return acc;
        }, {})
      : {};
    questionDto.type = question.type;
    if (answerResult) {
      questionDto.userAnswerStatus = {
        isAnswered: true,
        isCorrect: answerResult.isCorrect,
        selectedAnswerId: answerResult.answer.id,
        correctAnswerId: question?.answers?.find((e) => e.isCorrect)?.id,
        statistics,
      };
    } else {
      questionDto.userAnswerStatus = {
        isAnswered: false,
      };
    }
    questionDto.answers = {};
    if (question.answers) {
      questionDto.answers = question.answers.reduce((acc, answer) => {
        if (!acc[answer.language]) {
          acc[answer.language] = [];
        }
        acc[answer.language].push(new AnswerDtoResponse(answer, true));
        return acc;
      }, {});
    }

    return questionDto;
  }

  static toGetListQuestionDto(
    questions: Question[],
    questionResponse?: QuestionResponse[],
    statisticsMap?: Record<string, PollStatisticsDto[]>,
  ): QuestionDtoResponseDto[] {
    if (!questionResponse || questionResponse.length === 0) {
      return questions.map((question) =>
        this.toGetQuestionNoAnswerDto(question),
      );
    }
    const map = new Map<string, QuestionResponse>();
    questionResponse.forEach((e) => map.set(e.question?.id, e));
    return questions.map((question) =>
      this.toGetQuestionWithAnswerDto(
        question,
        map.get(question.id),
        statisticsMap?.[question.id],
      ),
    );
  }

  static toGetSubmitAnswerResponseDto(
    response: QuestionResponse,
    question: Question,
    statistics?: PollStatisticsDto[],
  ): SubmitAnswerResponseDto {
    const submitAnswerResponseDto = new SubmitAnswerResponseDto();
    submitAnswerResponseDto.isCorrect = response.isCorrect;
    submitAnswerResponseDto.selectedAnserId = response.answer.id;
    if (question.type === QuestionType.QUIZ) {
      submitAnswerResponseDto.correctAnswerId = question?.answers?.find(
        (answer) => answer.isCorrect,
      )?.id;
    }
    if (question.type === QuestionType.POLL) {
      submitAnswerResponseDto.statistics = statistics || [];
    }
    return submitAnswerResponseDto;
  }

  static toGetReponseDto(
    data: QuestionResponse,
    statistics?: PollStatisticsDto[],
  ): QuestionResponseDto {
    const questionResponseDto = new QuestionResponseDto();
    questionResponseDto.id = data.id;
    questionResponseDto.isCorrectSelectedAnswerId = data.isCorrect;
    questionResponseDto.selectedAnswerId = data.answer.id;
    questionResponseDto.statistics = statistics;
    questionResponseDto.question = this.toGetQuestionWithAnswerPrivateDto(
      data.question,
      data,
      statistics,
    );
    return questionResponseDto;
  }

  static toListResponseDto(data: QuestionResponse[]): QuestionResponseDto[] {
    return data.map((e) => this.toGetReponseDto(e));
  }
}
