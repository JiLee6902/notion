import { Controller, Get, UseGuards } from '@nestjs/common';

import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { DtoResponse, UuidParam } from '@watch/common';
import { CustomerError, ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { JwtAuthGuard } from '../../auth';
import { CustomerService } from '../service/customer.service';

@ApiTags('Customer')
@Controller('/api/public/v1/customers')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('access-token')
export class CustomerController {
  constructor(
    private readonly customerService: CustomerService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(CustomerController.name);
    logger.log('CustomerController initialized');
  }

  @ApiOperation({
    summary: 'Customer get detail',
    description: 'Get Customer',
  })
  @Get(':id')
  async get(@UuidParam('id') id: string) {
    try {
      const response = await this.customerService.get(id);
      return DtoResponse.ok(response);
    } catch (error) {
      this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_FIND_CUSTOMER_BY_ID,
        error,
        { id },
      );
    }
  }
}
