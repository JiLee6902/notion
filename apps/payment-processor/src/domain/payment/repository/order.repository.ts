import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from '@watch/database/entities';
import { DataSource, QueryRunner, Repository } from 'typeorm';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, OrderError } from '@watch/error';
import { OrderStatus, PaymentStatus } from '@watch/common';

@Injectable()
export class OrderRepository {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(OrderRepository.name);
    this.errorHandlerService.setContext(OrderRepository.name);
  }

  /**
   * Find an order by its order number
   * @param orderNumber The order number to search for
   * @param queryRunner Optional query runner for transactions
   * @returns The found order or null if not found
   */
  async findByOrderNumber(
    orderNumber: string,
    queryRunner?: QueryRunner,
  ): Promise<Order | null> {
    this.logger.log('Finding order by order number', { orderNumber });

    try {
      let order: Order | null;

      if (queryRunner) {
        order = await queryRunner.manager.findOne(Order, {
          where: { orderNumber },
          relations: [
            'customer',
            'orderDetails',
            'orderDetails.translations',
            'orderDetails.profile',
          ],
        });
      } else {
        order = await this.orderRepository.findOne({
          where: { orderNumber },
          relations: [
            'customer',
            'translations',
            'orderDetails',
            'orderDetails.translations',
          ],
        });
      }

      if (!order) {
        this.logger.log('Order not found', { orderNumber });
        return null;
      }

      return order;
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_FIND_ORDER_BY_ORDER_NUMBER,
        error,
        { orderNumber },
      );
    }
  }

  /**
   * Update the status of an order
   * @param orderId The ID of the order to update
   * @param status The new status
   * @param queryRunner Optional query runner for transactions
   * @returns The updated order
   */
  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    queryRunner?: QueryRunner,
  ) {
    this.logger.log('Updating order status', { orderId, status });

    try {
      if (queryRunner) {
        await queryRunner.manager.update(Order, orderId, { status });
      } else {
        await this.orderRepository.update(orderId, { status });
      }
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_UPDATE_ORDER_STATUS,
        error,
        { orderId, status },
      );
    }
  }

  /**
   * Update both the order status and payment status of an order
   * @param orderNumber The number of the order to update
   * @param status The new order status
   * @param paymentStatus The new payment status
   * @param cardInfo Optional card information for the order
   * @param queryRunner Optional query runner for transactions
   */
  async updateOrderAndPaymentStatus(
    orderNumber: string,
    status: OrderStatus,
    paymentStatus: PaymentStatus,
    cardInfo: string | undefined,
    queryRunner?: QueryRunner,
  ) {
    this.logger.log('Updating order and payment status', {
      orderNumber,
      status,
      paymentStatus,
    });

    try {
      if (queryRunner) {
        await queryRunner.manager.update(Order, orderNumber, {
          status,
          paymentStatus,
          cardInfo,
        });
      } else {
        await this.orderRepository.update(orderNumber, {
          status,
          paymentStatus,
        });
      }
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_UPDATE_ORDER_STATUS,
        error,
        { orderNumber, status, paymentStatus },
      );
    }
  }

  /**
   * Update both the order status and payment status of an order
   * @param orderNumber The orderNumber of the order to update
   * @param status The new order status
   * @param paymentStatus The new payment status
   * @param queryRunner Optional query runner for transactions
   */
  async updateOrderAndPaymentStatusByOrderNumber(
    orderNumber: string,
    status: OrderStatus,
    paymentStatus: PaymentStatus,
    queryRunner?: QueryRunner,
  ) {
    this.logger.log('Updating order and payment status', {
      orderNumber,
      status,
      paymentStatus,
    });

    try {
      if (queryRunner) {
        await queryRunner.manager.update(
          Order,
          { orderNumber: orderNumber },
          {
            status,
            paymentStatus,
          },
        );
      } else {
        await this.orderRepository.update(
          { orderNumber: orderNumber },
          { status, paymentStatus },
        );
      }
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_UPDATE_ORDER_STATUS,
        error,
        { orderNumber, status, paymentStatus },
      );
    }
  }
}
