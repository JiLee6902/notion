import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Answer, Question, QuestionTranslation } from '@watch/database';
import { ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { QuestionController } from './controller';
import { QuestionRepository } from './repository';
import { QuestionService } from './service';

@Module({
  imports: [TypeOrmModule.forFeature([Question, QuestionTranslation, Answer])],
  controllers: [QuestionController],
  providers: [
    QuestionService,
    QuestionRepository,
    ErrorHandlerService,
    AppLoggerService,
  ],
  exports: [QuestionService, QuestionRepository],
})
export class QuestionModule {}
