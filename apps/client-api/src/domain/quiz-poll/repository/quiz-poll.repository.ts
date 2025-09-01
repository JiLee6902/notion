import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Question, QuestionResponse } from '@watch/database';
import { ErrorHandlerService } from '@watch/error';
import { In, Repository } from 'typeorm';
import {
  FilterGetResponseDto,
  GetQuestionsRequestDto,
  PollStatisticsDto,
} from '../dto';

@Injectable()
export class QuizPollRepository {
  constructor(
    @InjectRepository(QuestionResponse)
    private readonly questionResponseRepository: Repository<QuestionResponse>,
    private readonly errorHandlerService: ErrorHandlerService,
    @InjectRepository(Question)
    private readonly questionRepository: Repository<Question>,
  ) {}

  async findQuestions(params: GetQuestionsRequestDto) {
    const {
      page = 1,
      limit = 10,
      search,
      type,
      language,
      sort_by,
      sort_direction,
    } = params;
    const skip = (page - 1) * limit;

    const queryBuilder = this.questionRepository
      .createQueryBuilder('question')
      .leftJoinAndSelect('question.answers', 'answers')
      .leftJoinAndSelect('question.questionTranslation', 'questionTranslation')
      .where('question.active = :active', { active: true })
      .andWhere('question.selectedOrder IS NOT NULL');

    if (search) {
      queryBuilder.andWhere('questionTranslation.content ILIKE :search', {
        search: `%${search}%`,
      });
    }

    if (type) {
      queryBuilder.andWhere('question.type = :type', { type });
    }

    if (language) {
      queryBuilder
        .andWhere('questionTranslation.language = :lang', {
          lang: language,
        })
        .andWhere('answers.language = :lang', {
          lang: language,
        });
    }

    const [questions, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .orderBy(`question.${sort_by}`, sort_direction)
      .getManyAndCount();

    return { questions, total };
  }

  async getQuestionResponseByCustomerAndQuestionIds(
    customerId: string,
    questionIds: string[],
  ): Promise<QuestionResponse[]> {
    const result = await this.questionResponseRepository.find({
      where: {
        question: {
          id: In(questionIds),
        },
        customer: {
          id: customerId,
        },
      },
      relations: { question: true, answer: true },
    });
    return result;
  }

  async findQuestionById(questionId: string): Promise<Question | null> {
    return this.questionRepository.findOne({
      where: { id: questionId },
      relations: ['answers', 'questionTranslation'],
    });
  }

  async saveResponse(
    questionId: string,
    answerId: string,
    customerId: string,
    isCorrect: boolean,
  ) {
    const response = this.questionResponseRepository.create({
      question: { id: questionId },
      answer: { id: answerId },
      isCorrect: isCorrect,
      customer: { id: customerId },
    });
    return this.questionResponseRepository.save(response);
  }

  async getCustomerResponses(filter: FilterGetResponseDto, customerId: string) {
    const { limit, page, sort_by, sort_direction, language } = filter;

    const queryBuilder = this.questionResponseRepository
      .createQueryBuilder('response')
      .leftJoinAndSelect('response.question', 'question')
      .leftJoinAndSelect('response.answer', 'answer')
      .leftJoinAndSelect('question.questionTranslation', 'questionTrans')
      .leftJoinAndSelect('question.answers', 'answerQuestion')
      .leftJoin('response.customer', 'customer')
      .where('customer.id = :customerId', { customerId })
      .andWhere('question.selectedOrder IS NOT NULL');

    if (language) {
      queryBuilder.andWhere('questionTrans.language = :language', { language });
    }

    if (sort_by) {
      queryBuilder.orderBy(`response.${sort_by}`, sort_direction);
    }

    const [data, total] = await queryBuilder
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total };
  }

  async getAnonymousResponses(anonymousId: string) {
    return this.questionResponseRepository.find({
      where: { anonymousId },
      relations: ['question', 'answer'],
    });
  }

  async getPollStatistics(questionId: string): Promise<PollStatisticsDto[]> {
    const [total, answers] = await Promise.all([
      this.questionResponseRepository.count({
        where: { question: { id: questionId } },
      }),
      this.questionResponseRepository
        .createQueryBuilder('response')
        .select('response.answer_id', 'answerId')
        .addSelect('COUNT(*)', 'count')
        .where('response.question_id = :questionId', { questionId })
        .groupBy('response.answer_id')
        .getRawMany(),
    ]);
    return answers.map((a) => ({
      answerId: a.answerId,
      percent: total ? Math.round((a.count / total) * 100) : 0,
      count: Number(a.count),
    }));
  }
}
