import { Body, Controller, Put } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { DtoResponse } from '@watch/common';
import { AccountError, ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { RecoverPasswordRequest } from '../dto';
import { AccountService } from '../service';

@ApiTags('Account Public')
@Controller('/api/public/v1/accounts')
export class AccountPublicController {
  constructor(
    private readonly accountService: AccountService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(AccountPublicController.name);
    this.errorHandlerService.setContext(AccountPublicController.name);
    logger.log(`${AccountPublicController.name} initialized`);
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
  @Put('/recover-password')
  async recoverPassword(@Body() recoverPasswordDto: RecoverPasswordRequest) {
    try {
      const result =
        await this.accountService.recoverPassword(recoverPasswordDto);
      return DtoResponse.ok(result);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AccountError.ERROR_WHILE_CHANGE_PASSWORD,
        error,
        { recoverPasswordDto },
      );
    }
  }
}
