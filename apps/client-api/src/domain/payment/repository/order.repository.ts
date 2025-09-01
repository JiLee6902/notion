import { Injectable } from '@nestjs/common';
import { QueryRunner } from 'typeorm';
import { Order, OrderTranslation } from '@watch/database';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, OrderError } from '@watch/error';

@Injectable()
export class OrderRepository {
  constructor(
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(OrderRepository.name);
    this.errorHandlerService.setContext(OrderRepository.name);
  }

  /**
   * Save an order entity
   * @param order The order to save
   * @param queryRunner The query runner for transaction
   * @returns The saved order
   */
  async saveOrder(order: Order, queryRunner: QueryRunner): Promise<Order> {
    try {
      this.logger.log('Saving order', { orderId: order.id });

      return await queryRunner.manager.save(Order, order);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_SAVE_ORDER,
        error,
        { orderId: order.id },
      );
    }
  }

  /**
   * Save order translations
   * @param translations The order translations to save
   * @param queryRunner The query runner for transaction
   * @returns The saved order translations
   */
  async saveOrderTranslations(
    translations: OrderTranslation[],
    queryRunner: QueryRunner,
  ): Promise<OrderTranslation[]> {
    try {
      this.logger.log('Saving order translations', {
        count: translations.length,
        orderId: translations[0]?.order?.id,
      });

      return await queryRunner.manager.save(OrderTranslation, translations);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_SAVE_ORDER_TRANSLATIONS,
        error,
        { translationsCount: translations.length },
      );
    }
  }
}
