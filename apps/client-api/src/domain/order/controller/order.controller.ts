import { Controller, Get, Param, Query, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, OrderError } from '@watch/error';
import { DtoResponse, Language, PageResponse } from '@watch/common';
import { OrderService } from '../service';
import { FilterOrderRequest, OrderDto } from '../dto';
import { JwtAuthGuard } from '../../auth';

@ApiTags('Order Management')
@Controller('api/private/v1/orders')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class OrderController {
  constructor(
    private readonly orderService: OrderService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(OrderController.name);
    this.errorHandlerService.setContext(OrderController.name);
  }

  @ApiOperation({
    summary: 'Get customer orders',
    description:
      'Get paginated list of orders for the authenticated customer with optional language filtering for translations',
  })
  @ApiResponse({
    status: 200,
    description: 'Orders retrieved successfully',
  })
  @ApiQuery({
    name: 'language',
    description: 'Optional language filter for translations',
    type: String,
    enum: Language,
    required: false,
  })
  @Get()
  async getOrders(
    @Query() query: FilterOrderRequest,
    @Req() req: any,
  ): Promise<PageResponse<OrderDto>> {
    this.logger.log('Getting customer orders', { query });

    try {
      query.customerId = req.user?.id;
      const page = await this.orderService.getOrdersByCustomerId(query);
      return PageResponse.ok<OrderDto>(page.pagination, page.contents);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_GET_ORDERS,
        error,
        { query },
      );
    }
  }

  @ApiOperation({
    summary: 'Get order details',
    description:
      'Get detailed information about a specific order with optional language filtering for translations',
  })
  @ApiParam({
    name: 'orderId',
    description: 'Order ID',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Order details retrieved successfully',
    type: OrderDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found or access denied',
  })
  @ApiQuery({
    name: 'language',
    description: 'Optional language filter for translations',
    type: String,
    enum: Language,
    required: false,
  })
  @Get(':orderId')
  async getOrderDetails(
    @Param('orderId') orderId: string,
    @Req() req: any,
    @Query('language') language?: Language,
  ): Promise<DtoResponse<OrderDto>> {
    this.logger.log('Getting order details', { orderId, language });
    try {
      const customerId = req.user?.id;
      const result = await this.orderService.getOrderDetails(
        orderId,
        customerId,
        language,
      );
      return DtoResponse.ok(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_GET_ORDER_DETAILS,
        error,
        { orderId, language },
      );
    }
  }
}
