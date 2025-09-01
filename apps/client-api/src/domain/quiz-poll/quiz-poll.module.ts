import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Customer, Question, QuestionResponse } from '@watch/database';
import { ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { AuthModule } from '../auth';
import { QuestionModule } from '../question';
import {
  QuizPollPrivateController,
  QuizPollPublicController,
} from './controller';
import { QuizPollRepository } from './repository';
import { QuizPollService } from './service';

@Module({
  imports: [
    TypeOrmModule.forFeature([QuestionResponse, Customer, Question]),
    AuthModule,
    QuestionModule,
  ],
  controllers: [QuizPollPrivateController, QuizPollPublicController],
  providers: [
    QuizPollService,
    QuizPollRepository,
    ErrorHandlerService,
    AppLoggerService,
  ],
  exports: [QuizPollService],
})
export class QuizPollModule {}
