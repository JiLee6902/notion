import { Injectable } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';
import { KafkaProducerService, KafkaTopic } from '@watch/kafka-core';
import { ErrorHandlerService, OrderError, PaymentError } from '@watch/error';
import {
  PortOneCallbackRepository,
  PortOnePaymentInfoRepository,
} from '../repository';
import {
  PaymentCallbackPayload,
  PaymentInfoService,
  WebhookProcessorService,
  WebhookValidatorService,
} from '@watch/portone';
import { PortOnePaymentInfoDto } from '../dto';
import { PaymentStatusChangedEvent } from '@watch/portone/dto';

/**
 * Service for handling payment webhooks
 */
@Injectable()
export class WebhookService {
  constructor(
    private readonly webhookValidator: WebhookValidatorService,
    private readonly webhookProcessor: WebhookProcessorService,
    private readonly paymentInfoService: PaymentInfoService,
    private readonly portOneCallbackRepository: PortOneCallbackRepository,
    private readonly portOnePaymentInfoRepository: PortOnePaymentInfoRepository,
    private readonly kafkaProducerService: KafkaProducerService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(WebhookService.name);
    this.errorHandlerService.setContext(WebhookService.name);
  }

  /**
   * Process a webhook from PortOne
   * @param rawPayload The raw webhook payload
   * @param headers The webhook headers
   * @returns The processed webhook payload
   */
  async processPortOneWebhook(
    rawPayload: any,
    headers: any,
  ): Promise<PaymentCallbackPayload> {
    try {
      this.logger.log('Processing PortOne webhook', { headers });

      // Step 1: Validate the webhook signature
      this.webhookValidator.validateIP(headers);

      // Step 2: Process the webhook payload (gets normalized payload and saves it to the database)
      const payload = await this.processWebhookPayload(rawPayload);

      // Step 3: Fetch payment information from PortOne ( fetches payment info by impUid and saves it to the database )
      const paymentInfo = await this.processPaymentInfo(payload);

      // Step 4: Publish the payment event to Kafka
      await this.handleKafkaPublishEvent({
        impUid: paymentInfo.impUid,
        merchantUid: payload.merchantUid,
        status: paymentInfo.status,
        timestamp: new Date().toISOString(),
        cardInfo: paymentInfo.cardName + ' ' + paymentInfo.cardNumber,
      });

      return payload;
    } catch (error) {
      return this.handleWebhookError(error, headers);
    }
  }

  /**
   * Handle errors during webhook processing
   * @param error The error that occurred
   * @param headers The webhook headers
   * @throws The original error or a wrapped error
   */
  private handleWebhookError(error: any, headers: any): never {
    // Log the error with context
    this.logger.error('Error processing webhook', {
      error: error.message,
      stack: error.stack,
      headers: {
        'content-type': headers['content-type'],
        'x-portone-signature': headers['x-portone-signature'],
      },
    });

    // Rethrow the error with additional context
    throw this.errorHandlerService.handleError(
      PaymentError.WEBHOOK_PROCESSING_ERROR,
      error,
      { headers },
    );
  }

  private async processPaymentInfo(
    payload: PaymentCallbackPayload,
  ): Promise<PortOnePaymentInfoDto> {
    const portOnePaymentInfoRaw =
      await this.paymentInfoService.getPaymentByImpUid(payload.impUid);

    const portOnePaymentInfoDto = PortOnePaymentInfoDto.fromRaw(
      portOnePaymentInfoRaw,
    );

    const portOnePaymentInfoPartial =
      PortOnePaymentInfoDto.mapToPaymentInfoEntity(portOnePaymentInfoRaw);

    await this.portOnePaymentInfoRepository.save(portOnePaymentInfoPartial);

    return portOnePaymentInfoDto;
  }

  private async processWebhookPayload(
    rawPayload: any,
  ): Promise<PaymentCallbackPayload> {
    this.logger.log('Processing webhook payload', { rawPayload });

    // Normalize the payload
    const normalizedPayload =
      this.webhookProcessor.normalizePayload(rawPayload);

    // Save payload to the database
    await this.portOneCallbackRepository.save(normalizedPayload);

    // Process the callback
    return normalizedPayload;
  }

  /**
   * Publish a payment event to Kafka
   * @param event The payment event to publish
   */
  private async handleKafkaPublishEvent(
    event: PaymentStatusChangedEvent,
  ): Promise<void> {
    try {
      await this.kafkaProducerService.send(
        KafkaTopic.PAYMENT_STATUS_CHANGED,
        event,
        event.merchantUid, // Use merchantUid as the key
      );
      this.logger.log('Payment event published to Kafka', {
        impUid: event.impUid,
        merchantUid: event.merchantUid,
      });
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_CREATE_ORDER,
        error,
        { orderNumber: event.merchantUid },
      );
    }
  }
}
