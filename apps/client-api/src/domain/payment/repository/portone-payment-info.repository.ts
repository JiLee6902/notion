import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PortOnePaymentInfo } from '@watch/database/entities/portone-payment-info.entity';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, PaymentError } from '@watch/error';

@Injectable()
export class PortOnePaymentInfoRepository {
  constructor(
    @InjectRepository(PortOnePaymentInfo)
    private readonly portOnePaymentInfoRepository: Repository<PortOnePaymentInfo>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(PortOnePaymentInfoRepository.name);
    this.errorHandlerService.setContext(PortOnePaymentInfoRepository.name);
  }

  /**
   * Save payment information from PortOne API
   * @param paymentInfo The payment information to save
   * @param queryRunner Optional query runner for transactions
   * @returns The saved PortOnePaymentInfo entity
   */
  async save(
    paymentInfo: Partial<PortOnePaymentInfo>,
    queryRunner?: QueryRunner,
  ): Promise<PortOnePaymentInfo> {
    this.logger.log('Saving PortOne payment information', {
      impUid: paymentInfo.impUid,
      merchantUid: paymentInfo.merchantUid,
    });

    try {
      // Save the entity
      if (queryRunner) {
        return await queryRunner.manager.save(PortOnePaymentInfo, paymentInfo);
      } else {
        return await this.portOnePaymentInfoRepository.save(paymentInfo);
      }
    } catch (error) {
      throw this.errorHandlerService.handleError(
        PaymentError.ERROR_WHILE_SAVE_PORTONE_PAYMENT_INFO,
        error,
        { impUid: paymentInfo.impUid, merchantUid: paymentInfo.merchantUid },
      );
    }
  }
}
