import { Controller, Get } from '@nestjs/common';
import { AppLoggerService } from '@watch/logger';

@Controller()
export class PaymentProcessorController {
  constructor(private readonly logger: AppLoggerService) {
    this.logger.setContext(PaymentProcessorController.name);
    this.logger.log(`${PaymentProcessorController.name} initialized`);
  }

  @Get('/health')
  getHealth(): { status: string } {
    return { status: 'ok' };
  }
}
