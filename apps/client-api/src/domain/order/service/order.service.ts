import { Injectable, NotFoundException } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, OrderError } from '@watch/error';
import { Language, Page, PageResponse } from '@watch/common';
import { OrderRepository } from '../repository';
import { FilterOrderRequest, OrderDto } from '../dto';

@Injectable()
export class OrderService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(OrderService.name);
    this.errorHandlerService.setContext(OrderService.name);
  }

  async getOrdersByCustomerId(query: FilterOrderRequest): Promise<Page> {
    try {
      this.logger.log('Getting orders for customer', {
        customerId: query.customerId,
      });
      return await this.orderRepository.findOrdersByCustomerId(query);
    } catch (error) {
      this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_GET_ORDERS,
        error,
        { query },
      );
    }
  }

  async getOrderDetails(
    orderId: string,
    customerId: string,
    language?: Language,
  ): Promise<OrderDto> {
    try {
      this.logger.log('Getting order details', {
        orderId,
        customerId,
        language,
      });

      const order = await this.orderRepository.findOrderByIdAndCustomerId(
        orderId,
        customerId,
        language,
      );

      if (!order) {
        throw new NotFoundException(OrderError.ORDER_NOT_FOUND);
      }

      return order;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_GET_ORDER_DETAILS,
        error,
        { orderId, customerId, language },
      );
    }
  }
}
