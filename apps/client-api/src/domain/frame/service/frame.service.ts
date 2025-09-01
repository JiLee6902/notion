import { Injectable, NotFoundException } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { FrameRepository } from '../repository';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService } from '@watch/error';
import { FrameError } from '@watch/error/message/frame-error.message';
import { FilterFrameRequest, FrameDto } from '../dto';

@Injectable()
export class FrameService {
  constructor(
    private frameRepository: FrameRepository,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.errorHandlerService.setContext(FrameService.name);
    this.logger.setContext(FrameService.name);
    this.logger.log(`${FrameService.name} initialized`);
  }

  async getFrameById(id: string): Promise<FrameDto> {
    try {
      this.logger.log('Getting frame by ID', { id });
      const frame = await this.frameRepository.findFrameById(id);
      if (!frame) {
        throw new NotFoundException(FrameError.FRAME_NOT_FOUND);
      }
      return FrameDto.fromEntity(frame);
    } catch (error) {
      this.errorHandlerService.handleError(
        FrameError.ERROR_WHILE_FIND_FRAME_BY_ID,
        error,
        { id },
      );
    }
  }

  async filterAll(query: FilterFrameRequest) {
    try {
      this.logger.log('Filtering frames', { query });
      return await this.frameRepository.filter(query);
    } catch (error) {
      this.errorHandlerService.handleError(
        FrameError.ERROR_WHILE_FILTER_FRAMES,
        error,
        { query },
      );
    }
  }

  async getLatestFrame(): Promise<FrameDto> {
    try {
      this.logger.log('Getting latest frame');
      const frame = await this.frameRepository.findLatestFrame();
      if (!frame) {
        throw new NotFoundException(FrameError.FRAME_NOT_FOUND);
      }
      return FrameDto.fromEntity(frame);
    } catch (error) {
      this.errorHandlerService.handleError(
        FrameError.ERROR_WHILE_FIND_FRAME_BY_ID,
        error,
      );
    }
  }
}
