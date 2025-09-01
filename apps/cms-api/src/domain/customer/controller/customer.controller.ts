import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import {
  AdminRole,
  DtoResponse,
  MessageResponse,
  PageResponse,
  Roles,
  RolesGuard,
  ValueLabelResponse,
} from '@watch/common';
import { CustomerError, ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { JwtAuthGuard } from '../../auth';
import {
  CreateCustomerRequest,
  CustomerDto,
  DeleteMultipleCustomerRequest,
  FilterCustomerRequest,
  UpdateCustomerRequest,
} from '../dto';
import { CustomerService } from '../service';

@ApiTags('Customer API')
@Controller('/api/admin/v1/customers')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(AdminRole.ADMIN)
export class CustomerController {
  constructor(
    private readonly customerService: CustomerService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(CustomerController.name);
    this.errorHandlerService.setContext(CustomerController.name);
    logger.log(`${CustomerController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Create a new customer',
    description: ' Create a new customer',
  })
  @ApiResponse({
    status: 200,
    description: 'The customer has been successfully created',
    type: CustomerDto,
  })
  @Post()
  async createCustomer(
    @Body() createCustomerRequest: CreateCustomerRequest,
  ): Promise<DtoResponse<CustomerDto>> {
    this.logger.log('Create a new customer', { createCustomerRequest });
    try {
      const customer = await this.customerService.create(createCustomerRequest);
      this.logger.log(`Customer created successfully`, { customer });
      return DtoResponse.ok<CustomerDto>(customer);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_CREATE_CUSTOMER,
        error,
        { createCustomerRequest },
      );
    }
  }

  @ApiOperation({
    summary: 'Update a customer',
    description: 'Update a customer',
  })
  @ApiResponse({
    status: 200,
    description: 'The customer has been successfully updated',
    type: CustomerDto,
  })
  @Patch(':id')
  async updateCustomer(
    @Param('id') id: string,
    @Body() updateCustomerRequest: UpdateCustomerRequest,
  ): Promise<DtoResponse<CustomerDto>> {
    this.logger.log('Update a customer', { id, updateCustomerRequest });
    try {
      const customer = await this.customerService.update(
        id,
        updateCustomerRequest,
      );
      this.logger.log(`Customer updated successfully`, { customer });
      return DtoResponse.ok<CustomerDto>(customer);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_UPDATE_CUSTOMER,
        error,
        { id, updateCustomerRequest },
      );
    }
  }

  @ApiOperation({
    summary: 'Delete a customer',
    description: 'Delete a customer',
  })
  @ApiResponse({
    status: 200,
    description: 'The customer has been successfully deleted',
    type: MessageResponse,
  })
  @Delete(':id')
  async deleteCustomer(
    @Param('id') customerId: string,
  ): Promise<MessageResponse> {
    this.logger.log('Delete a customer', { customerId });
    try {
      const customer = await this.customerService.delete(customerId);
      this.logger.log(`Customer deleted successfully`, { customer });
      return MessageResponse.ok('The customer has been successfully deleted');
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_DELETE_CUSTOMER,
        error,
        { customerId },
      );
    }
  }

  @ApiOperation({
    summary: 'Delete multiple customers',
    description: 'Delete multiple customers',
  })
  @ApiResponse({
    status: 200,
    description: 'The customers have been successfully deleted',
    type: MessageResponse,
  })
  @Delete('multiple-delete')
  async deleteMultipleCustomers(
    @Body() deleteMultipleCustomerRequest: DeleteMultipleCustomerRequest,
  ): Promise<MessageResponse> {
    this.logger.log('Delete multiple customers', {
      deleteMultipleCustomerRequest,
    });
    try {
      const customer = await this.customerService.deleteMultiple(
        deleteMultipleCustomerRequest,
      );
      this.logger.log(`Customers deleted successfully`, { customer });
      return MessageResponse.ok('The customers have been successfully deleted');
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_DELETE_MULTIPLE_CUSTOMERS,
        error,
        { deleteMultipleCustomerRequest },
      );
    }
  }

  @ApiOperation({
    summary: 'Get detail customers',
    description: 'Get all customers by ID',
  })
  @ApiResponse({
    status: 200,
    description: 'Customer found successfully',
    type: CustomerDto,
  })
  @Get(':id')
  async getCustomerById(
    @Param('id') id: string,
  ): Promise<DtoResponse<CustomerDto>> {
    this.logger.log('Get customer by ID', { id });
    try {
      const customer = await this.customerService.getCustomerById(id);
      this.logger.log(`Customer found successfully`, { customer });
      return DtoResponse.ok<CustomerDto>(customer);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_FIND_CUSTOMER_BY_ID,
        error,
        { id },
      );
    }
  }

  @ApiOperation({
    summary: 'Get all customers',
    description: 'Get all customers',
  })
  @ApiResponse({
    status: 200,
    description: 'Customers found successfully',
    type: CustomerDto,
  })
  @Get()
  async filterCustomers(
    @Query() query: FilterCustomerRequest,
  ): Promise<PageResponse<CustomerDto>> {
    this.logger.log('Filter customers', { query });
    try {
      const customers = await this.customerService.filter(query);
      this.logger.log(`Customers filtered successfully`, { customers });
      return PageResponse.ok<CustomerDto>(
        customers.pagination,
        customers.contents,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_FILTER_CUSTOMERS,
        error,
        { query },
      );
    }
  }

  @Get('label-value')
  async getLabelValue(
    @Query() query: FilterCustomerRequest,
  ): Promise<PageResponse<ValueLabelResponse>> {
    this.logger.log('Filter customers', { query });
    try {
      const valueLabels = await this.customerService.getLabelValue(query);
      this.logger.log(`Customers filtered successfully`, { valueLabels });
      return PageResponse.ok<ValueLabelResponse>(
        valueLabels.pagination,
        valueLabels.contents,
      );
    } catch (error) {
      throw this.errorHandlerService.handleError(
        CustomerError.ERROR_WHILE_FILTER_CUSTOMERS,
        error,
        { query },
      );
    }
  }
}
