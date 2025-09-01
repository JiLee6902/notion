import {
  Body,
  Controller,
  Delete,
  Get,
  Patch,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { DtoResponse } from '@watch/common';
import { AccountError, ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { JwtAuthGuard } from '../../auth';
import {
  AccountDto,
  ChangePasswordRequest,
  CustomerPublicInfoDto,
  DeleteAccountRequest,
  UpdateAccountDto,
  UpdateCustomerPublicInfoDto,
} from '../dto';
import { AccountService } from '../service';

@ApiTags('Account')
@Controller('/api/private/v1/accounts')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class AccountPrivateController {
  constructor(
    private readonly accountService: AccountService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(AccountPrivateController.name);
    this.errorHandlerService.setContext(AccountPrivateController.name);
    logger.log(`${AccountPrivateController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Get account information',
    description: "Get the current user's account information",
  })
  @ApiResponse({
    status: 200,
    description: 'Account information retrieved successfully',
    type: AccountDto,
  })
  @Get()
  async getAccount(@Req() req: any): Promise<DtoResponse<AccountDto>> {
    const userId = req.user.id;
    this.logger.log('Getting account information', { userId });
    try {
      const account = await this.accountService.getAccountByUserId(userId);
      this.logger.log('Account information retrieved successfully', { userId });
      return DtoResponse.ok<AccountDto>(account);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_GET_ACCOUNT,
        error,
        { userId },
      );
    }
  }

  @ApiOperation({
    summary: 'Update account information',
    description: "Update the current user's account information",
  })
  @ApiResponse({
    status: 200,
    description: 'Account information updated successfully',
    type: AccountDto,
  })
  @Patch()
  async updateAccount(
    @Body() updateAccountDto: UpdateAccountDto,
    @Req() req: any,
  ): Promise<DtoResponse<AccountDto>> {
    const userId = req.user.id;
    this.logger.log('Updating account information', {
      userId,
      updateAccountDto,
    });
    try {
      const updatedAccount = await this.accountService.updateAccount(
        userId,
        updateAccountDto,
      );
      this.logger.log('Account information updated successfully', { userId });
      return DtoResponse.ok<AccountDto>(updatedAccount);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_UPDATE_ACCOUNT,
        error,
        { userId, updateAccountDto },
      );
    }
  }

  @ApiOperation({
    summary: 'Update customer public information',
    description: "Update the current user's public profile information",
  })
  @ApiResponse({
    status: 200,
    description: 'Customer public information updated successfully',
    type: CustomerPublicInfoDto,
  })
  @Patch('/public-info')
  async updateCustomerPublicInfo(
    @Body() updateDto: UpdateCustomerPublicInfoDto,
    @Req() req: any,
  ): Promise<DtoResponse<CustomerPublicInfoDto>> {
    const userId = req.user.id;
    this.logger.log('Updating customer public information', {
      userId,
      updateDto,
    });
    try {
      updateDto.customerId = userId;
      const updatedPublicInfo =
        await this.accountService.updateCustomerPublicInfo(userId, updateDto);
      this.logger.log('Customer public information updated successfully', {
        userId,
      });
      return DtoResponse.ok<CustomerPublicInfoDto>(updatedPublicInfo);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_UPDATE_CUSTOMER_PUBLIC_INFO,
        error,
        { userId, updateDto },
      );
    }
  }

  @ApiOperation({
    summary: 'Change account password',
    description: "Change the current user's password",
  })
  @ApiResponse({
    status: 200,
    description: 'Password changed successfully',
    schema: {
      properties: {
        message: { type: 'string', example: 'Password changed successfully' },
      },
    },
  })
  @Put('/change-password')
  async changePassword(
    @Body() changePasswordDto: ChangePasswordRequest,
    @Req() req: any,
  ): Promise<DtoResponse<{ message: string }>> {
    const userId = req.user.id;
    this.logger.log('Changing password', { userId });
    try {
      const result = await this.accountService.changePassword(
        userId,
        changePasswordDto,
      );
      this.logger.log('Password changed successfully', { userId });
      return DtoResponse.ok<{ message: string }>(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_CHANGE_PASSWORD,
        error,
        { userId },
      );
    }
  }

  @ApiOperation({
    summary: 'Delete account',
    description: `
      ⚠️ WARNING: Deleting your Hurum account will delete your account and all information and data held therein including your username.
      You will not be able to retrieve any information in your account or access any purchased online content.
      Any incomplete actions such as ongoing orders will be canceled automatically.

      Deleting your Hurum account does not refund any of your purchases. Any status you have with Hurum is terminated along with the account.
      Deleting your account does not delete all records of the account, and information such as the username, past transactions, communications,
      and other data may remain visible to the administrator.

      Your account will remain dormant and inaccessible for thirty days until it is permanently and irreversibly deleted.
      If you change your mind, please notify the administrator via email within this time period.
      You will not be notified of your account's permanent deletion at any time.
    `,
  })
  @ApiResponse({
    status: 200,
    description: 'Account scheduled for deletion',
    schema: {
      properties: {
        message: {
          type: 'string',
          example:
            'Account scheduled for deletion. It will be permanently deleted on the specified date.',
        },
        deletionDate: {
          type: 'string',
          format: 'date-time',
          example: '2025-09-03T09:34:00.000Z',
        },
      },
    },
  })
  @Delete('')
  async deleteAccount(
    @Body() deleteAccountDto: DeleteAccountRequest,
    @Req() req: any,
  ): Promise<DtoResponse<{ message: string; deletionDate: Date }>> {
    const userId = req.user.id;
    this.logger.log('Deleting account', { userId });
    try {
      const result = await this.accountService.deleteAccount(
        userId,
        deleteAccountDto,
      );
      this.logger.log('Account scheduled for deletion', {
        userId,
        deletionDate: result.deletionDate,
      });
      return DtoResponse.ok<{ message: string; deletionDate: Date }>(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_DELETE_ACCOUNT,
        error,
        { userId },
      );
    }
  }
}
