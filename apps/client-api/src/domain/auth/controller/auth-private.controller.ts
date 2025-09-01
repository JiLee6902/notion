import { Controller, HttpException, Post, Req, UseGuards } from '@nestjs/common';
import { AuthService } from '../service';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthError, InternalServerErrorException } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { JwtAuthGuard } from '../guard';

@ApiTags('Authentication - Private')
@Controller('/api/private/v1/auth')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class AuthPrivateController {
  constructor (
    private readonly authService: AuthService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext(AuthPrivateController.name);
    logger.log(`${AuthPrivateController.name} initialized`);
  }

  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Customer logout',
    description: 'Logout the customer',
  })
  @ApiResponse({
    status: 200,
    description: 'Logout successful',
  })
  @Post('logout')
  async logout (@Req() req: any): Promise<void> {
    this.logger.log('Logout attempt for customer', { customerId: req.user.id });
    try {
      const authHeader = req.headers['authorization'] ||
        req.headers['Authorization'];
      const accessToken = authHeader?.split(' ')[1];
      const customerId = req.user.id;

      await this.authService.logout(customerId, accessToken);
      this.logger.log('Logout successful for customer',
        { customerId: req.user.id });
    } catch (error) {
      if (error instanceof HttpException) {
        this.logger.error(
          error.getResponse(),
          { customerId: req.user.id },
          error.stack,
        );
        throw error;
      } else {
        this.logger.error(
          AuthError.ERROR_WHILE_LOGOUT,
          { customerId: req.user.id },
          error.stack,
        );
        throw new InternalServerErrorException(AuthError.ERROR_WHILE_LOGOUT);
      }
    }
  }
}
