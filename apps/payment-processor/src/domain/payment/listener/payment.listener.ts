import { Injectable, OnModuleInit } from '@nestjs/common';
import { Consumer, Kafka } from 'kafkajs';
import { AppLoggerService } from '@watch/logger';
import { KafkaConfigService, KafkaTopic } from '@watch/kafka-core';
import { RedisService } from '@watch/redis';
import { PaymentProcessorService } from '../service';
import { ErrorHandlerService, PaymentError } from '@watch/error';
import { OrderRepository } from '../repository';
import { OrderStatus, PaymentStatus } from '@watch/common';
import {
  PaymentStatusChangedEvent,
  PortOneCallbackDto,
} from '@watch/portone/dto';

@Injectable()
export class PaymentListener implements OnModuleInit {
  private consumer: Consumer;
  private kafka: Kafka;
  private readonly MAX_RETRIES = 3;

  constructor(
    private readonly kafkaConfigService: KafkaConfigService,
    private readonly redisService: RedisService,
    private readonly paymentProcessorService: PaymentProcessorService,
    private readonly orderRepository: OrderRepository,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(PaymentListener.name);
    this.errorHandlerService.setContext(PaymentListener.name);

    this.kafka = new Kafka(this.kafkaConfigService.getConsumerConfig());
    this.consumer = this.kafka.consumer({
      groupId: `${this.kafkaConfigService.groupId}-payment-processor`,
      retry: {
        initialRetryTime: 300,
        retries: 3,
        maxRetryTime: 30000,
        factor: 0.2,
        multiplier: 2,
      },
    });
  }

  async onModuleInit() {
    try {
      await this.consumer.connect();
      this.logger.log('Payment listener connected to Kafka');

      await this.consumer.subscribe({
        topic: KafkaTopic.PAYMENT_STATUS_CHANGED,
        fromBeginning: false,
      });

      await this.consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
          const key = message.key?.toString();
          const value = message.value?.toString();

          // Manual retry logic
          let orderNumber: string | null = null;
          let retryCount = 0;

          try {
            if (!value) {
              this.logger.warn('Received empty message', { topic, partition });
              return;
            }

            const event = PaymentStatusChangedEvent.fromRawPayload(
              JSON.parse(value),
            );
            orderNumber = event.merchantUid;

            // Get current retry count
            retryCount = await this.redisService.getRetryCount(orderNumber);

            this.logger.log('Processing payment event', {
              event,
              retryCount,
              maxRetries: this.MAX_RETRIES,
            });

            // Check if max retries exceeded
            if (retryCount >= this.MAX_RETRIES) {
              this.logger.error(
                'Max retries exceeded, updating order to INTERNAL_ERROR',
                {
                  orderNumber,
                  retryCount,
                },
              );

              // Update order status to INTERNAL_ERROR
              await this.updateOrderToInternalError(
                orderNumber,
                'Max retries exceeded',
              );

              // Reset retry count
              await this.redisService.resetRetryCount(orderNumber);

              return; // Don't throw error → Commit message
            }

            // Check for duplicate events
            const isDuplicate = await this.checkDuplicate(event.merchantUid);
            if (isDuplicate) {
              this.logger.warn('Duplicate payment event received', { event });
              return;
            }

            // Process the payment event
            await this.paymentProcessorService.processPaymentEvent(event);

            // Mark this event as processed
            await this.redisService.markPaymentAsProcessed(event.merchantUid);

            // Reset retry count on success
            await this.redisService.resetRetryCount(orderNumber);

            this.logger.log('Payment event processed successfully', { event });
          } catch (error) {
            // Increment retry count
            if (orderNumber) {
              retryCount =
                await this.redisService.incrementRetryCount(orderNumber);

              this.logger.warn('Payment processing failed', {
                orderNumber,
                retryCount,
                maxRetries: this.MAX_RETRIES,
                error: error.message,
              });

              // Check if this was the last retry
              if (retryCount >= this.MAX_RETRIES) {
                this.logger.error(
                  'Max retries exceeded after error, updating order to INTERNAL_ERROR',
                  {
                    orderNumber,
                    retryCount,
                    error: error.message,
                  },
                );

                // Update order status to INTERNAL_ERROR
                await this.updateOrderToInternalError(
                  orderNumber,
                  error.message,
                );

                // Reset retry count
                await this.redisService.resetRetryCount(orderNumber);

                // // Log final error but don't throw → Commit message
                // this.errorHandlerService.handleError = (message, err, metadata) => {
                //   this.logger.error(message, { ...metadata, error: err.message });
                //   // Don't throw to avoid infinite retry
                // };

                return;
              }
            }

            // Log error for monitoring but don't rethrow to avoid infinite retry
            this.logger.error('Payment processing error, will retry', {
              orderNumber,
              retryCount,
              maxRetries: this.MAX_RETRIES,
              topic,
              partition,
              key,
              error: error.message,
            });

            // Don't throw error → Message gets committed and won't retry infinitely
            // The retry logic is handled manually above
          }
        },
      });
    } catch (error) {
      throw this.errorHandlerService.handleError(
        PaymentError.ERROR_WHILE_INITIALIZE_PAYMENT_LISTENER,
        error,
        {},
      );
    }
  }

  /**
   * Update order status to INTERNAL_ERROR when processing fails
   */
  private async updateOrderToInternalError(
    orderNumber: string,
    errorReason: string,
  ): Promise<void> {
    try {
      this.logger.log('Updating order to INTERNAL_ERROR status', {
        orderNumber,
        errorReason,
      });

      await this.orderRepository.updateOrderAndPaymentStatusByOrderNumber(
        orderNumber,
        OrderStatus.INTERNAL_ERROR,
        PaymentStatus.INTERNAL_ERROR,
      );

      // Optionally store error details for debugging
      const errorKey = `payment:error:${orderNumber}`;
      await this.redisService.set(
        errorKey,
        JSON.stringify({
          orderNumber,
          errorReason,
          timestamp: new Date().toISOString(),
          retryCount: this.MAX_RETRIES,
        }),
        'EX',
        86400, // Keep for 24 hours
      );

      this.logger.log('Order status updated to INTERNAL_ERROR', {
        orderNumber,
        errorReason,
      });
    } catch (updateError) {
      this.logger.error('Failed to update order to INTERNAL_ERROR', {
        orderNumber,
        errorReason,
        updateError: updateError.message,
      });

      // Don't throw error to avoid breaking the message processing
    }
  }

  /**
   * Check if a payment event has already been processed
   */
  private async checkDuplicate(orderNumber: string): Promise<boolean> {
    try {
      const key = `payment:processor:event:${orderNumber}`;
      const exists = await this.redisService.exists(key);
      return exists === 1;
    } catch (error) {
      this.logger.error('Error checking duplicate', {
        orderNumber,
        error: error.message,
      });
      return false; // Assume not duplicate on error
    }
  }
}
