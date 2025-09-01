import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import {
  OrderRepository,
  ProductRepository,
  ProfileRepository,
} from '../repository';
import {
  ErrorHandlerService,
  NotFoundException,
  OrderError,
} from '@watch/error';
import { OrderStatus, OrderType, PaymentStatus } from '@watch/common';
import { DataSource, QueryRunner } from 'typeorm';
import { Customer, Order, OrderDetail } from '@watch/database';
import { PaymentStatusChangedEvent } from '@watch/portone/dto';

@Injectable()
export class PaymentProcessorService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly profileRepository: ProfileRepository,
    private readonly productRepository: ProductRepository,
    private readonly dataSource: DataSource,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(PaymentProcessorService.name);
    this.errorHandlerService.setContext(PaymentProcessorService.name);
  }

  /**
   * Process a payment event
   * @param event The payment event to process
   */
  async processPaymentEvent(event: PaymentStatusChangedEvent): Promise<void> {
    this.logger.log('Processing payment event', {
      event,
    });

    // Create a query runner for transaction
    const queryRunner = this.dataSource.createQueryRunner();

    try {
      // Start transaction
      await queryRunner.connect();
      await queryRunner.startTransaction();

      this.logger.log('Started transaction for processing payment event', {
        event,
      });

      // Find the order by order number
      const order = await this.orderRepository.findByOrderNumber(
        event.merchantUid,
        queryRunner,
      );

      if (!order) {
        throw new NotFoundException(OrderError.ORDER_NOT_FOUND);
      }

      // Update order status based on payment status
      if (event.status === 'paid') {
        await this.processSuccessfulPayment(order, event, queryRunner);
      } else {
        await this.processFailedPayment(order, event, queryRunner);
      }

      // Commit the transaction
      await queryRunner.commitTransaction();
      this.logger.log('Committed transaction for payment event', {
        orderId: event.merchantUid,
      });
    } catch (error) {
      // Rollback transaction on error
      await queryRunner.rollbackTransaction();

      // Set order status to error
      const orderNumber = event.merchantUid;

      await this.orderRepository.updateOrderAndPaymentStatus(
        orderNumber,
        OrderStatus.INTERNAL_ERROR,
        PaymentStatus.INTERNAL_ERROR,
        event.cardInfo,
      );

      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_UPDATE_ORDER_STATUS,
        error,
        { orderId: event.merchantUid, status: event.status },
      );
    } finally {
      // Release query runner
      await queryRunner.release();
    }
  }

  /**
   * Process a successful payment
   * @param order The order associated with the payment
   * @param event The payment event
   * @param queryRunner Optional query runner for transactions
   */
  private async processSuccessfulPayment(
    order: Order,
    event: PaymentStatusChangedEvent,
    queryRunner: QueryRunner,
  ): Promise<void> {
    this.logger.log('Processing successful payment', {
      orderId: order.id,
      orderType: order.type,
    });

    try {
      // Update order status and payment status within transaction
      await this.orderRepository.updateOrderAndPaymentStatus(
        order.id,
        OrderStatus.COMPLETED,
        PaymentStatus.PAID,
        event.cardInfo,
        queryRunner,
      );

      // Get customer and order details
      const customer = order.customer;
      const orderDetails = order.orderDetails;

      if (!orderDetails || orderDetails.length === 0) {
        throw new NotFoundException(OrderError.ORDER_DETAILS_NOT_FOUND);
      }

      // Process order details based on order type
      if (order.type === OrderType.CONTENT) {
        // Handle profile orders
        await this.processProfileOrderDetails(
          orderDetails,
          customer,
          queryRunner,
        );
      } else if (order.type === OrderType.ITEM) {
        // Handle product orders
        // await this.processProductOrderDetails(
        //   orderDetails,
        //   customer,
        //   queryRunner,
        // );
      } else {
        this.logger.warn('Unknown order type', { orderType: order.type });
      }

      // Additional actions could be taken here, such as:
      // - Sending confirmation email
      // - Triggering other workflows
      // - Updating inventory
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_UPDATE_ORDER_STATUS,
        error,
        { order },
      );
    }
  }

  /**
   * Process profile order details for successful payment
   * @param orderDetails The order details containing profiles
   * @param customer The customer who made the purchase
   * @param queryRunner Query runner for transactions
   */
  private async processProfileOrderDetails(
    orderDetails: OrderDetail[],
    customer: Customer,
    queryRunner: QueryRunner,
  ): Promise<void> {
    this.logger.log('Processing profile order details', {
      customerId: customer.id,
      orderDetailsCount: orderDetails.length,
    });

    for (const orderDetail of orderDetails) {
      if (!orderDetail.profile) {
        throw new NotFoundException(OrderError.ORDER_DETAILS_PROFILE_NOT_FOUND);
      }

      // Create customer-profile association within transaction
      await this.profileRepository.createCustomerProfile(
        orderDetail.profile,
        customer,
        orderDetail,
        queryRunner,
      );

      this.logger.log('Created customer-profile association', {
        customerId: customer.id,
        profileId: orderDetail.profile.id,
      });
    }
  }

  /**
   * Process product order details for successful payment
   * @param orderDetails The order details containing products
   * @param customer The customer who made the purchase
   * @param queryRunner Query runner for transactions
   */
  private async processProductOrderDetails(
    orderDetails: OrderDetail[],
    customer: Customer,
    queryRunner: QueryRunner,
  ): Promise<void> {
    this.logger.log('Processing product order details', {
      customerId: customer.id,
      orderDetailsCount: orderDetails.length,
    });

    for (const orderDetail of orderDetails) {
      if (!orderDetail.product) {
        throw new NotFoundException(OrderError.ORDER_DETAILS_PRODUCT_NOT_FOUND);
      }

      this.logger.log('Processing product order detail', {
        customerId: customer.id,
        productId: orderDetail.product.id,
        quantity: orderDetail.quantity,
      });

      // For product orders, typically you might want to:
      // - Update inventory
      // - Create shipping records
      // - Send order confirmation
      // - etc.

      // Since this is a physical product, the order status should be updated
      // to reflect the fulfillment process (e.g., TO_SHIP instead of COMPLETED)
      // This might be handled elsewhere in your system
    }
  }

  /**
   * Process a failed payment
   * @param order The order associated with the payment
   * @param event The payment event
   * @param queryRunner Query runner for transactions
   */
  private async processFailedPayment(
    order: Order,
    event: PaymentStatusChangedEvent,
    queryRunner: QueryRunner,
  ): Promise<void> {
    this.logger.log('Processing failed payment', {
      orderId: order.id,
    });

    try {
      // Update order status and payment status within transaction
      await this.orderRepository.updateOrderAndPaymentStatus(
        order.id,
        OrderStatus.CANCELLED,
        PaymentStatus.FAILED,
        event.cardInfo,
        queryRunner,
      );

      // Additional actions could be taken here, such as:
      // - Sending payment failure notification
      // - Triggering retry workflows
      // - Updating analytics
      // - Restoring inventory (if applicable)
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_UPDATE_ORDER_STATUS,
        error,
        { order },
      );
    }
  }
}
