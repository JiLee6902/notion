import { Body, Controller, Headers, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AppLoggerService } from '@watch/logger';
import { ErrorHandlerService, OrderError } from '@watch/error';
import { WebhookService } from '../service/webhook.service';

@ApiTags('Payment Webhook API')
@Controller('/api/payment')
export class WebhookPaymentController {
  constructor(
    private readonly webhookService: WebhookService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(WebhookPaymentController.name);
    this.errorHandlerService.setContext(WebhookPaymentController.name);
    this.logger.log(`${WebhookPaymentController.name} initialized`);
  }

  @ApiOperation({
    summary: 'PortOne payment callback',
    description: 'Receives payment status callbacks from PortOne',
  })
  @ApiResponse({
    status: 200,
    description: 'Callback processed successfully',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
      },
    },
  })
  @Post('/portone/callback')
  async portoneCallback(
    @Body() payload: any,
    @Headers() headers: any,
  ): Promise<{ status: string }> {
    this.logger.log('Received PortOne callback', {
      payload,
    });

    try {
      // Process the callback
      await this.webhookService.processPortOneWebhook(payload, headers);

      return { status: 'ok' };
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_CREATE_ORDER,
        error,
        {
          orderRef: payload.order_ref,
          merchantOrderRef: payload.merchant_order_ref,
          status: payload.status,
          statusCode: payload.status_code,
          statusReason: payload.status_reason,
        },
      );
    }
  }
}
