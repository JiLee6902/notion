import { Module } from '@nestjs/common';
import { WebhookValidatorService } from './service/webhook-validator.service';
import {
  WebhookProcessorService,
  PaymentStatusMappingService,
} from './service/webhook-processor.service';
import { PaymentLinkService } from './service/payment-link.service';
import { PaymentInfoService } from './service/payment-info.service';
import { PaymentMethodsProvider } from './providers';

@Module({
  providers: [
    WebhookValidatorService,
    WebhookProcessorService,
    PaymentStatusMappingService,
    PaymentLinkService,
    PaymentInfoService,
    PaymentMethodsProvider,
  ],
  exports: [
    WebhookValidatorService,
    WebhookProcessorService,
    PaymentStatusMappingService,
    PaymentLinkService,
    PaymentInfoService,
  ],
})
export class PortOneModule {}
