import { Injectable, OnModuleInit } from '@nestjs/common';
import { MailType } from '@watch/common';
import { Notification } from '@watch/database';
import { ErrorHandlerService } from '@watch/error';
import { NotificationError } from '@watch/error/message/notification.message';
import { KafkaConfigService, KafkaTopic } from '@watch/kafka-core';
import { AppLoggerService } from '@watch/logger';
import { RedisService } from '@watch/redis';
import { Consumer, Kafka } from 'kafkajs';
import { MailService } from '../service';

interface NotificationPayload {
  type: MailType;
  email: string;
  context: any;
}

@Injectable()
export class NotificationListener implements OnModuleInit {
  private consumer: Consumer;
  private kafka: Kafka;

  constructor(
    private readonly kafkaConfigService: KafkaConfigService,
    private readonly redisService: RedisService,
    private readonly mailService: MailService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(NotificationListener.name);
    this.errorHandlerService.setContext(NotificationListener.name);

    this.kafka = new Kafka(this.kafkaConfigService.getConsumerConfig());
    this.consumer = this.kafka.consumer({
      groupId: `${this.kafkaConfigService.groupId}-notification-debug`,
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
      this.logger.log('Notification listener connected to Kafka');

      await this.consumer.subscribe({
        topics: [
          KafkaTopic.NOTIFICATION_CREATED,
          KafkaTopic.NOTIFICATION_CMS_CREATED,
        ],
        fromBeginning: false,
      });
      this.logger.log(
        `Subscribed to topics: ${KafkaTopic.NOTIFICATION_CREATED}, ${KafkaTopic.NOTIFICATION_CMS_CREATED}`,
      );

      // Debug hooks
      this.consumer.on(this.consumer.events.GROUP_JOIN, (e) =>
        this.logger.log('GROUP_JOIN', e.payload),
      );
      this.consumer.on(this.consumer.events.CRASH, (e) =>
        this.logger.error('CRASH', e.payload.error),
      );

      await this.consumer.run({
        eachMessage: async ({ topic, partition, message }) => {
          await this.processMessage(topic, partition, message);
        },
      });
    } catch (error) {
      throw this.errorHandlerService.handleError(
        NotificationError.ERROR_WHILE_INIT_NOTIFICATION,
        error,
        {},
      );
    }
  }

  private async processMessage(topic: string, partition: number, message: any) {
    const key = message.key?.toString();
    const raw = message.value?.toString();

    // Log với topic info
    this.logger.log('Received message:', {
      topic,
      partition,
      key,
      value: raw,
      offset: message.offset,
    });

    if (!raw) {
      return this.logger.warn('Received empty message', {
        topic,
        partition,
      });
    }

    try {
      const payload = this.parsePayload(raw);

      // Log parsed payload với topic
      this.logger.log('Parsed payload:', {
        topic,
        partition,
        payload,
      });

      await this.handleMailByTopic(topic, payload);

      this.logger.log('Message processed successfully:', {
        topic,
        partition,
        type: payload.type,
        payload,
      });
    } catch (err) {
      this.logger.error('Message processing failed:', {
        topic,
        partition,
        key,
        error: err,
        raw,
      });

      // TODO: Send to DLT
      // await this.sendToDLT(topic, key, raw, err);
    }
  }

  private parsePayload(raw: string): any {
    try {
      const parsed = JSON.parse(raw);
      return parsed;
    } catch (err) {
      throw new Error(`Invalid JSON payload: ${err.message}`);
    }
  }

  private async handleMailByTopic(topic: string, payload: any) {
    // Log processing start
    this.logger.log(`Processing mail for topic: ${topic}`, {
      payload,
    });

    switch (topic) {
      case KafkaTopic.NOTIFICATION_CREATED:
        await this.handleNotificationCreated(payload);
        break;

      case KafkaTopic.NOTIFICATION_CMS_CREATED:
        await this.handleNotificationCmsCreated(payload);
        break;

      default:
        this.logger.warn('Unknown topic for mail processing', { payload });
      // throw new Error(`Unsupported topic: ${topic}`);
    }
  }

  private async handleNotificationCreated(payload: any) {
    this.logger.log('Processing NOTIFICATION_CREATED:', { payload });
    const { type, email, context } = payload;

    switch (type) {
      case MailType.FORGOT_PASSWORD:
      case MailType.VERIFY_REGISTER_ACCOUNT:
      case MailType.FORGOT_USERNAME:
        await this.mailService.sendOtpMail(email, {
          ...context,
          email,
        });
        break;

      case MailType.WELCOME:
        await this.mailService.sendWelcomeMail(email, context);
        break;

      default:
        this.logger.warn('Unknown mail type for NOTIFICATION_CREATED', {
          type,
        });
        throw new Error(
          `Unsupported mail type: ${type} for NOTIFICATION_CREATED`,
        );
    }
  }

  private async handleNotificationCmsCreated(payload: Notification) {
    this.logger.log('Handle message from topic NOTIFICATION_CMS_CREATED', {
      payload,
    });
    await this.mailService.sendBatchMailFromNotifications(payload);
  }

  private async sendToDLT(
    topic: string,
    key: string,
    value: string,
    error: Error,
  ) {
    this.logger.log('Sending to DLT:', { topic, key, error: error.message });
  }
}
