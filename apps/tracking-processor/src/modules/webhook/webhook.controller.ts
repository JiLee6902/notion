import {
  Body,
  Controller,
  Headers,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { TrackingService } from '../tracking/tracking.service';
import { DHLWebhookPayload } from '@watch/dhl-express';

@Controller('webhook')
export class WebhookController {
  constructor(
    private readonly webhookService: WebhookService,
    private readonly trackingService: TrackingService,
  ) {}

  @Post('dhl')
  async handleDHLWebhook(
    @Body() payload: DHLWebhookPayload,
    @Headers('x-dhl-signature') signature: string,
  ) {
    const isValid = this.webhookService.verifySignature(payload, signature);
    if (!isValid) {
      throw new UnauthorizedException('Invalid webhook signature');
    }

    await this.trackingService.processWebhookEvent(payload);
    return { status: 'success' };
  }
}
