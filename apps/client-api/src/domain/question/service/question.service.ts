import { Injectable } from '@nestjs/common';
import {
  PageResponse,
  Pagination,
} from '@watch/common/utils/payload/response/page.response';
import {
  AnswerDto,
  GetQuestionsRequestDto,
  QuestionDto,
} from '../dto/question.dto';
import { QuestionRepository } from '../repository/question.repository';

@Injectable()
export class QuestionService {
  constructor(private readonly questionRepository: QuestionRepository) {}

  async getQuestions(
    params: GetQuestionsRequestDto,
  ): Promise<PageResponse<QuestionDto>> {
    const { questions, total } =
      await this.questionRepository.findQuestions(params);
    const lang = params.language;
    const questionDtos: QuestionDto[] = questions.map((q) => {
      let content = '';
      if (Array.isArray(q.questionTranslation)) {
        if (lang) {
          const trans = q.questionTranslation.find((t) => t.language === lang);
          content = trans?.content || '';
        } else {
          content = q.questionTranslation[0]?.content || '';
        }
      }
      const answers: AnswerDto[] = (q.answers || []).map((a) => ({
        id: a.id,
        content: a.content,
        // isCorrect: a.isCorrect,
      }));
      return {
        id: q.id,
        content,
        type: q.type,
        answers,
      };
    });
    const pagination = await Pagination.map(
      total,
      params.page || 1,
      params.limit || 10,
    );
    return PageResponse.ok(pagination, questionDtos);
  }

  async getQuestionById(id: string): Promise<QuestionDto | null> {
    const question =
      await this.questionRepository.findQuestionByIdWithAnswers(id);
    if (!question) return null;
    let content = '';
    if (Array.isArray(question.questionTranslation)) {
      content = question.questionTranslation[0]?.content || '';
    }
    const answers: AnswerDto[] = (question.answers || []).map((a) => ({
      id: a.id,
      content: a.content,
      // isCorrect: a.isCorrect,
    }));
    return {
      id: question.id,
      content,
      type: question.type,
      answers,
    };
  }
}
