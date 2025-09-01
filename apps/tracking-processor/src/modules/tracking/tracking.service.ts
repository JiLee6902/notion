import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { DHLExpressService, TrackingResponse } from '@watch/dhl-express';
import { KafkaProducerService } from '@watch/kafka-core';
import { RedisService } from '@watch/redis';
import { DHLWebhookPayload } from '@watch/dhl-express';

@Injectable()
export class TrackingService {
  constructor(
    private readonly dhlService: DHLExpressService,
    private readonly kafkaService: KafkaProducerService,
    private readonly redisService: RedisService,
  ) {}

  @Cron(CronExpression.EVERY_5_MINUTES)
  async updateTrackingStatus(): Promise<void> {
    const shipments = await this.getActiveShipments();
    await this.processBulkTracking(shipments);
  }

  async trackShipment(trackingNumber: string): Promise<TrackingResponse> {
    const key = `tracking:${trackingNumber}`;
    const cached = await this.redisService.get(key);
    if (cached) return JSON.parse(cached) as TrackingResponse;

    const trackingData = await this.dhlService.trackShipment(trackingNumber);
    await this.redisService.setex(key, 300, JSON.stringify(trackingData));
    return trackingData;
  }

  async processWebhookEvent(event: DHLWebhookPayload): Promise<void> {
    await this.publishTrackingEvent(event);
  }

  private async publishTrackingEvent(event: DHLWebhookPayload): Promise<void> {
    await this.kafkaService.send('tracking.updates', {
      trackingNumber: event.trackingNumber,
      status: event.status,
      timestamp: new Date(),
      location: event.location,
      estimatedDelivery: event.estimatedDelivery,
    });
  }

  private async getActiveShipments(): Promise<string[]> {
    // stub: normally load active tracking numbers from DB
    return [];
  }

  private async processBulkTracking(trackingNumbers: string[]) {
    for (const tn of trackingNumbers) {
      await this.trackShipment(tn);
    }
  }
}
