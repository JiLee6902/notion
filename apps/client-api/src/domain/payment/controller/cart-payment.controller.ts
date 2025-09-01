import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AppLoggerService } from '@watch/logger';
import { DtoResponse } from '@watch/common';
import { ErrorHandlerService, OrderError } from '@watch/error';
import {
  CartCheckoutResponseDto,
  CartPaymentRequestDto,
  PreviewOrderRequestDto,
  PreviewOrderResponseDto,
  ShippingRateResponseDto,
} from '../dto';
import { CartPaymentService } from '../service';
import { JwtAuthGuard } from '../../auth';

@ApiTags('Cart Payment API')
@Controller('/api/private/payment/cart')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class CartPaymentController {
  constructor(
    private readonly cartPaymentService: CartPaymentService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(CartPaymentController.name);
    this.errorHandlerService.setContext(CartPaymentController.name);
    this.logger.log(`${CartPaymentController.name} initialized`);
  }

  @Post('refresh-prices')
  @ApiOperation({
    summary: 'Preview order with latest prices',
    description:
      'Check latest product prices and availability for cart items. Does not include shipping costs.',
  })
  @ApiResponse({
    status: 200,
    description: 'Order preview retrieved successfully',
    type: PreviewOrderResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request data',
  })
  async previewOrder(
    @Body() request: PreviewOrderRequestDto,
  ): Promise<DtoResponse<PreviewOrderResponseDto>> {
    this.logger.log('Previewing order', {
      request,
    });

    try {
      const result = await this.cartPaymentService.previewOrder(request);
      return DtoResponse.ok(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_PREVIEW_ORDER,
        error,
        { request },
      );
    }
  }

  @Post('shipping-rate')
  @ApiOperation({
    summary: 'Calculate DHL shipping rates',
    description:
      'Calculate shipping costs using DHL Express API based on cart items and shipping information.',
  })
  async calculateShippingRate(
    @Body() request: CartPaymentRequestDto,
  ): Promise<DtoResponse<ShippingRateResponseDto>> {
    this.logger.log('Calculating shipping rate', {
      request,
    });

    try {
      const result =
        await this.cartPaymentService.calculateShippingRate(request);
      return DtoResponse.ok(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_CALCULATE_SHIPPING_RATE,
        error,
        { request },
      );
    }
  }

  @ApiOperation({
    summary: 'Cart checkout',
    description:
      'Creates order and payment link in one step with idempotency support. Uses latest prices and calculates all fees.',
  })
  @ApiResponse({
    status: 200,
    description: 'Checkout completed',
    type: CartCheckoutResponseDto,
  })
  @Post()
  async createCheckout(
    @Body() dto: CartPaymentRequestDto,
    @Req() req?: any,
  ): Promise<DtoResponse<CartCheckoutResponseDto>> {
    const customerId = req?.user?.id;
    try {
      this.logger.log('Creating cart checkout', {
        customerId,
        itemsCount: dto.items?.length || 0,
      });
      const result = await this.cartPaymentService.initiatePayment(
        customerId,
        dto,
      );
      return DtoResponse.ok<CartCheckoutResponseDto>(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_CREATE_ORDER,
        error,
        { customerId, itemsCount: dto.items?.length || 0 },
      );
    }
  }
}
