import { Cron, CronExpression } from '@nestjs/schedule';
import { ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { CustomerRepository } from '../repository';
import { Injectable } from '@nestjs/common';
@Injectable()
export class CustomerService {
  constructor(
    private readonly customerRepository: CustomerRepository,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(CustomerService.name);
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async changeStatusUser() {
    await this.customerRepository.updateCustomersToPermanentlyDeleted();
  }
}
