import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Question } from '@watch/database';
import { Repository } from 'typeorm';
import { GetQuestionsRequestDto } from '../dto';

@Injectable()
export class QuestionRepository {
  constructor(
    @InjectRepository(Question)
    private readonly questionRepository: Repository<Question>,
  ) {}

  async findQuestions(params: GetQuestionsRequestDto) {
    const { page = 1, limit = 10, search, type, language } = params;
    const skip = (page - 1) * limit;

    const queryBuilder = this.questionRepository
      .createQueryBuilder('question')
      .leftJoinAndSelect('question.answers', 'answers')
      .leftJoinAndSelect('question.questionTranslation', 'questionTranslation')
      .where('question.active = :active', { active: true });

    if (search) {
      queryBuilder.andWhere('questionTranslation.content ILIKE :search', {
        search: `%${search}%`,
      });
    }

    if (type) {
      queryBuilder.andWhere('question.type = :type', { type });
    }

    if (language) {
      queryBuilder.andWhere('questionTranslation.language = :lang', {
        lang: language,
      });
    }

    const [questions, total] = await queryBuilder
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return { questions, total };
  }

  async findQuestionByIdWithAnswers(questionId: string) {
    return this.questionRepository.findOne({
      where: { id: questionId, active: true },
      relations: ['answers', 'questionTranslation'],
    });
  }

  async findQuestionById(questionId: string) {
    return this.questionRepository.findOne({ where: { id: questionId } });
  }
}
