import { Injectable } from '@nestjs/common';
import { createHmac } from 'crypto';
import { DHLWebhookPayload } from '@watch/dhl-express';

@Injectable()
export class WebhookService {
  verifySignature(payload: DHLWebhookPayload, signature: string): boolean {
    const secret = process.env.DHL_WEBHOOK_SECRET || '';
    if (!secret) return true; // allow in dev
    try {
      const computed = createHmac('sha256', secret)
        .update(JSON.stringify(payload))
        .digest('hex');
      return computed === signature;
    } catch {
      return false;
    }
  }
}
