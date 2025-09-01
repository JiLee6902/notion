import { Controller, Post, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthError, ErrorHandlerService } from '@watch/error';
import { AppLoggerService } from '@watch/logger';
import { JwtAuthGuard } from '../guard';
import { AuthService } from '../service';

@ApiTags('Authentication - Private')
@Controller('/api/private/v1/auth')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
export class AuthPrivateController {
  constructor(
    private readonly authService: AuthService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(AuthPrivateController.name);
    this.errorHandlerService.setContext(AuthPrivateController.name);
    logger.log(`${AuthPrivateController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Admin logout',
    description: 'Logout the admin',
  })
  @ApiResponse({
    status: 200,
    description: 'Logout successful',
  })
  @Post('logout')
  async logout(@Req() req: any): Promise<void> {
    this.logger.log('Logout attempt for admin', { adminId: req.user.id });
    try {
      const authHeader =
        req.headers['authorization'] || req.headers['Authorization'];
      const accessToken = authHeader?.split(' ')[1];
      const adminId = req.user.id;

      await this.authService.logout(adminId, accessToken);
      this.logger.log('Logout successful for admin', { adminId: req.user.id });
    } catch (error) {
      throw this.errorHandlerService.handleError(
        AuthError.ERROR_WHILE_LOGOUT,
        error,
        { adminId: req.user.id },
      );
    }
  }
}
