import { Injectable } from '@nestjs/common';
import { Page } from '@watch/common';

import { InjectRepository } from '@nestjs/typeorm';
import { QueryRunner, Repository } from 'typeorm';
import { Frame } from '@watch/database';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService } from '@watch/error';
import { FrameError } from '@watch/error/message/frame-error.message';

@Injectable()
export class FrameRepository {
  constructor(
    @InjectRepository(Frame)
    private readonly frameRepository: Repository<Frame>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(FrameRepository.name);
    this.logger.setContext(FrameRepository.name);
    this.logger.log(`${FrameRepository.name} initialized`);
  }

  async findLatestFrame(): Promise<Frame | null> {
    try {
      this.logger.log('Finding latest frame');

      return await this.frameRepository
        .createQueryBuilder('frame')
        .leftJoinAndSelect('frame.translations', 'frameTranslation')
        .where('frame.active = :active', { active: true })
        .orderBy('frame.created_at', 'DESC')
        .getOne();
    } catch (error) {
      this.errorHandlerService.handleError(
        FrameError.ERROR_WHILE_FIND_FRAME_BY_ID,
        error,
      );
    }
  }
}
