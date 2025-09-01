import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PortOneCallback } from '@watch/database/entities';
import { QueryRunner, Repository } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, PaymentError } from '@watch/error';

@Injectable()
export class PortOneCallbackRepository {
  constructor(
    @InjectRepository(PortOneCallback)
    private readonly portOneCallbackRepository: Repository<PortOneCallback>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(PortOneCallbackRepository.name);
    this.errorHandlerService.setContext(PortOneCallbackRepository.name);
  }

  /**
   * Save a PortOne callback payload
   * @param portOneCallback The PortOne callback payload
   * @param queryRunner Optional query runner for transactions
   * @returns The saved PortOneCallback entity
   */
  async save(
    portOneCallback: Partial<PortOneCallback>,
    queryRunner?: QueryRunner,
  ) {
    this.logger.log('Saving PortOne callback payload');

    try {
      // Save the entity
      if (queryRunner) {
        await queryRunner.manager.save(portOneCallback);
      } else {
        await this.portOneCallbackRepository.save(portOneCallback);
      }
    } catch (error) {
      throw this.errorHandlerService.handleError(
        PaymentError.ERROR_WHILE_SAVE_PORTONE_CALLBACK,
        error,
      );
    }
  }
}
