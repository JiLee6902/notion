import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { QueryRunner, Repository } from 'typeorm';
import { Order, OrderTranslation } from '@watch/database';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, OrderError } from '@watch/error';
import { Language, Page } from '@watch/common';
import { FilterOrderRequest, OrderDto, OrderFilterResponse } from '../dto';

@Injectable()
export class OrderRepository {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(OrderRepository.name);
    this.errorHandlerService.setContext(OrderRepository.name);
  }

  /**
   * Helper method to convert camelCase sort field names to the appropriate entity field names
   */
  private getSortField(sortBy?: string): string {
    if (!sortBy) return 'createdAt';

    // Map camelCase field names to entity field names if needed
    switch (sortBy) {
      case 'createdAt':
      case 'updatedAt':
      case 'orderDate':
      case 'shippedDate':
      case 'deliveredDate':
      case 'orderNumber':
      case 'status':
      case 'paymentStatus':
      case 'subTotal':
      case 'total':
        return sortBy;
      default:
        return 'createdAt';
    }
  }

  async findOrdersByCustomerId(query: FilterOrderRequest): Promise<Page> {
    try {
      this.logger.log('Finding orders by customer ID', { query });

      // Use TypeORM query builder instead of raw SQL for better type safety and security
      const queryBuilder = this.orderRepository
        .createQueryBuilder('o')
        .leftJoinAndSelect('o.translations', 'orderTranslations')
        .select([
          'o.id',
          'o.createdAt',
          'o.total',
          'o.totalCurrency',
          'o.cardInfo',
          'o.status',
          'o.paymentStatus',
          'o.orderNumber',
          'orderTranslations',
          'o.type',
          'o.language',
        ])
        .where('o.customer_id = :customerId', { customerId: query.customerId })
        .andWhere('o.active = true');

      // Apply filters
      if (query.status) {
        queryBuilder.andWhere('o.status = :status', { status: query.status });
      }

      if (query.paymentStatus) {
        queryBuilder.andWhere('o.paymentStatus = :paymentStatus', {
          paymentStatus: query.paymentStatus,
        });
      }

      if (query.type) {
        queryBuilder.andWhere('o.type = :type', {
          type: query.type,
        });
      }

      if (query.keyword) {
        const iLikePattern = `%${query.keyword}%`;
        queryBuilder.andWhere(
          '(o.orderNumber ILIKE :keyword OR o.receiverName ILIKE :keyword)',
          { keyword: iLikePattern },
        );
      }

      // Apply sorting
      const sortField = this.getSortField(query.sort_by);
      queryBuilder.orderBy(`o.${sortField}`, query.sort_direction);

      // Apply pagination
      queryBuilder.skip((query.page - 1) * query.limit);
      queryBuilder.take(query.limit);

      // Count query - simplified to only count records
      const countQueryBuilder = this.orderRepository
        .createQueryBuilder('o')
        .select('COUNT(DISTINCT o.id)', 'count')
        .leftJoin('o.translations', 'orderTranslations')
        .where('o.customer_id = :customerId', { customerId: query.customerId })
        .andWhere('o.active = true');

      // Apply the same filters to count query
      if (query.status) {
        countQueryBuilder.andWhere('o.status = :status', {
          status: query.status,
        });
      }

      if (query.paymentStatus) {
        countQueryBuilder.andWhere('o.paymentStatus = :paymentStatus', {
          paymentStatus: query.paymentStatus,
        });
      }

      if (query.keyword) {
        const iLikePattern = `%${query.keyword}%`;
        countQueryBuilder.andWhere(
          '(o.orderNumber ILIKE :keyword OR o.receiverName ILIKE :keyword)',
          { keyword: iLikePattern },
        );
      }

      if (query.language) {
        countQueryBuilder.andWhere('orderTranslations.language = :language', {
          language: query.language,
        });
      }

      // Execute queries
      const [orders, countResult] = await Promise.all([
        queryBuilder.getMany(),
        countQueryBuilder.getRawOne(),
      ]);

      const total = parseInt(countResult?.count || '0');
      const contents = orders.map((order) =>
        OrderFilterResponse.fromEntity(order),
      );

      return Page.map(contents, total, query);
    } catch (error) {
      this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_FILTER_ORDERS,
        error,
        { query },
      );
    }
  }

  async findOrderByIdAndCustomerId(
    orderId: string,
    customerId: string,
    language?: Language,
  ): Promise<OrderDto | null> {
    try {
      this.logger.log('Finding order by ID and customer ID', {
        orderId,
        customerId,
        language,
      });

      const queryBuilder = this.orderRepository
        .createQueryBuilder('order')
        .leftJoinAndSelect('order.orderDetails', 'orderDetails')
        .leftJoinAndSelect('order.customer', 'customer')
        .leftJoinAndSelect('orderDetails.translations', 'translations')
        .leftJoinAndSelect('order.translations', 'orderTranslations')
        .leftJoinAndSelect('order.customerContactInfo', 'customerContactInfo')
        .leftJoinAndSelect('order.customerShippingInfo', 'customerShippingInfo')
        .where('order.id = :orderId', { orderId })
        .andWhere('order.customer_id = :customerId', { customerId })
        .andWhere('order.active = true');

      // If language is specified, filter translations by language
      if (language) {
        queryBuilder.andWhere(
          '(translations.language = :language OR orderTranslations.language = :language)',
          {
            language,
          },
        );
      }

      const order = await queryBuilder.getOne();

      if (!order) {
        return null;
      }

      return OrderDto.fromEntity(order);
    } catch (error) {
      this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_FIND_ORDER_BY_ID,
        error,
        { orderId, customerId, language },
      );
    }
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
