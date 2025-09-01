import { Body, Controller, Post, Req, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AppLoggerService } from '@watch/logger';
import { ProfilePaymentService } from '../service/profile-payment.service';
import { ProfilePaymentRequestDto, ProfilePaymentResponseDto } from '../dto';
import { JwtAuthGuard } from '../../auth';
import { DtoResponse } from '@watch/common';
import { ErrorHandlerService, OrderError, PaymentError } from '@watch/error';

@ApiTags('Profile Payment API')
@Controller('/api/private/payment/profile')
export class ProfilePaymentController {
  constructor(
    private readonly profilePaymentService: ProfilePaymentService,
    private readonly logger: AppLoggerService,
    private readonly errorHandlerService: ErrorHandlerService,
  ) {
    this.logger.setContext(ProfilePaymentController.name);
    this.errorHandlerService.setContext(ProfilePaymentController.name);
    this.logger.log(`${ProfilePaymentController.name} initialized`);
  }

  @ApiOperation({
    summary: 'Initiate payment for profile purchase',
    description:
      'Initiates a payment for a profile purchase and returns a payment link',
  })
  @ApiResponse({
    status: 200,
    description: 'Payment initiated successfully',
    type: ProfilePaymentResponseDto,
  })
  @ApiBearerAuth('access-token')
  @UseGuards(JwtAuthGuard)
  @Post()
  async initiateProfilePayment(
    @Body() request: ProfilePaymentRequestDto,
    @Req() req: any,
  ): Promise<DtoResponse<ProfilePaymentResponseDto>> {
    const customerId = req.user.id;

    this.logger.log('Initiating profile payment', {
      customerId,
      profileId: request.profileId,
    });

    try {
      const response = await this.profilePaymentService.initiatePayment(
        customerId,
        request,
      );

      this.logger.log('Profile payment initiated successfully', {
        customerId,
        profileId: request.profileId,
        orderId: response.orderId,
      });

      return DtoResponse.ok<ProfilePaymentResponseDto>(response);
    } catch (error) {
      throw this.errorHandlerService.handleError(
        OrderError.ERROR_WHILE_CREATE_ORDER,
        error,
        { customerId, profileId: request.profileId },
      );
    }
  }
}
